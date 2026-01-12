import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Search, Loader2, FileText, Eye, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AIDocumentSearch({ onDocumentSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) {
      toast.error('Please enter a search query');
      return;
    }

    setIsSearching(true);
    try {
      const response = await dataClient.functions.invoke('searchDocuments', {
        query: query.trim()
      });

      if (response.data.success) {
        setResults(response.data);
        toast.success(`Found ${response.data.results.length} relevant documents`);
      } else {
        toast.error(response.data.error || 'Search failed');
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search documents');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Card className="bg-[#151b23] border-purple-500/30">
      <CardHeader className="border-b border-purple-500/30 bg-purple-500/5">
        <CardTitle className="text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          AI-Powered Search
          <Badge className="bg-purple-500/20 text-purple-400 ml-auto text-xs">
            Semantic Search
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
              placeholder="Search by content, entities, amounts, dates... e.g., 'insurance policy for 123 Main St'"
              className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>
          <Button
            onClick={handleSearch}
            disabled={isSearching || !query.trim()}
            className="bg-purple-500 hover:bg-purple-600"
          >
            {isSearching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </Button>
        </div>

        <p className="text-xs text-gray-400">
          💡 AI understands context and semantics - try natural language queries like 
          "contracts expiring next month" or "documents mentioning John Smith"
        </p>

        {results && (
          <div className="space-y-3 pt-4 border-t border-[#2d3748]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">
                Found {results.results.length} documents ({results.total_documents_searched} analyzed)
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setResults(null);
                  setQuery('');
                }}
                className="text-gray-500 hover:text-white"
              >
                Clear
              </Button>
            </div>

            {results.results.length === 0 ? (
              <div className="text-center py-6">
                <FileText className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No matching documents found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {results.results.map((result) => (
                  <div 
                    key={result.document_id}
                    className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-purple-500/30 transition-all"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold text-white mb-1">{result.document.title}</h4>
                        <p className="text-xs text-gray-500 mb-2">
                          {result.document.document_type} • Uploaded {format(new Date(result.document.uploaded_at), 'MMM d, yyyy')}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {result.relevance_score}% Match
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-400 mb-3">
                      <strong className="text-purple-400">Why:</strong> {result.match_reason}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(result.document.file_url, '_blank')}
                        className="border-[#2d3748] text-gray-300"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                      {onDocumentSelect && (
                        <Button
                          size="sm"
                          onClick={() => onDocumentSelect(result.document)}
                          className="bg-purple-500 hover:bg-purple-600"
                        >
                          <FileText className="w-3 h-3 mr-1" />
                          Details
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}