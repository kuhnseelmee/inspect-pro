import React, { useState, useRef, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search,
  Loader2,
  FileText,
  Sparkles,
  MessageSquare,
  Lightbulb,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import ReactMarkdown from 'react-markdown';

export default function ContextualSearch({ knowledgeSourceId = null }) {
  const [query, setQuery] = useState('');
  const [conversationHistory, setConversationHistory] = useState([]);
  const [expandedResults, setExpandedResults] = useState({});
  const messagesEndRef = useRef(null);

  const searchMutation = useMutation({
    mutationFn: async (searchQuery) => {
      const response = await dataClient.functions.invoke('contextualSemanticSearch', {
        query: searchQuery,
        conversation_context: conversationHistory,
        extract_key_findings: true,
        knowledge_source_id: knowledgeSourceId,
        top_k: 10
      });
      return response.data;
    },
    onSuccess: (data) => {
      setConversationHistory(prev => [...prev, {
        query: data.query,
        results: data.results,
        key_findings: data.key_findings,
        summary: data.search_summary,
        timestamp: new Date().toISOString()
      }]);
      setQuery('');
    },
    onError: (error) => {
      toast.error('Search failed: ' + error.message);
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationHistory]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    searchMutation.mutate(query.trim());
  };

  const toggleResultExpansion = (historyIdx, resultIdx) => {
    const key = `${historyIdx}-${resultIdx}`;
    setExpandedResults(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={conversationHistory.length > 0 
                ? "Ask a follow-up question..." 
                : "Ask a question or describe what you're looking for..."
              }
              disabled={searchMutation.isPending}
              className="flex-1 bg-[#1a2128] border-[#2d3748] text-white"
            />
            <Button
              type="submit"
              disabled={!query.trim() || searchMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {searchMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </form>
          {conversationHistory.length > 0 && (
            <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
              <MessageSquare className="w-3 h-3" />
              {conversationHistory.length} question{conversationHistory.length !== 1 ? 's' : ''} asked
              <span className="text-purple-400">• Context-aware search enabled</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Conversation History */}
      <div className="space-y-6">
        {conversationHistory.map((entry, historyIdx) => (
          <div key={historyIdx} className="space-y-3">
            {/* Query */}
            <div className="flex justify-end">
              <div className="max-w-[80%] bg-blue-500/20 border border-blue-500/30 rounded-lg p-3">
                <p className="text-sm text-white">{entry.query}</p>
              </div>
            </div>

            {/* Key Findings */}
            {entry.key_findings && entry.key_findings.length > 0 && (
              <Card className="bg-emerald-500/10 border-emerald-500/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-emerald-400 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    Key Findings ({entry.key_findings.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {entry.key_findings.map((finding, idx) => (
                    <div 
                      key={idx}
                      className={`p-3 rounded-lg ${
                        finding.is_key_finding ? 'bg-emerald-500/20 border border-emerald-500/40' : 'bg-[#1a2128]'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm text-white">{finding.finding}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge className="bg-blue-500/20 text-blue-400 text-xs">
                              {finding.finding_type}
                            </Badge>
                            {finding.source_document_title && (
                              <span className="text-xs text-gray-400">
                                from: {finding.source_document_title}
                              </span>
                            )}
                            {finding.confidence && (
                              <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">
                                {Math.round(finding.confidence * 100)}% confident
                              </Badge>
                            )}
                            {finding.actionable && (
                              <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                                Actionable
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Search Results */}
            {entry.results && entry.results.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-gray-400 px-2">
                  {entry.results.length} relevant document{entry.results.length !== 1 ? 's' : ''} found
                </p>
                {entry.results.map((result, resultIdx) => (
                  <Card 
                    key={resultIdx}
                    className={`bg-[#151b23] border-[#2d3748] ${
                      result.is_key_finding ? 'border-emerald-500/50' : ''
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-emerald-500" />
                          <h4 className="text-sm font-semibold text-white">
                            {result.document?.title || 'Untitled'}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          {result.is_key_finding && (
                            <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">
                              <Sparkles className="w-3 h-3 mr-1" />
                              Key Finding
                            </Badge>
                          )}
                          {result.confidence && (
                            <Badge className={`text-xs ${
                              result.confidence > 0.8 ? 'bg-emerald-500/20 text-emerald-400' :
                              result.confidence > 0.6 ? 'bg-blue-500/20 text-blue-400' :
                              'bg-amber-500/20 text-amber-400'
                            }`}>
                              {Math.round(result.confidence * 100)}%
                            </Badge>
                          )}
                        </div>
                      </div>

                      {result.context_snippet && (
                        <div className="p-2 bg-[#0a0e14] border border-[#2d3748] rounded-lg mb-2">
                          <p className="text-xs text-gray-300">{result.context_snippet}</p>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleResultExpansion(historyIdx, resultIdx)}
                          className="text-xs text-gray-400 hover:text-white -ml-2"
                        >
                          {expandedResults[`${historyIdx}-${resultIdx}`] ? (
                            <ChevronUp className="w-3 h-3 mr-1" />
                          ) : (
                            <ChevronDown className="w-3 h-3 mr-1" />
                          )}
                          {expandedResults[`${historyIdx}-${resultIdx}`] ? 'Hide' : 'Show'} Details
                        </Button>
                        {result.document?.file_url && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(result.document.file_url, '_blank')}
                            className="text-xs text-blue-400 hover:text-blue-300"
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Open
                          </Button>
                        )}
                      </div>

                      {expandedResults[`${historyIdx}-${resultIdx}`] && result.score_breakdown && (
                        <div className="mt-3 pt-3 border-t border-[#2d3748] space-y-2">
                          <p className="text-xs text-gray-400">Match Analysis:</p>
                          <p className="text-xs text-gray-300">{result.match_reasoning}</p>
                          <div className="space-y-1">
                            {Object.entries(result.score_breakdown).map(([key, value]) => (
                              <div key={key} className="flex items-center gap-2">
                                <span className="text-xs text-gray-400 w-24 capitalize">
                                  {key.replace('_', ' ')}:
                                </span>
                                <div className="flex-1 h-1.5 bg-[#1a2128] rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-to-r from-emerald-500 to-blue-500"
                                    style={{ width: `${value * 100}%` }}
                                  />
                                </div>
                                <span className="text-xs text-gray-400 w-12 text-right">
                                  {Math.round(value * 100)}%
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {conversationHistory.length === 0 && (
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-12 text-center">
            <Sparkles className="w-12 h-12 text-purple-500 mx-auto mb-4 opacity-50" />
            <p className="text-gray-400 mb-2">Start a contextual search conversation</p>
            <p className="text-sm text-gray-500">AI remembers your previous questions for better results</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}