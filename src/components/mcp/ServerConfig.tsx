import { useState } from "react";
import { Settings, Server, Key, Cpu, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MCPServer } from "@/types/mcp";

interface ServerConfigProps {
  server: MCPServer;
  onConnect: (url: string, apiKey: string, model: string) => void;
  onDisconnect: () => void;
}

const MODELS = [
  { id: "deepseek-chat", name: "DeepSeek Chat" },
  { id: "deepseek-coder", name: "DeepSeek Coder" },
  { id: "gpt-4o", name: "GPT-4o" },
  { id: "gpt-4o-mini", name: "GPT-4o Mini" },
  { id: "gpt-4-turbo", name: "GPT-4 Turbo" },
  { id: "gpt-3.5-turbo", name: "GPT-3.5 Turbo" },
];

export function ServerConfig({
  server,
  onConnect,
  onDisconnect,
}: ServerConfigProps) {
  const [serverUrl, setServerUrl] = useState(server.url);
  const [model, setModel] = useState("deepseek-chat");
  const [apiKey, setApiKey] = useState("");

  const handleConnect = () => {
    onConnect(serverUrl, apiKey, model);
  };

  return (
    <div className="bg-card border-b border-border">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border/50">
        <Settings className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-medium">Configuración</h3>
      </div>

      <div className="p-4 grid gap-4 md:grid-cols-4">
        {/* Server URL */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground flex items-center gap-1">
            <Server className="w-3 h-3" />
            MCP Server URL
          </Label>
          <Input
            value={serverUrl}
            onChange={(e) => setServerUrl(e.target.value)}
            placeholder="http://localhost:3001/sse"
            className="h-9 bg-background text-sm font-mono"
            disabled={server.status === "connected"}
          />
        </div>

        {/* Model Selection */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground flex items-center gap-1">
            <Cpu className="w-3 h-3" />
            Modelo
          </Label>
          <Select
            value={model}
            onValueChange={setModel}
            disabled={server.status === "connected"}
          >
            <SelectTrigger className="h-9 bg-background text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MODELS.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* API Key */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground flex items-center gap-1">
            <Key className="w-3 h-3" />
            API Key
          </Label>
          <Input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="h-9 bg-background text-sm font-mono"
            disabled={server.status === "connected"}
          />
        </div>

        {/* Connect Button */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground invisible">
            Action
          </Label>
          {server.status === "connected" ? (
            <Button
              onClick={onDisconnect}
              variant="destructive"
              className="w-full h-9"
            >
              <Square className="w-4 h-4 mr-2" />
              Desconectar
            </Button>
          ) : (
            <Button
              onClick={handleConnect}
              disabled={server.status === "connecting"}
              className="w-full h-9 bg-primary hover:bg-primary/90"
            >
              {server.status === "connecting" ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Conectar
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
