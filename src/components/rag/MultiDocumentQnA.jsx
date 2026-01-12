import React, { useState, useRef, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Send, 
  Loader2, 
  FileText, 
  Sparkles, 
  Quote,
  Save,
  Download,
  Trash2,
  Pin,
  PinOff,
  BookOpen,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';

export default function MultiDocumentQnA({ selectedDocuments, onClose }) {
  const queryClient = useQueryClient();
  const [question, setQuestion] = useState('');
  const [conversation, setConversation] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [sessionName, setSessionName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [expandedCitations, setExpandedCitations] = useState({});
  const messagesEndRef = useRef(null);

  const documentIds = selectedDocuments.map(d => d.id);

  // Load existing sessions
  const { data: sessions = [] } = useQuery({
    queryKey: ['qa-sessions'],
    queryFn: () => dataClient.entities.QASession.list('-last_activity'),
    retry: 3
  });

  const askQuestionMutation = useMutation({
    mutationFn: async ({ question, conversationHistory }) => {
      const response = await dataClient.functions.invoke('multiDocumentQnA', {
        document_ids: documentIds,
        question,
        conversation_history: conversationHistory,
        session_id: sessionId
      });
      return response.data;
    },
    onSuccess: (data) => {
      setConversation(prev => [...prev, data]);
      setQuestion('');
      if (sessionId) {
        queryClient.invalidateQueries({ queryKey: ['qa-sessions'] });
      }
    },
    onError: (error) => {
      toast.error('Failed to get answer: ' + error.message);
    }
  });

  const saveSessionMutation = useMutation({
    mutationFn: async (name) => {
      if (sessionId) {
        await dataClient.entities.QASession.update(sessionId, {
          session_name: name
        });
      } else {
        const newSession = await dataClient.entities.QASession.create({
          session_name: name,
          document_ids: documentIds,
          document_titles: selectedDocuments.map(d => d.title),
          conversation,
          last_activity: new Date().toISOString(),
          total_questions: conversation.length
        });
        setSessionId(newSession.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qa-sessions'] });
      setShowSaveDialog(false);
      toast.success('Session saved');
    }
  });

  const deleteSessionMutation = useMutation({
    mutationFn: (id) => dataClient.entities.QASession.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qa-sessions'] });
      toast.success('Session deleted');
    }
  });

  const pinSessionMutation = useMutation({
    mutationFn: ({ id, isPinned }) => 
      dataClient.entities.QASession.update(id, { is_pinned: !isPinned }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qa-sessions'] });
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  const handleAskQuestion = (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    askQuestionMutation.mutate({
      question: question.trim(),
      conversationHistory: conversation.map(qa => ({
        question: qa.question,
        answer: qa.answer
      }))
    });
  };

  const handleLoadSession = (session) => {
    setSessionId(session.id);
    setSessionName(session.session_name);
    setConversation(session.conversation || []);
    toast.info(`Loaded session: ${session.session_name}`);
  };

  const handleExportSession = () => {
    const exportData = {
      session_name: sessionName || 'Untitled Session',
      documents: selectedDocuments.map(d => ({ id: d.id, title: d.title })),
      conversation,
      exported_at: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qa-session-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Session exported');
  };

  const toggleCitation = (qaIndex, citationIndex) => {
    const key = `${qaIndex}-${citationIndex}`;
    setExpandedCitations(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div className="h-full flex flex-col bg-[#0a0e14]">
      {/* Header */}
      <div className="p-4 border-b border-[#2d3748] bg-[#151b23]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-purple-500" />
            <h2 className="text-lg font-bold text-white">Multi-Document Q&A</h2>
          </div>
          <div className="flex items-center gap-2">
            {conversation.length > 0 && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowSaveDialog(true)}
                  className="border-emerald-500/30 text-emerald-400"
                >
                  <Save className="w-4 h-4 mr-1" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleExportSession}
                  className="border-blue-500/30 text-blue-400"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Selected Documents */}
        <div className="flex flex-wrap gap-2">
          {selectedDocuments.map(doc => (
            <Badge key={doc.id} className="bg-purple-500/20 text-purple-400">
              <FileText className="w-3 h-3 mr-1" />
              {doc.title}
            </Badge>
          ))}
        </div>
      </div>

      {/* Saved Sessions Sidebar (if any) */}
      {sessions.length > 0 && (
        <div className="p-4 bg-[#151b23] border-b border-[#2d3748]">
          <p className="text-xs text-gray-400 mb-2">Recent Sessions:</p>
          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
            {sessions.slice(0, 5).map(session => (
              <Button
                key={session.id}
                size="sm"
                variant="ghost"
                onClick={() => handleLoadSession(session)}
                className="text-gray-400 hover:text-white text-xs"
              >
                {session.is_pinned && <Pin className="w-3 h-3 mr-1 text-amber-500" />}
                <BookOpen className="w-3 h-3 mr-1" />
                {session.session_name}
                <Badge variant="outline" className="ml-2 text-xs">
                  {session.total_questions}
                </Badge>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Conversation Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {conversation.length === 0 ? (
          <div className="text-center py-12">
            <Sparkles className="w-12 h-12 text-purple-500 mx-auto mb-4 opacity-50" />
            <p className="text-gray-400 mb-2">Ask a question about these documents</p>
            <p className="text-sm text-gray-500">AI will search across all {selectedDocuments.length} selected documents</p>
          </div>
        ) : (
          conversation.map((qa, qaIndex) => (
            <div key={qaIndex} className="space-y-3">
              {/* Question */}
              <div className="flex justify-end">
                <div className="max-w-[80%] bg-blue-500/20 border border-blue-500/30 rounded-lg p-3">
                  <p className="text-sm text-white">{qa.question}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {format(new Date(qa.asked_at), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>

              {/* Answer */}
              <div className="flex justify-start">
                <div className="max-w-[85%] bg-[#151b23] border border-[#2d3748] rounded-lg p-4">
                  <div className="flex items-start gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-purple-500 mt-1 shrink-0" />
                    <div className="flex-1">
                      <ReactMarkdown className="text-sm text-gray-300 prose prose-sm prose-invert max-w-none">
                        {qa.answer}
                      </ReactMarkdown>
                    </div>
                  </div>

                  {/* Confidence */}
                  <div className="flex items-center gap-2 mt-3 mb-3">
                    {qa.confidence >= 0.8 ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : qa.confidence >= 0.6 ? (
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    )}
                    <span className="text-xs text-gray-500">
                      Confidence: {Math.round(qa.confidence * 100)}%
                    </span>
                  </div>

                  {/* Citations */}
                  {qa.citations && qa.citations.length > 0 && (
                    <div className="border-t border-[#2d3748] pt-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Quote className="w-3 h-3 text-gray-500" />
                        <span className="text-xs text-gray-500 font-semibold">
                          Sources ({qa.citations.length})
                        </span>
                      </div>
                      <div className="space-y-2">
                        {qa.citations.map((citation, citIndex) => {
                          const isExpanded = expandedCitations[`${qaIndex}-${citIndex}`];
                          return (
                            <div
                              key={citIndex}
                              className="bg-[#1a2128] rounded p-2 text-xs"
                            >
                              <button
                                onClick={() => toggleCitation(qaIndex, citIndex)}
                                className="w-full flex items-center justify-between hover:bg-[#0a0e14] p-1 rounded transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  <FileText className="w-3 h-3 text-blue-400" />
                                  <span className="text-gray-300 font-medium">
                                    {citation.document_title}
                                  </span>
                                  {citation.page_number && (
                                    <Badge variant="outline" className="text-xs">
                                      p. {citation.page_number}
                                    </Badge>
                                  )}
                                  {citation.relevance_score && (
                                    <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                                      {Math.round(citation.relevance_score * 100)}%
                                    </Badge>
                                  )}
                                </div>
                                {isExpanded ? (
                                  <ChevronUp className="w-3 h-3 text-gray-500" />
                                ) : (
                                  <ChevronDown className="w-3 h-3 text-gray-500" />
                                )}
                              </button>
                              {isExpanded && citation.excerpt && (
                                <div className="mt-2 pl-5 pr-2 py-1 border-l-2 border-purple-500/30">
                                  <p className="text-gray-400 italic">{citation.excerpt}</p>
                                  {citation.document_id && (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => {
                                        const doc = selectedDocuments.find(d => d.id === citation.document_id);
                                        if (doc) window.open(doc.file_url, '_blank');
                                      }}
                                      className="text-blue-400 hover:text-blue-300 mt-1 text-xs p-0 h-auto"
                                    >
                                      <ExternalLink className="w-3 h-3 mr-1" />
                                      Open Document
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Cross-document Insights */}
                  {qa.cross_document_insights && qa.cross_document_insights.length > 0 && (
                    <div className="border-t border-[#2d3748] pt-3 mt-3">
                      <p className="text-xs text-gray-500 font-semibold mb-2">Cross-Document Insights:</p>
                      <ul className="space-y-1">
                        {qa.cross_document_insights.map((insight, idx) => (
                          <li key={idx} className="text-xs text-emerald-400 flex items-start gap-2">
                            <span className="text-emerald-500 mt-0.5">•</span>
                            <span>{insight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Key Findings */}
                  {qa.key_findings && qa.key_findings.length > 0 && (
                    <div className="border-t border-[#2d3748] pt-3 mt-3">
                      <p className="text-xs text-gray-500 font-semibold mb-2">Key Findings:</p>
                      <ul className="space-y-1">
                        {qa.key_findings.map((finding, idx) => (
                          <li key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                            <div>
                              <span>{finding.finding}</span>
                              {finding.source_documents && (
                                <span className="text-gray-500 ml-2">
                                  (Docs: {finding.source_documents.map(idx => idx + 1).join(', ')})
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-[#2d3748] bg-[#151b23]">
        <form onSubmit={handleAskQuestion} className="flex gap-2">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={conversation.length > 0 ? "Ask a follow-up question..." : "Ask a question about these documents..."}
            disabled={askQuestionMutation.isPending}
            className="flex-1 bg-[#1a2128] border-[#2d3748] text-white"
          />
          <Button
            type="submit"
            disabled={!question.trim() || askQuestionMutation.isPending}
            className="bg-purple-500 hover:bg-purple-600"
          >
            {askQuestionMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
        {conversation.length > 0 && (
          <p className="text-xs text-gray-500 mt-2">
            {conversation.length} question{conversation.length !== 1 ? 's' : ''} asked • Context-aware follow-ups enabled
          </p>
        )}
      </div>

      {/* Save Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <Card className="bg-[#151b23] border-[#2d3748] w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-white">Save Q&A Session</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-2">Session Name</label>
                <Input
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  placeholder="E.g., 'Participant Plan Review'"
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowSaveDialog(false)}
                  className="flex-1 border-[#2d3748] text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => sessionName && saveSessionMutation.mutate(sessionName)}
                  disabled={!sessionName || saveSessionMutation.isPending}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                >
                  {saveSessionMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Save'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}