import React, { useState, useRef, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Bot, X, Send, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AIInspectionAssistant({ currentArea, currentItem, template, property }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const buildContext = () => {
    let context = `You are an expert property inspection assistant helping an inspector in real-time.

CURRENT INSPECTION CONTEXT:
- Property: ${property?.address || 'Unknown'}
- Property Type: ${property?.property_type || 'N/A'}
- Current Area: ${currentArea?.area_name || 'N/A'}
- Current Item: ${currentItem?.item_name || 'N/A'}
`;

    if (template?.inspection_type) {
      context += `- Inspection Type: ${template.inspection_type}\n`;
    }

    if (currentArea) {
      context += `\nCURRENT AREA ITEMS:\n`;
      currentArea.items?.forEach(item => {
        context += `- ${item.item_name}\n`;
      });
    }

    context += `\nYOUR ROLE: Provide practical, actionable guidance to help the inspector:
1. Understand what to look for when inspecting items
2. Know what constitutes different condition ratings
3. Identify common issues or red flags
4. Make informed decisions about ratings and notes
5. Follow best practices and industry standards

Be concise, specific, and helpful. Focus on practical inspection guidance.`;

    return context;
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const context = buildContext();
      const conversationHistory = messages.slice(-6); // Last 3 exchanges
      
      const fullPrompt = `${context}

CONVERSATION HISTORY:
${conversationHistory.map(m => `${m.role === 'user' ? 'Inspector' : 'Assistant'}: ${m.content}`).join('\n')}

Inspector: ${input}

Please provide a helpful, concise response.`;

      const aiResponse = await dataClient.integrations.Core.InvokeLLM({
        prompt: fullPrompt
      });

      const assistantMessage = { role: 'assistant', content: aiResponse };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI assistant error:', error);
      toast.error('Failed to get AI response');
      const errorMessage = { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-4 lg:bottom-6 lg:right-6 h-14 w-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-2xl z-40"
      >
        <Bot className="w-6 h-6 text-white" />
      </Button>
    );
  }

  return (
    <div className={`fixed ${isMinimized ? 'bottom-24 lg:bottom-6' : 'bottom-24 lg:bottom-6'} right-4 lg:right-6 z-40 transition-all ${isMinimized ? 'w-64' : 'w-[calc(100vw-2rem)] lg:w-96'}`}>
      <div className="bg-[#151b23] border border-purple-500/30 rounded-lg shadow-2xl flex flex-col" style={{ height: isMinimized ? 'auto' : '500px' }}>
        {/* Header */}
        <div className="p-3 border-b border-[#2d3748] flex items-center justify-between bg-gradient-to-r from-purple-500/10 to-pink-500/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">AI Inspection Assistant</h3>
              <Badge className="bg-green-500/20 text-green-400 text-xs">Online</Badge>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMinimized(!isMinimized)}
              className="h-8 w-8 text-gray-400 hover:text-white"
            >
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm mb-2">Hi! I'm your AI inspection assistant.</p>
                  <p className="text-xs">Ask me anything about inspecting {currentItem?.item_name || 'this item'}!</p>
                  <div className="mt-4 space-y-2">
                    <button
                      onClick={() => setInput('What should I look for when inspecting this item?')}
                      className="block w-full text-left text-xs text-purple-400 hover:text-purple-300 p-2 rounded bg-purple-500/5 hover:bg-purple-500/10"
                    >
                      💡 What should I look for?
                    </button>
                    <button
                      onClick={() => setInput('What are common issues with this type of item?')}
                      className="block w-full text-left text-xs text-purple-400 hover:text-purple-300 p-2 rounded bg-purple-500/5 hover:bg-purple-500/10"
                    >
                      🔍 Common issues?
                    </button>
                    <button
                      onClick={() => setInput('How do I rate the condition accurately?')}
                      className="block w-full text-left text-xs text-purple-400 hover:text-purple-300 p-2 rounded bg-purple-500/5 hover:bg-purple-500/10"
                    >
                      ⭐ How to rate condition?
                    </button>
                  </div>
                </div>
              )}
              {messages.map((message, idx) => (
                <div key={idx} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-purple-500 text-white'
                      : 'bg-[#1a2128] text-gray-200 border border-[#2d3748]'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-3 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                    <p className="text-sm text-gray-400">Thinking...</p>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-[#2d3748]">
              <div className="flex gap-2">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything about this inspection..."
                  className="bg-[#1a2128] border-[#2d3748] text-white resize-none"
                  rows={2}
                  disabled={isLoading}
                />
                <Button
                  onClick={sendMessage}
                  disabled={!input.trim() || isLoading}
                  className="bg-purple-500 hover:bg-purple-600 self-end"
                  size="icon"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-gray-600 mt-2">Press Enter to send, Shift+Enter for new line</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}