import { Wrench, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { MCPTool } from '@/types/mcp';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface ToolCardProps {
  tool: MCPTool;
  index: number;
}

export function ToolCard({ tool, index }: ToolCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const requiredParams = tool.inputSchema.required || [];
  const params = Object.entries(tool.inputSchema.properties);

  return (
    <div 
      className={cn(
        "group bg-tool-bg rounded-lg border border-border/50 overflow-hidden",
        "hover:border-primary/30 transition-all duration-200",
        "animate-slide-in-left"
      )}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-3 p-3 text-left hover:bg-surface-hover transition-colors"
      >
        <div className="p-2 rounded-md bg-primary/10 text-primary">
          <Wrench className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-sm font-medium text-foreground truncate">
            {tool.name}
          </p>
          <p className="text-xs text-muted-foreground line-clamp-1">
            {tool.description}
          </p>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {isExpanded && (
        <div className="px-3 pb-3 border-t border-border/50 animate-fade-in">
          <p className="text-xs text-muted-foreground mt-3 mb-2">
            {tool.description}
          </p>
          
          {params.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground/80">Parámetros:</p>
              {params.map(([name, schema]) => (
                <div 
                  key={name}
                  className="flex items-start gap-2 p-2 bg-code-bg rounded text-xs"
                >
                  <code className="font-mono text-accent">{name}</code>
                  <span className="text-muted-foreground">:</span>
                  <span className="text-muted-foreground">{schema.type}</span>
                  {requiredParams.includes(name) && (
                    <Badge variant="outline" className="ml-auto text-[10px] h-4 px-1 border-status-online/50 text-status-online">
                      required
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
