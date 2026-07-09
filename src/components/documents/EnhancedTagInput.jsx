import React, { useState, useEffect, useCallback } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Tag,
  Plus,
  X,
  Check,
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';

export default function EnhancedTagInput({ 
  selectedTags, 
  onTagsChange, 
  documentType,
  fileUrl,
  title,
  description,
  showAISuggestions = true
}) {
  const [tagInput, setTagInput] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [acceptedAiTags, setAcceptedAiTags] = useState(new Set());
  const [rejectedAiTags, setRejectedAiTags] = useState(new Set());
  const [expandedCategories, setExpandedCategories] = useState(new Set());

  const { data: categories = [] } = useQuery({
    queryKey: ['tag-categories'],
    queryFn: () => dataClient.entities.TagCategory.list('sort_order'),
    initialData: [],
  });

  const fetchAISuggestions = useCallback(async () => {
    setLoadingSuggestions(true);
    try {
      const response = await dataClient.functions.invoke('suggestDocumentTags', {
        file_url: fileUrl,
        document_type: documentType,
        title: title || '',
        description: description || ''
      });

      if (response.data.success) {
        setAiSuggestions(response.data.suggested_tags || []);
      }
    } catch (error) {
      console.error('Failed to fetch AI suggestions:', error);
    } finally {
      setLoadingSuggestions(false);
    }
  }, [description, documentType, fileUrl, title]);

  useEffect(() => {
    if (showAISuggestions && fileUrl && documentType) {
      fetchAISuggestions();
    }
  }, [documentType, fetchAISuggestions, fileUrl, showAISuggestions]);

  const handleAddTag = () => {
    if (!tagInput.trim()) return;

    const formattedTag = tagInput.trim().toLowerCase().replace(/\s+/g, '_');
    
    if (selectedTags.includes(formattedTag)) {
      toast.error('Tag already added');
      return;
    }

    onTagsChange([...selectedTags, formattedTag]);
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    onTagsChange(selectedTags.filter(t => t !== tagToRemove));
  };

  const handleAcceptAITag = (tag) => {
    if (!selectedTags.includes(tag)) {
      onTagsChange([...selectedTags, tag]);
      setAcceptedAiTags(new Set([...acceptedAiTags, tag]));
      toast.success(`Tag "${tag}" added`);
    }
  };

  const handleRejectAITag = (tag) => {
    setRejectedAiTags(new Set([...rejectedAiTags, tag]));
  };

  const handleAcceptAllAI = () => {
    const newTags = aiSuggestions.filter(tag => 
      !selectedTags.includes(tag) && !rejectedAiTags.has(tag)
    );
    onTagsChange([...selectedTags, ...newTags]);
    setAcceptedAiTags(new Set([...acceptedAiTags, ...newTags]));
    toast.success(`${newTags.length} tags added`);
  };

  const toggleCategory = (categoryId) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const handleCategoryTagClick = (tag) => {
    if (selectedTags.includes(tag)) {
      handleRemoveTag(tag);
    } else {
      onTagsChange([...selectedTags, tag]);
    }
  };

  return (
    <div className="space-y-4">
      {/* AI Suggestions */}
      {showAISuggestions && fileUrl && (
        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-semibold text-purple-400">AI Tag Suggestions</span>
            </div>
            {loadingSuggestions && (
              <Loader2 className="w-4 h-4 text-purple-500 animate-spin" />
            )}
          </div>

          {loadingSuggestions ? (
            <p className="text-sm text-gray-400">Analyzing document...</p>
          ) : aiSuggestions.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-2 mb-3">
                {aiSuggestions.map(tag => {
                  const isAccepted = acceptedAiTags.has(tag) || selectedTags.includes(tag);
                  const isRejected = rejectedAiTags.has(tag);

                  if (isRejected) return null;

                  return (
                    <Badge
                      key={tag}
                      className={`flex items-center gap-2 ${
                        isAccepted 
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                          : 'bg-purple-500/20 text-purple-400 border-purple-500/40'
                      }`}
                    >
                      {tag}
                      {!isAccepted && (
                        <>
                          <Check
                            className="w-3 h-3 cursor-pointer hover:text-emerald-400"
                            onClick={() => handleAcceptAITag(tag)}
                          />
                          <X
                            className="w-3 h-3 cursor-pointer hover:text-red-400"
                            onClick={() => handleRejectAITag(tag)}
                          />
                        </>
                      )}
                    </Badge>
                  );
                })}
              </div>
              {aiSuggestions.some(tag => !acceptedAiTags.has(tag) && !rejectedAiTags.has(tag) && !selectedTags.includes(tag)) && (
                <Button
                  size="sm"
                  onClick={handleAcceptAllAI}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Check className="w-3 h-3 mr-1" />
                  Accept All
                </Button>
              )}
            </>
          ) : (
            <p className="text-sm text-gray-400">No suggestions available</p>
          )}
        </Card>
      )}

      {/* Category-Based Tag Selection */}
      {categories.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm text-gray-300 block">Browse Tags by Category</label>
          {categories.map(category => (
            <Card key={category.id} className="bg-[#1a2128] border-[#2d3748]">
              <div
                className="p-3 cursor-pointer hover:bg-[#2d3748]/30 transition-colors flex items-center justify-between"
                onClick={() => toggleCategory(category.id)}
              >
                <div className="flex items-center gap-2">
                  {expandedCategories.has(category.id) ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-sm text-white">{category.category_name}</span>
                  <Badge variant="outline" className="border-[#2d3748] text-gray-400 text-xs">
                    {category.tags.length}
                  </Badge>
                </div>
              </div>

              {expandedCategories.has(category.id) && (
                <div className="p-3 pt-0 flex flex-wrap gap-2">
                  {category.tags.map(tag => (
                    <Badge
                      key={tag}
                      className={`cursor-pointer transition-all ${
                        selectedTags.includes(tag)
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          : 'bg-gray-500/20 text-gray-400 border-gray-500/40 hover:border-emerald-500/40'
                      }`}
                      onClick={() => handleCategoryTagClick(tag)}
                    >
                      {tag}
                      {selectedTags.includes(tag) && (
                        <Check className="w-3 h-3 ml-1" />
                      )}
                    </Badge>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Selected Tags */}
      {selectedTags.length > 0 && (
        <div>
          <label className="text-sm text-gray-300 mb-2 block">Selected Tags ({selectedTags.length})</label>
          <div className="flex flex-wrap gap-2 p-3 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg">
            {selectedTags.map(tag => (
              <Badge
                key={tag}
                className="bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
              >
                {tag}
                <X
                  className="w-3 h-3 ml-2 cursor-pointer hover:text-red-400"
                  onClick={() => handleRemoveTag(tag)}
                />
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Manual Tag Input */}
      <div>
        <label className="text-sm text-gray-300 mb-2 block">Add Custom Tags</label>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="Enter custom tag..."
            className="bg-[#1a2128] border-[#2d3748] text-white"
          />
          <Button
            onClick={handleAddTag}
            variant="outline"
            className="border-emerald-500/30 text-emerald-400"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Tags will be formatted as lowercase_with_underscores
        </p>
      </div>
    </div>
  );
}
