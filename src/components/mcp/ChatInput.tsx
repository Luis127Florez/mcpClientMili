import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function ChatInput({ onSend, disabled, isLoading }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [message]);

  const handleSubmit = () => {
    if (message.trim() && !disabled && !isLoading) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-border p-4 bg-card">
      <div className="flex items-end gap-3">
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe un mensaje..."
            disabled={disabled || isLoading}
            rows={1}
            className={cn(
              "min-h-[44px] max-h-[200px] resize-none pr-24",
              "bg-background border-border focus:ring-primary",
              "placeholder:text-muted-foreground"
            )}
          />
          
          <div className="absolute right-2 bottom-2 flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              disabled={disabled}
            >
              <Paperclip className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              disabled={disabled}
            >
              <Mic className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <Button
          onClick={handleSubmit}
          disabled={!message.trim() || disabled || isLoading}
          className={cn(
            "h-11 w-11 rounded-full",
            "bg-primary hover:bg-primary/90",
            "disabled:opacity-50"
          )}
        >
          {isLoading ? (
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-primary-foreground rounded-full animate-typing" />
              <span className="w-1.5 h-1.5 bg-primary-foreground rounded-full animate-typing" style={{ animationDelay: '0.2s' }} />
              <span className="w-1.5 h-1.5 bg-primary-foreground rounded-full animate-typing" style={{ animationDelay: '0.4s' }} />
            </div>
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
      
      <p className="text-xs text-muted-foreground mt-2 text-center">
        Presiona <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Enter</kbd> para enviar, 
        <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono ml-1">Shift+Enter</kbd> para nueva línea
      </p>
    </div>
  );
}
