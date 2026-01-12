import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Button } from "@/components/ui/button";
import { Copy, Zap, CheckCircle2, AlertCircle, Loader2, ChevronRight, Clock, Sparkles } from 'lucide-react';
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const FunctionDisplay = ({ toolCall }) => {
  const [expanded, setExpanded] = useState(false);
  const name = toolCall?.name || 'Function';
  const status = toolCall?.status || 'pending';
  const results = toolCall?.results;
  
  const parsedResults = (() => {
    if (!results) return null;
    try {
      return typeof results === 'string' ? JSON.parse(results) : results;
    } catch {
      return results;
    }
  })();
  
  const isError = results && (
    (typeof results === 'string' && /error|failed/i.test(results)) ||
    (parsedResults?.success === false)
  );
  
  const statusConfig = {
    pending: { icon: Clock, color: 'text-slate-400', text: 'Pending' },
    running: { icon: Loader2, color: 'text-purple-500', text: 'Running...', spin: true },
    in_progress: { icon: Loader2, color: 'text-purple-500', text: 'Running...', spin: true },
    completed: isError ? 
      { icon: AlertCircle, color: 'text-red-500', text: 'Failed' } : 
      { icon: CheckCircle2, color: 'text-green-500', text: 'Success' },
    success: { icon: CheckCircle2, color: 'text-green-500', text: 'Success' },
    failed: { icon: AlertCircle, color: 'text-red-500', text: 'Failed' },
    error: { icon: AlertCircle, color: 'text-red-500', text: 'Failed' }
  }[status] || { icon: Zap, color: 'text-purple-500', text: '' };
  
  const Icon = statusConfig.icon;
  const formattedName = name.split('.').pop().replace(/([A-Z])/g, ' $1').trim().toLowerCase();
  
  return (
    <div className="mt-2 text-xs">
      <button
        onClick={() => setExpanded(!expanded)}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all",
          "hover:bg-[#1a2128]",
          expanded ? "bg-[#1a2128] border-purple-500/30" : "bg-[#151b23] border-[#2d3748]"
        )}
      >
        <Icon className={cn("h-3 w-3", statusConfig.color, statusConfig.spin && "animate-spin")} />
        <span className="text-gray-300">{formattedName}</span>
        {statusConfig.text && (
          <span className={cn("text-gray-500", isError && "text-red-500")}>
            • {statusConfig.text}
          </span>
        )}
        {!statusConfig.spin && (toolCall.arguments_string || results) && (
          <ChevronRight className={cn("h-3 w-3 text-gray-500 transition-transform ml-auto", 
            expanded && "rotate-90")} />
        )}
      </button>
      
      {expanded && !statusConfig.spin && (
        <div className="mt-1.5 ml-3 pl-3 border-l-2 border-[#2d3748] space-y-2">
          {toolCall.arguments_string && (
            <div>
              <div className="text-xs text-gray-500 mb-1">Parameters:</div>
              <pre className="bg-[#1a2128] rounded-md p-2 text-xs text-gray-400 whitespace-pre-wrap overflow-x-auto">
                {(() => {
                  try {
                    return JSON.stringify(JSON.parse(toolCall.arguments_string), null, 2);
                  } catch {
                    return toolCall.arguments_string;
                  }
                })()}
              </pre>
            </div>
          )}
          {parsedResults && (
            <div>
              <div className="text-xs text-gray-500 mb-1">Result:</div>
              <pre className="bg-[#1a2128] rounded-md p-2 text-xs text-gray-400 whitespace-pre-wrap max-h-48 overflow-auto">
                {typeof parsedResults === 'object' ? 
                  JSON.stringify(parsedResults, null, 2) : parsedResults}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  
  return (
    <div className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
      )}
      <div className={cn("max-w-[85%]", isUser && "flex flex-col items-end")}>
        {message.content && (
          <div className={cn(
            "rounded-2xl px-4 py-2.5",
            isUser ? "bg-[#1a2128] text-white border border-[#2d3748]" : "bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20"
          )}>
            {isUser ? (
              <p className="text-sm leading-relaxed">{message.content}</p>
            ) : (
              <ReactMarkdown 
                className="text-sm prose prose-sm prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
                components={{
                  code: ({ inline, className, children, ...props }) => {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <div className="relative group/code">
                        <pre className="bg-[#0a0e14] text-gray-300 rounded-lg p-3 overflow-x-auto my-2">
                          <code className={className} {...props}>{children}</code>
                        </pre>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover/code:opacity-100 bg-[#151b23] hover:bg-[#1a2128]"
                          onClick={() => {
                            navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
                            toast.success('Code copied');
                          }}
                        >
                          <Copy className="h-3 w-3 text-gray-400" />
                        </Button>
                      </div>
                    ) : (
                      <code className="px-1 py-0.5 rounded bg-[#1a2128] text-purple-400 text-xs">
                        {children}
                      </code>
                    );
                  },
                  a: ({ children, ...props }) => (
                    <a {...props} className="text-purple-400 hover:text-purple-300" target="_blank" rel="noopener noreferrer">{children}</a>
                  ),
                  p: ({ children }) => <p className="my-1 leading-relaxed text-gray-300">{children}</p>,
                  ul: ({ children }) => <ul className="my-1 ml-4 list-disc text-gray-300">{children}</ul>,
                  ol: ({ children }) => <ol className="my-1 ml-4 list-decimal text-gray-300">{children}</ol>,
                  li: ({ children }) => <li className="my-0.5 text-gray-300">{children}</li>,
                  h1: ({ children }) => <h1 className="text-lg font-semibold my-2 text-white">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-base font-semibold my-2 text-white">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-sm font-semibold my-2 text-white">{children}</h3>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-2 border-purple-500/30 pl-3 my-2 text-gray-400">
                      {children}
                    </blockquote>
                  ),
                  strong: ({ children }) => <strong className="text-white font-semibold">{children}</strong>
                }}
              >
                {message.content}
              </ReactMarkdown>
            )}
          </div>
        )}
        
        {message.tool_calls?.length > 0 && (
          <div className="space-y-1 mt-1">
            {message.tool_calls.map((toolCall, idx) => (
              <FunctionDisplay key={idx} toolCall={toolCall} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}