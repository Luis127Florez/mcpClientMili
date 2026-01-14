import { User, Bot, Wrench, Check, Loader2, AlertCircle } from 'lucide-react';
import { ChatMessage as ChatMessageType, ToolCall } from '@/types/mcp';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  message: ChatMessageType;
}

function ToolCallDisplay({ toolCall }: { toolCall: ToolCall }) {
  const statusIcons = {
    pending: <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />,
    executing: <Loader2 className="w-3 h-3 animate-spin text-accent" />,
    completed: <Check className="w-3 h-3 text-status-online" />,
    error: <AlertCircle className="w-3 h-3 text-status-offline" />
  };

  return (
    <div className="mt-3 p-3 bg-code-bg rounded-lg border border-border/50">
      <div className="flex items-center gap-2 mb-2">
        <Wrench className="w-4 h-4 text-primary" />
        <code className="text-sm font-mono text-accent">{toolCall.name}</code>
        {statusIcons[toolCall.status]}
      </div>
      
      {toolCall.arguments && Object.keys(toolCall.arguments).length > 0 && (
        <div className="text-xs mb-2">
          <span className="text-muted-foreground">Argumentos: </span>
          <code className="text-foreground/80">
            {JSON.stringify(toolCall.arguments)}
          </code>
        </div>
      )}
      
      {toolCall.result && (
        <div className="text-xs">
          <span className="text-muted-foreground">Resultado: </span>
          <pre className="mt-1 p-2 bg-background rounded text-foreground/80 overflow-x-auto">
            {toolCall.result}
          </pre>
        </div>
      )}
    </div>
  );
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div 
      className={cn(
        "flex gap-3 animate-fade-in",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div 
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          isUser 
            ? "bg-message-user/20 text-message-user" 
            : "bg-message-assistant/20 text-message-assistant"
        )}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      <div 
        className={cn(
          "flex-1 max-w-[80%]",
          isUser ? "text-right" : "text-left"
        )}
      >
        <div 
          className={cn(
            "inline-block p-4 rounded-2xl",
            isUser 
              ? "bg-message-user/10 text-foreground rounded-tr-md" 
              : "bg-card text-foreground rounded-tl-md border border-border"
          )}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
          
          {message.toolCalls?.map(toolCall => (
            <ToolCallDisplay key={toolCall.id} toolCall={toolCall} />
          ))}
        </div>
        
        <p className="text-xs text-muted-foreground mt-1 px-1">
          {message.timestamp.toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </p>
      </div>
    </div>
  );
}
