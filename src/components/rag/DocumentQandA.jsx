import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Send, Loader2, Sparkles, TrendingUp, FileText } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Document Q&A component using RAG-Anything
 * Allows users to ask natural language questions about a specific document
 */
export default function DocumentQandA({ documentId, documentTitle }) {
  const [question, setQuestion] = useState('');
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAskQuestion = async () => {
    if (!question.trim()) {
      toast.error('Please enter a question');
      return;
    }

    const userMessage = {
      role: 'user',
      content: question.trim(),
      timestamp: new Date().toISOString()
    };

    setConversation([...conversation, userMessage]);
    setQuestion('');
    setLoading(true);

    try {
      const { data: result } = await dataClient.functions.invoke('invokeRAG', {
        action: 'qna',
        document_id: documentId,
        query: userMessage.content,
        options: {
          context_chunks: 5
        }
      });

      if (result.success) {
        const aiMessage = {
          role: 'assistant',
          content: result.answer,
          confidence: result.confidence,
          sources: result.sources || [],
          timestamp: new Date().toISOString()
        };
        setConversation([...conversation, userMessage, aiMessage]);
      } else {
        toast.error(result.error || 'Failed to get answer');
        // Remove the user message if AI failed
        setConversation(conversation);
        setQuestion(userMessage.content);
      }
    } catch (error) {
      console.error('Q&A error:', error);
      toast.error('Failed to get answer: ' + error.message);
      setConversation(conversation);
      setQuestion(userMessage.content);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAskQuestion();
    }
  };

  const suggestedQuestions = [
    'What is this document about?',
    'Summarize the key points',
    'What are the dates mentioned?',
    'Who are the parties involved?'
  ];

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-500" />
            Ask Questions About This Document
          </CardTitle>
          <Badge className="bg-emerald-600 text-white">
            <Sparkles className="w-3 h-3 mr-1" />
            AI-Powered
          </Badge>
        </div>
        {documentTitle && (
          <p className="text-sm text-gray-400 mt-2">
            <FileText className="w-3 h-3 inline mr-1" />
            {documentTitle}
          </p>
        )}
      </CardHeader>
      <CardContent className="p-6">
        {/* Conversation Area */}
        {conversation.length === 0 ? (
          <div className="space-y-4 mb-6">
            <p className="text-gray-400 text-sm">
              Ask any question about this document. The AI understands context and can answer complex queries.
            </p>
            <div className="space-y-2">
              <p className="text-xs text-gray-500 font-semibold uppercase">Suggested Questions:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((q, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    onClick={() => setQuestion(q)}
                    disabled={loading}
                    className="border-[#2d3748] text-gray-400 hover:text-white hover:border-emerald-500/50"
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto">
            {conversation.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#1a2128] text-gray-200 border border-[#2d3748]'
                  }`}
                >
                  {message.role === 'assistant' && message.confidence && (
                    <div className="flex items-center gap-2 mb-2 text-xs">
                      <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {Math.round(message.confidence * 100)}% confidence
                      </Badge>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  {message.role === 'assistant' && message.sources && message.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#2d3748]">
                      <p className="text-xs text-gray-500 mb-2">Sources:</p>
                      <div className="flex flex-wrap gap-2">
                        {message.sources.slice(0, 3).map((source, i) => (
                          <Badge key={i} variant="outline" className="text-xs border-[#2d3748]">
                            {source.page ? `Page ${source.page}` : `Section ${i + 1}`}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#1a2128] text-gray-200 border border-[#2d3748] p-4 rounded-lg">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Input Area */}
        <div className="flex gap-2">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question about this document..."
            className="flex-1 bg-[#1a2128] border-[#2d3748] text-white"
            disabled={loading}
          />
          <Button
            onClick={handleAskQuestion}
            disabled={loading || !question.trim()}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
