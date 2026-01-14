import { Circle, Wifi, WifiOff, Loader2 } from 'lucide-react';
import { MCPServer } from '@/types/mcp';
import { cn } from '@/lib/utils';

interface ConnectionStatusProps {
  server: MCPServer;
}

export function ConnectionStatus({ server }: ConnectionStatusProps) {
  const statusConfig = {
    connected: {
      icon: Wifi,
      label: 'Conectado',
      className: 'text-status-online',
      dotClassName: 'bg-status-online animate-pulse'
    },
    disconnected: {
      icon: WifiOff,
      label: 'Desconectado',
      className: 'text-status-offline',
      dotClassName: 'bg-status-offline'
    },
    connecting: {
      icon: Loader2,
      label: 'Conectando...',
      className: 'text-status-connecting',
      dotClassName: 'bg-status-connecting animate-pulse'
    }
  };

  const config = statusConfig[server.status];
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-card rounded-lg border border-border">
      <div className="relative">
        <Icon 
          className={cn(
            "w-5 h-5",
            config.className,
            server.status === 'connecting' && 'animate-spin'
          )} 
        />
        <Circle 
          className={cn(
            "absolute -bottom-0.5 -right-0.5 w-2 h-2 fill-current",
            config.dotClassName
          )} 
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{server.name}</p>
        <p className="text-xs text-muted-foreground truncate">{server.url}</p>
      </div>
      <span className={cn("text-xs font-medium", config.className)}>
        {config.label}
      </span>
    </div>
  );
}
