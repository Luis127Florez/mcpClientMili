import { useState, useCallback, useRef, useEffect } from "react";
import { MCPServer, ChatMessage, ToolCall } from "@/types/mcp";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import OpenAI from "openai";

interface Tool {
  name: string;
  description?: string;
  inputSchema: any;
}

export function useMCPClient() {
  const [server, setServer] = useState<MCPServer>({
    id: "default",
    name: "Local MCP Server",
    url: "http://localhost:3001/sse",
    status: "disconnected",
    tools: [],
  });

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Refs to hold instances
  const mcpClientRef = useRef<Client | null>(null);
  const openaiRef = useRef<OpenAI | null>(null);
  const configRef = useRef<{ model: string; apiKey: string } | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mcpClientRef.current) {
        mcpClientRef.current.close().catch(console.error);
      }
    };
  }, []);

  const connect = useCallback(
    async (url: string, apiKey: string, model: string) => {
      setServer((prev) => ({ ...prev, url, status: "connecting" }));

      try {
        // Setup OpenAI Client
        const baseURL = model.startsWith("deepseek")
          ? "https://api.deepseek.com"
          : "https://api.openai.com/v1";

        openaiRef.current = new OpenAI({
          apiKey: apiKey,
          baseURL: baseURL,
          dangerouslyAllowBrowser: true, // Client-side usage
        });
        configRef.current = { model, apiKey };

        // Setup MCP Client
        const transport = new SSEClientTransport(url);
        const client = new Client(
          {
            name: "mcp-client-mili",
            version: "1.0.0",
          },
          {
            capabilities: {},
          }
        );

        await client.connect(transport);
        mcpClientRef.current = client;

        // Fetch tools
        const toolsResult = await client.listTools();
        const tools = toolsResult.tools.map((t: Tool) => ({
          name: t.name,
          description: t.description || "",
          inputSchema: t.inputSchema,
        }));

        setServer((prev) => ({
          ...prev,
          status: "connected",
          tools: tools,
        }));
      } catch (error) {
        console.error("Connection failed:", error);
        setServer((prev) => ({ ...prev, status: "disconnected" }));
        // Optional: Show error toast
      }
    },
    []
  );

  const disconnect = useCallback(() => {
    if (mcpClientRef.current) {
      mcpClientRef.current.close().catch(console.error);
      mcpClientRef.current = null;
    }
    setServer((prev) => ({ ...prev, status: "disconnected", tools: [] }));
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!openaiRef.current || !configRef.current) return;

      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        // Helper to map our ChatMessage to OpenAI format
        const mapToApiMessage = (m: ChatMessage) => {
          if (m.role === "tool") {
            return {
              role: "tool" as const,
              tool_call_id: m.toolCallId!,
              content: m.content,
            };
          }

          const apiMsg: any = {
            role: m.role as "user" | "assistant" | "system",
            content: m.content || null, // OpenAI expects null for assistant messages with only tool calls? Or empty string? usually null content if tool_calls present
          };

          if (m.role === "assistant" && m.toolCalls) {
            apiMsg.tool_calls = m.toolCalls.map((tc) => ({
              id: tc.id,
              type: "function",
              function: {
                name: tc.name,
                arguments: JSON.stringify(tc.arguments), // Ensure it's stringified for history
              },
            }));
          }
          return apiMsg;
        };

        const apiMessages = [...messages, userMessage].map(mapToApiMessage);

        // Prepare tools
        const tools = server.tools.map((t) => ({
          type: "function" as const,
          function: {
            name: t.name,
            description: t.description,
            parameters: t.inputSchema,
          },
        }));

        const runner = async (currentMessages: any[]) => {
          const response = await openaiRef.current!.chat.completions.create({
            model: configRef.current!.model,
            messages: currentMessages,
            tools: tools.length > 0 ? tools : undefined,
          });

          const choice = response.choices[0];
          const message = choice.message;

          if (message.tool_calls && message.tool_calls.length > 0) {
            // Handle Tool Calls
            const assistantMessage: ChatMessage = {
              id: crypto.randomUUID(),
              role: "assistant",
              content: message.content || "",
              timestamp: new Date(),
              toolCalls: message.tool_calls.map((tc: any) => ({
                id: tc.id,
                name: tc.function.name,
                arguments: JSON.parse(tc.function.arguments),
                status: "pending",
              })),
            };
            setMessages((prev) => [...prev, assistantMessage]);

            // Execute tools and collect outputs
            const sessionToolOutputs: any[] = [];
            const newToolMessages: ChatMessage[] = [];

            for (const toolCall of message.tool_calls) {
              if (toolCall.type !== "function") continue;

              let resultString = "";
              try {
                const result = await mcpClientRef.current!.callTool({
                  name: toolCall.function.name,
                  arguments: JSON.parse(toolCall.function.arguments),
                });
                resultString = JSON.stringify(result);
              } catch (err: any) {
                resultString = JSON.stringify({ error: err.message });
              }

              // Update tool call status in UI (find the assistant message we just added)
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMessage.id
                    ? {
                        ...m,
                        toolCalls: m.toolCalls?.map((tc) =>
                          tc.id === toolCall.id
                            ? {
                                ...tc,
                                status: "completed",
                                result: resultString,
                              }
                            : tc
                        ),
                      }
                    : m
                )
              );

              sessionToolOutputs.push({
                role: "tool",
                tool_call_id: toolCall.id,
                content: resultString,
              });

              // Add tool output as a separate message to history so it persists for next turns
              newToolMessages.push({
                id: crypto.randomUUID(),
                role: "tool",
                content: resultString,
                toolCallId: toolCall.id,
                timestamp: new Date(),
              });
            }

            setMessages((prev) => [...prev, ...newToolMessages]);

            // Continue conversation with tool outputs
            const nextMessages = [
              ...currentMessages,
              message,
              ...sessionToolOutputs,
            ];

            await runner(nextMessages);
          } else {
            // Final response
            const assistantMessage: ChatMessage = {
              id: crypto.randomUUID(),
              role: "assistant",
              content: message.content || "",
              timestamp: new Date(),
            };
            setMessages((prev) => [...prev, assistantMessage]);
          }
        };

        await runner(apiMessages);
      } catch (error) {
        console.error("Error sending message:", error);
        const errorMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: "system",
          content: `Error: ${
            error instanceof Error ? error.message : "Unknown error"
          }`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, server.tools]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    server,
    messages,
    isLoading,
    connect,
    disconnect,
    sendMessage,
    clearMessages,
  };
}
