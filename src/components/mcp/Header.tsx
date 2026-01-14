import { Terminal, Github, Book, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConnectionStatus } from './ConnectionStatus';
import { MCPServer } from '@/types/mcp';

interface HeaderProps {
  server: MCPServer;
}

export function Header({ server }: HeaderProps) {
  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Terminal className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-none">MCP Client</h1>
            <p className="text-xs text-muted-foreground">Model Context Protocol</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <ConnectionStatus server={server} />
        
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <Book className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <Github className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
