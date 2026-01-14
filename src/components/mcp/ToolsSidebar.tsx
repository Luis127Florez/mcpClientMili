import { Wrench, Search, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { MCPTool } from '@/types/mcp';
import { ToolCard } from './ToolCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ToolsSidebarProps {
  tools: MCPTool[];
  isConnected: boolean;
  onRefresh?: () => void;
}

export function ToolsSidebar({ tools, isConnected, onRefresh }: ToolsSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTools = tools.filter(tool =>
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="w-80 h-full bg-sidebar border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" />
            <h2 className="font-semibold">Tools</h2>
          </div>
          <Badge 
            variant="secondary" 
            className="font-mono text-xs"
          >
            {tools.length}
          </Badge>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-background border-border h-9 text-sm"
          />
        </div>
      </div>

      {/* Tools List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
        {!isConnected ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Wrench className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Conecta a un servidor MCP para ver las herramientas disponibles
            </p>
          </div>
        ) : filteredTools.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">
              No se encontraron herramientas
            </p>
          </div>
        ) : (
          filteredTools.map((tool, index) => (
            <ToolCard key={tool.name} tool={tool} index={index} />
          ))
        )}
      </div>

      {/* Footer */}
      {isConnected && (
        <div className="p-3 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-muted-foreground hover:text-foreground"
            onClick={onRefresh}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualizar Tools
          </Button>
        </div>
      )}
    </aside>
  );
}
