import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Loader2, FileText, Calendar, User, TrendingUp, Filter, X, AlertCircle, Lightbulb, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import RAGSetupGuide from './RAGSetupGuide';
import { MobileDatePicker } from '@/components/mobile/MobileDateTimePicker';

/**
 * Semantic search component using RAG-Anything
 * Enables intelligent document search beyond keyword matching
 */
export default function SemanticSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [ragNotConfigured, setRagNotConfigured] = useState(false);
  const [querySuggestions, setQuerySuggestions] = useState([]);
  const [hasTypos, setHasTypos] = useState(false);
  const [searchSummary, setSearchSummary] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedResults, setExpandedResults] = useState({});
  const [filters, setFilters] = useState({
    document_types: [],
    date_from: '',
    date_to: '',
    related_entities: []
  });

  // Fetch properties for entity filtering
  const { data: properties = [] } = useQuery({
    queryKey: ['properties-for-search'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const handleSearch = async (searchQuery = null) => {
    const queryToSearch = searchQuery || query;
    if (!queryToSearch.trim()) {
      toast.error('Please enter a search query');
      return;
    }

    setLoading(true);
    setSearched(true);
    if (searchQuery) setQuery(searchQuery);

    try {
      // Build filters object
      const activeFilters = {
        document_types: filters.document_types.length > 0 ? filters.document_types : undefined,
        date_from: filters.date_from || undefined,
        date_to: filters.date_to || undefined,
        related_entities: filters.related_entities.length > 0 ? filters.related_entities : undefined
      };

      const { data: result } = await dataClient.functions.invoke('invokeRAG', {
        action: 'search',
        query: queryToSearch.trim(),
        options: {
          top_k: 20,
          filters: activeFilters
        }
      });

      if (result.success) {
        setResults(result.results || []);
        setQuerySuggestions(result.query_suggestions || []);
        setHasTypos(result.has_typos || false);
        setSearchSummary(result.search_summary || '');
        
        if (result.results.length === 0) {
          toast.info('No documents found matching your query');
        }
      } else {
        if (result.error?.includes('not configured')) {
          setRagNotConfigured(true);
        }
        toast.error(result.error || 'Search failed');
        setResults([]);
      }
    } catch (error) {
      console.error('Semantic search error:', error);
      if (error.message?.includes('not configured') || error.message?.includes('503')) {
        setRagNotConfigured(true);
      }
      toast.error('Failed to perform semantic search: ' + error.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => {
      if (filterType === 'document_types') {
        const current = prev.document_types || [];
        return {
          ...prev,
          document_types: current.includes(value)
            ? current.filter(t => t !== value)
            : [...current, value]
        };
      } else if (filterType === 'related_entities') {
        const current = prev.related_entities || [];
        return {
          ...prev,
          related_entities: current.includes(value)
            ? current.filter(e => e !== value)
            : [...current, value]
        };
      } else {
        return { ...prev, [filterType]: value };
      }
    });
  };

  const clearFilters = () => {
    setFilters({
      document_types: [],
      date_from: '',
      date_to: '',
      related_entities: []
    });
  };

  const hasActiveFilters = () => {
    return filters.document_types.length > 0 || 
           filters.date_from || 
           filters.date_to || 
           filters.related_entities.length > 0;
  };

  const toggleResultExpansion = (resultIndex) => {
    setExpandedResults(prev => ({
      ...prev,
      [resultIndex]: !prev[resultIndex]
    }));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="space-y-6">
      {/* Setup Guide */}
      {ragNotConfigured && <RAGSetupGuide />}

      {/* Search Input */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-emerald-500" />
            Intelligent Semantic Search
          </CardTitle>
          <p className="text-sm text-gray-400 mt-2">
            Ask questions or describe what you're looking for. AI understands context and meaning beyond keywords.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g., 'Find contracts expiring next quarter' or 'Show fire safety inspection reports'"
              className="flex-1 bg-[#1a2128] border-[#2d3748] text-white"
              disabled={loading}
            />
            <Button
              onClick={() => handleSearch()}
              disabled={loading || !query.trim()}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={`border-[#2d3748] ${hasActiveFilters() ? 'text-emerald-400 border-emerald-500/50' : 'text-gray-400'}`}
            >
              <Filter className="w-4 h-4" />
              {hasActiveFilters() && (
                <Badge className="ml-2 bg-emerald-600 text-white text-xs px-1.5 py-0">
                  {filters.document_types.length + filters.related_entities.length + (filters.date_from ? 1 : 0) + (filters.date_to ? 1 : 0)}
                </Badge>
              )}
            </Button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="p-4 bg-[#0a0e14] border border-[#2d3748] rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Advanced Filters</h3>
                {hasActiveFilters() && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-xs text-gray-400 hover:text-white"
                  >
                    Clear All
                  </Button>
                )}
              </div>

              {/* Document Types */}
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Document Types</label>
                <div className="flex flex-wrap gap-2">
                  {['certification', 'contract', 'insurance', 'license', 'policy', 'compliance', 'other'].map(type => (
                    <Badge
                      key={type}
                      onClick={() => handleFilterChange('document_types', type)}
                      className={`cursor-pointer ${
                        filters.document_types.includes(type)
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500'
                          : 'bg-[#1a2128] text-gray-400 border-[#2d3748]'
                      }`}
                    >
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-3">
                <MobileDatePicker
                  label="From Date"
                  value={filters.date_from}
                  onChange={(value) => handleFilterChange('date_from', value)}
                />
                <MobileDatePicker
                  label="To Date"
                  value={filters.date_to}
                  onChange={(value) => handleFilterChange('date_to', value)}
                />
              </div>

              {/* Related Properties */}
              {properties.length > 0 && (
                <div>
                  <label className="text-xs text-gray-400 mb-2 block">Related Properties</label>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                    {properties.slice(0, 10).map(prop => (
                      <Badge
                        key={prop.id}
                        onClick={() => handleFilterChange('related_entities', prop.id)}
                        className={`cursor-pointer ${
                          filters.related_entities.includes(prop.id)
                            ? 'bg-blue-500/20 text-blue-400 border-blue-500'
                            : 'bg-[#1a2128] text-gray-400 border-[#2d3748]'
                        }`}
                      >
                        <Building2 className="w-3 h-3 mr-1" />
                        {prop.name || prop.address}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Query Suggestions */}
          {hasTypos && querySuggestions.length > 0 && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <div className="flex items-start gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-amber-400 font-semibold mb-2">Did you mean:</p>
                  <div className="flex flex-wrap gap-2">
                    {querySuggestions.map((suggestion, idx) => (
                      <Button
                        key={idx}
                        variant="outline"
                        size="sm"
                        onClick={() => handleSearch(suggestion.suggested_query)}
                        className="text-xs border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                        title={suggestion.reason}
                      >
                        <Lightbulb className="w-3 h-3 mr-1" />
                        {suggestion.suggested_query}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search Results */}
      {searched && (
        <div className="space-y-4">
          {loading ? (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardContent className="p-12 text-center">
                <Loader2 className="w-12 h-12 text-emerald-500 mx-auto mb-4 animate-spin" />
                <p className="text-gray-400">Searching with AI...</p>
              </CardContent>
            </Card>
          ) : results.length === 0 ? (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardContent className="p-12 text-center">
                <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Results Found</h3>
                <p className="text-gray-400">Try rephrasing your query or using different terms</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">
                    Found {results.length} relevant document{results.length !== 1 ? 's' : ''}
                  </p>
                  <Badge className="bg-emerald-600 text-white">AI-Powered</Badge>
                </div>

                {searchSummary && (
                  <Card className="bg-blue-500/10 border-blue-500/30">
                    <CardContent className="p-3">
                      <p className="text-sm text-blue-400">{searchSummary}</p>
                    </CardContent>
                  </Card>
                )}

                {querySuggestions.length > 0 && !hasTypos && (
                  <Card className="bg-purple-500/10 border-purple-500/30">
                    <CardContent className="p-3">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                        <div className="flex-1">
                          <p className="text-xs text-purple-400 font-semibold mb-2">Related searches:</p>
                          <div className="flex flex-wrap gap-2">
                            {querySuggestions.map((suggestion, idx) => (
                              <Button
                                key={idx}
                                variant="ghost"
                                size="sm"
                                onClick={() => handleSearch(suggestion.suggested_query)}
                                className="text-xs text-purple-400 hover:bg-purple-500/10 h-7"
                              >
                                {suggestion.suggested_query}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {results.map((result, index) => (
                <Card 
                  key={result.document_id || index} 
                  className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/50 transition-all"
                >
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <FileText className="w-5 h-5 text-emerald-500" />
                          <h3 className="text-lg font-semibold text-white">
                            {result.document?.title || 'Untitled Document'}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          {result.confidence && (
                            <Badge 
                              className={
                                result.confidence > 0.8
                                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500'
                                  : result.confidence > 0.6
                                  ? 'bg-blue-500/20 text-blue-400 border-blue-500'
                                  : 'bg-amber-500/20 text-amber-400 border-amber-500'
                              }
                            >
                              <TrendingUp className="w-3 h-3 mr-1" />
                              {Math.round(result.confidence * 100)}%
                            </Badge>
                          )}
                        </div>
                      </div>

                      {result.document && (
                        <div className="flex flex-wrap gap-2 text-xs">
                          {result.document.document_type && (
                            <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                              {result.document.document_type}
                            </Badge>
                          )}
                          {result.document.created_date && (
                            <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                              <Calendar className="w-3 h-3 mr-1" />
                              {format(new Date(result.document.created_date), 'MMM d, yyyy')}
                            </Badge>
                          )}
                          {result.document.uploaded_by && (
                            <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                              <User className="w-3 h-3 mr-1" />
                              {result.document.uploaded_by.split('@')[0]}
                            </Badge>
                          )}
                        </div>
                      )}

                      {/* Highlighted Terms */}
                      {result.highlighted_terms && result.highlighted_terms.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {result.highlighted_terms.slice(0, 5).map((term, idx) => (
                            <Badge key={idx} className="bg-purple-500/20 text-purple-400 text-xs border-purple-500/40">
                              {term}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {/* Context Snippet */}
                      {result.context_snippet && (
                        <div className="p-3 bg-[#0a0e14] border border-[#2d3748] rounded-lg">
                          <p className="text-sm text-gray-300 leading-relaxed">
                            {result.context_snippet}
                          </p>
                        </div>
                      )}

                      {/* Score Breakdown - Expandable */}
                      {result.score_breakdown && (
                        <div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleResultExpansion(index)}
                            className="text-xs text-gray-400 hover:text-white -ml-2"
                          >
                            {expandedResults[index] ? (
                              <ChevronUp className="w-3 h-3 mr-1" />
                            ) : (
                              <ChevronDown className="w-3 h-3 mr-1" />
                            )}
                            {expandedResults[index] ? 'Hide' : 'Show'} Ranking Details
                          </Button>
                          
                          {expandedResults[index] && (
                            <div className="mt-2 p-3 bg-[#0a0e14] border border-[#2d3748] rounded-lg space-y-2">
                              <p className="text-xs text-gray-400 mb-2">Match Reasoning:</p>
                              <p className="text-sm text-gray-300 mb-3">{result.match_reasoning}</p>
                              
                              <div className="space-y-1.5">
                                {Object.entries(result.score_breakdown).map(([key, value]) => (
                                  <div key={key} className="flex items-center gap-2">
                                    <span className="text-xs text-gray-400 capitalize w-24">
                                      {key.replace('_', ' ')}:
                                    </span>
                                    <div className="flex-1 h-2 bg-[#1a2128] rounded-full overflow-hidden">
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
                        </div>
                      )}

                      {/* Actions */}
                      {result.document && (
                        <div className="flex gap-2 pt-2">
                          <Link to={createPageUrl(`Documents?id=${result.document.id}`)}>
                            <Button variant="outline" size="sm" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
                              View Document
                            </Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
