import { useRef, useEffect } from 'react';
import { MessageSquare, Sparkles } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '@/types/mcp';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';

interface ChatAreaProps {
  messages: ChatMessageType[];
  isLoading: boolean;
  isConnected: boolean;
  onSendMessage: (content: string) => void;
}

export function ChatArea({ messages, isLoading, isConnected, onSendMessage }: ChatAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto scrollbar-thin p-6 space-y-6"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-6 animate-pulse-slow">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">MCP Client</h3>
            <p className="text-muted-foreground max-w-md mb-8">
              {isConnected 
                ? "Conectado al servidor MCP. Envía un mensaje para comenzar a interactuar con las herramientas disponibles."
                : "Conecta a un servidor MCP para comenzar a utilizar las herramientas disponibles."
              }
            </p>
            
            {isConnected && (
              <div className="grid grid-cols-2 gap-3 max-w-lg">
                {[
                  "¿Qué herramientas tienes disponibles?",
                  "Busca información sobre React",
                  "Lee el archivo package.json",
                  "Crea una nueva tarea"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => onSendMessage(suggestion)}
                    className="p-3 text-sm text-left bg-card hover:bg-surface-hover border border-border rounded-lg transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-primary mb-2" />
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))
        )}

        {isLoading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-full bg-message-assistant/20 flex items-center justify-center">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-message-assistant rounded-full animate-typing" />
                <span className="w-1.5 h-1.5 bg-message-assistant rounded-full animate-typing" style={{ animationDelay: '0.2s' }} />
                <span className="w-1.5 h-1.5 bg-message-assistant rounded-full animate-typing" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <ChatInput
        onSend={onSendMessage}
        disabled={!isConnected}
        isLoading={isLoading}
      />
    </div>
  );
}
