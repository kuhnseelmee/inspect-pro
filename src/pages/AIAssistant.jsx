import React, { useState, useEffect, useRef } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Send, Loader2, AlertTriangle, TrendingUp, Zap, CheckCircle2, XCircle, FileText, Mail } from 'lucide-react';
import { toast } from 'sonner';
import SuggestionQueue from '@/components/ai/SuggestionQueue';
import MessageBubble from '@/components/ai/MessageBubble';
import { isAdmin } from '@/components/utils/permissions';

export default function AIAssistant() {
  const { user, loading } = useAuth();
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!loading && user) {
      const userRole = user.user_metadata?.role || user.user_metadata?.permissions_role;

      if (!isAdmin(user)) {
        toast.error('AI Assistant is only available to administrators');
        return;
      }

      // Create or load conversation
      initializeConversation();
    }
  }, [loading, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeConversation = async () => {
    try {
      // List existing conversations for this agent
      const conversations = await dataClient.agents.listConversations({
        agent_name: 'compliance_assistant'
      });

      // Get most recent conversation or create new one
      if (conversations.length > 0) {
        const recent = conversations[0];
        setConversationId(recent.id);
        setMessages(recent.messages || []);
      } else {
        const newConv = await dataClient.agents.createConversation({
          agent_name: 'compliance_assistant',
          metadata: {
            name: 'Compliance Assistant Session',
            description: 'Admin AI Assistant'
          }
        });
        setConversationId(newConv.id);
      }
    } catch (error) {
      console.error('Failed to initialize conversation:', error);
      toast.error('Failed to load AI assistant');
    }
  };

  useEffect(() => {
    if (!conversationId) return;

    const unsubscribe = dataClient.agents.subscribeToConversation(conversationId, (data) => {
      setMessages(data.messages || []);
      setIsSending(false);
    });

    return () => unsubscribe();
  }, [conversationId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !conversationId || isSending) return;

    setIsSending(true);
    const messageText = inputMessage;
    setInputMessage('');

    try {
      const conversation = await dataClient.agents.getConversation(conversationId);

      await dataClient.agents.addMessage(conversation, {
        role: 'user',
        content: messageText
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
      setIsSending(false);
    }
  };

  const { data: pendingSuggestions = [] } = useQuery({
    queryKey: ['ai-suggestions', 'pending'],
    queryFn: () => dataClient.entities.AIGeneratedSuggestion.filter({ status: 'pending' }),
    refetchInterval: 5000,
    initialData: []
  });

  const startNewConversation = async () => {
    try {
      const newConv = await dataClient.agents.createConversation({
        agent_name: 'compliance_assistant',
        metadata: {
          name: `Session ${new Date().toLocaleDateString()}`,
          description: 'Admin AI Assistant'
        }
      });
      setConversationId(newConv.id);
      setMessages([]);
      toast.success('New conversation started');
    } catch (error) {
      console.error('Failed to create conversation:', error);
      toast.error('Failed to start new conversation');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  const userRole = user?.user_metadata?.role || user?.user_metadata?.permissions_role;

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8 flex items-center justify-center">
        <Card className="bg-[#151b23] border-[#2d3748] max-w-md">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Admin Access Required</h2>
            <p className="text-gray-400">The AI Assistant is only available to administrator users.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">AI Assistant</h1>
              <p className="text-gray-400 text-sm">Compliance automation and intelligent insights</p>
            </div>
          </div>
          <Button
            onClick={startNewConversation}
            variant="outline"
            className="border-[#2d3748] text-gray-300"
          >
            <Zap className="w-4 h-4 mr-2" />
            New Conversation
          </Button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Pending Suggestions</p>
                  <p className="text-2xl font-bold text-white">{pendingSuggestions.length}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Session Messages</p>
                  <p className="text-2xl font-bold text-white">{messages.length}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Status</p>
                  <p className="text-lg font-semibold text-emerald-500">Active</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <Card className="bg-[#151b23] border-[#2d3748] h-[600px] flex flex-col">
              <CardHeader className="border-b border-[#2d3748] shrink-0">
                <CardTitle className="text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-500" />
                  Compliance Assistant
                  <Badge className="bg-purple-500/20 text-purple-400 ml-2">Beta</Badge>
                </CardTitle>
              </CardHeader>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 && (
                  <div className="text-center py-12">
                    <Sparkles className="w-16 h-16 text-purple-500/50 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">Welcome to AI Assistant</h3>
                    <p className="text-gray-400 text-sm mb-6 max-w-md mx-auto">
                      I can help you automate entry notices, detect compliance risks, and streamline property management tasks.
                    </p>
                    <div className="grid md:grid-cols-2 gap-3 max-w-2xl mx-auto">
                      <Button
                        variant="outline"
                        className="border-[#2d3748] text-gray-300 justify-start h-auto p-4"
                        onClick={() => setInputMessage('Analyze compliance for property at 123 Main Street')}
                      >
                        <TrendingUp className="w-4 h-4 mr-2 shrink-0" />
                        <span className="text-left text-sm">Check compliance for a property</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="border-[#2d3748] text-gray-300 justify-start h-auto p-4"
                        onClick={() => setInputMessage('I have an email about scheduling an inspection, can you help extract the details?')}
                      >
                        <Sparkles className="w-4 h-4 mr-2 shrink-0" />
                        <span className="text-left text-sm">Extract entry notice from text</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="border-[#2d3748] text-gray-300 justify-start h-auto p-4"
                        onClick={() => setInputMessage('Summarize the latest inspection report')}
                      >
                        <FileText className="w-4 h-4 mr-2 shrink-0" />
                        <span className="text-left text-sm">Summarize inspection report</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="border-[#2d3748] text-gray-300 justify-start h-auto p-4"
                        onClick={() => setInputMessage('Help me draft a response to a tenant inquiry')}
                      >
                        <Mail className="w-4 h-4 mr-2 shrink-0" />
                        <span className="text-left text-sm">Generate tenant response</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="border-[#2d3748] text-gray-300 justify-start h-auto p-4"
                        onClick={() => setInputMessage('Optimize work order scheduling and contractor assignments')}
                      >
                        <TrendingUp className="w-4 h-4 mr-2 shrink-0" />
                        <span className="text-left text-sm">Optimize maintenance schedule</span>
                      </Button>
                    </div>
                  </div>
                )}

                {messages.map((message, index) => (
                  <MessageBubble key={index} message={message} />
                ))}

                {isSending && (
                  <div className="flex justify-start">
                    <div className="bg-[#1a2128] rounded-2xl px-4 py-3 border border-[#2d3748]">
                      <Loader2 className="w-4 h-4 text-purple-500 animate-spin" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-[#2d3748] p-4 shrink-0">
                <div className="flex gap-3">
                  <Textarea
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Type your message or paste text to analyze... (Shift+Enter for new line)"
                    className="bg-[#1a2128] border-[#2d3748] text-white resize-none"
                    rows={3}
                    disabled={isSending}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isSending}
                    className="bg-purple-500 hover:bg-purple-600 shrink-0"
                  >
                    {isSending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  AI provides technical assistance only, not legal advice. Consult qualified professionals for legal matters.
                </p>
              </div>
            </Card>
          </div>

          {/* Suggestions Queue */}
          <div className="lg:col-span-1">
            <SuggestionQueue suggestions={pendingSuggestions} />
          </div>
        </div>
      </div>
    </div>
  );
}
