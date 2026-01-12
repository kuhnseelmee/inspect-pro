import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Tag,
  Plus,
  FolderOpen,
  Trash2,
  TrendingUp,
  X,
  Hash,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';

export default function TagManagement() {
  const queryClient = useQueryClient();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#3b82f6');
  const [tagInput, setTagInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['tag-categories'],
    queryFn: () => dataClient.entities.TagCategory.list('sort_order'),
    initialData: [],
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['all-documents'],
    queryFn: () => dataClient.entities.Document.list(),
    initialData: [],
  });

  const createCategoryMutation = useMutation({
    mutationFn: (data) => dataClient.entities.TagCategory.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tag-categories'] });
      setNewCategoryName('');
      setNewCategoryDescription('');
      setNewCategoryColor('#3b82f6');
      toast.success('Category created successfully');
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, data }) => dataClient.entities.TagCategory.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tag-categories'] });
      toast.success('Category updated successfully');
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id) => dataClient.entities.TagCategory.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tag-categories'] });
      toast.success('Category deleted successfully');
    },
  });

  const handleCreateCategory = () => {
    if (!newCategoryName.trim()) {
      toast.error('Category name is required');
      return;
    }

    createCategoryMutation.mutate({
      category_name: newCategoryName.trim(),
      description: newCategoryDescription.trim(),
      color: newCategoryColor,
      tags: [],
      sort_order: categories.length
    });
  };

  const handleAddTagToCategory = (category) => {
    if (!tagInput.trim()) {
      toast.error('Tag name is required');
      return;
    }

    const formattedTag = tagInput.trim().toLowerCase().replace(/\s+/g, '_');
    
    if (category.tags.includes(formattedTag)) {
      toast.error('Tag already exists in this category');
      return;
    }

    updateCategoryMutation.mutate({
      id: category.id,
      data: {
        tags: [...category.tags, formattedTag]
      }
    });
    setTagInput('');
  };

  const handleRemoveTagFromCategory = (category, tagToRemove) => {
    updateCategoryMutation.mutate({
      id: category.id,
      data: {
        tags: category.tags.filter(t => t !== tagToRemove)
      }
    });
  };

  const getTagUsageCount = (tag) => {
    return documents.filter(doc => doc.tags?.includes(tag)).length;
  };

  const getUnusedTags = () => {
    const allTags = new Set();
    documents.forEach(doc => {
      doc.tags?.forEach(tag => allTags.add(tag));
    });

    const categorizedTags = new Set();
    categories.forEach(cat => {
      cat.tags?.forEach(tag => categorizedTags.add(tag));
    });

    return Array.from(allTags).filter(tag => !categorizedTags.has(tag));
  };

  const getTotalTagUsage = () => {
    const tagCounts = {};
    documents.forEach(doc => {
      doc.tags?.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    return tagCounts;
  };

  const colorOptions = [
    { value: '#3b82f6', label: 'Blue' },
    { value: '#10b981', label: 'Green' },
    { value: '#f59e0b', label: 'Amber' },
    { value: '#ef4444', label: 'Red' },
    { value: '#8b5cf6', label: 'Purple' },
    { value: '#ec4899', label: 'Pink' },
    { value: '#06b6d4', label: 'Cyan' },
  ];

  const stats = {
    totalCategories: categories.length,
    totalTags: categories.reduce((sum, cat) => sum + cat.tags.length, 0),
    uncategorized: getUnusedTags().length,
    totalDocuments: documents.filter(d => d.tags?.length > 0).length
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Tag Management</h1>
            <p className="text-gray-400">Organize documents with custom tag categories and AI suggestions</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FolderOpen className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Categories</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalCategories}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Total Tags</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalTags}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-gray-400">Uncategorized</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.uncategorized}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Tagged Docs</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalDocuments}</p>
            </CardContent>
          </Card>
        </div>

        {/* Create New Category */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-500" />
              Create New Category
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Category Name</label>
                <Input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g., Compliance, Property Type"
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Description (Optional)</label>
                <Input
                  value={newCategoryDescription}
                  onChange={(e) => setNewCategoryDescription(e.target.value)}
                  placeholder="What this category represents"
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {colorOptions.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setNewCategoryColor(value)}
                      className={`w-10 h-10 rounded-lg border-2 transition-all ${
                        newCategoryColor === value ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:border-gray-600'
                      }`}
                      style={{ backgroundColor: value }}
                      title={label}
                    />
                  ))}
                </div>
              </div>
            </div>
            <Button
              onClick={handleCreateCategory}
              disabled={createCategoryMutation.isPending || !newCategoryName.trim()}
              className="mt-4 bg-emerald-600 hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Category
            </Button>
          </CardContent>
        </Card>

        {/* Existing Categories */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">
              Tag Categories ({categories.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto"></div>
              </div>
            ) : categories.length === 0 ? (
              <div className="text-center py-12">
                <FolderOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-2">No categories yet</p>
                <p className="text-sm text-gray-500">Create a category above to start organizing your tags</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {categories.map(category => (
                  <Card key={category.id} className="bg-[#1a2128] border-[#2d3748]">
                    <CardHeader className="pb-3 border-b border-[#2d3748]">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          <div>
                            <h4 className="text-white font-semibold">{category.category_name}</h4>
                            {category.description && (
                              <p className="text-xs text-gray-400 mt-1">{category.description}</p>
                            )}
                          </div>
                        </div>
                        {!category.is_system && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm(`Delete category "${category.category_name}"?`)) {
                                deleteCategoryMutation.mutate(category.id);
                              }
                            }}
                            className="text-red-400 hover:text-red-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                      {/* Existing Tags */}
                      {category.tags.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {category.tags.map(tag => (
                            <Badge
                              key={tag}
                              className="flex items-center gap-2"
                              style={{
                                backgroundColor: `${category.color}20`,
                                color: category.color,
                                borderColor: `${category.color}40`,
                                border: '1px solid'
                              }}
                            >
                              {tag}
                              <span className="text-xs opacity-60">({getTagUsageCount(tag)})</span>
                              {!category.is_system && (
                                <X
                                  className="w-3 h-3 ml-1 cursor-pointer hover:text-red-400"
                                  onClick={() => handleRemoveTagFromCategory(category, tag)}
                                />
                              )}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No tags in this category yet</p>
                      )}

                      {/* Add Tag Input */}
                      {selectedCategory === category.id ? (
                        <div className="flex gap-2">
                          <Input
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddTagToCategory(category);
                              }
                            }}
                            placeholder="Enter tag name..."
                            className="bg-[#0a0e14] border-[#2d3748] text-white text-sm"
                            autoFocus
                          />
                          <Button
                            size="sm"
                            onClick={() => handleAddTagToCategory(category)}
                            className="bg-emerald-600 hover:bg-emerald-700"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedCategory(null);
                              setTagInput('');
                            }}
                            className="text-gray-400"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedCategory(category.id);
                            setTagInput('');
                          }}
                          className="w-full border-[#2d3748] text-gray-400 hover:border-emerald-500/30 hover:text-emerald-400"
                        >
                          <Hash className="w-4 h-4 mr-2" />
                          Add Tags to {category.category_name}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Uncategorized Tags */}
        {getUnusedTags().length > 0 && (
          <Card className="bg-[#151b23] border-amber-500/30">
            <CardHeader className="border-b border-amber-500/20">
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-500" />
                Uncategorized Tags ({getUnusedTags().length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-2 mb-4">
                {getUnusedTags().map(tag => {
                  const count = getTagUsageCount(tag);
                  return (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="border-amber-500/30 text-amber-400"
                    >
                      {tag}
                      <span className="text-xs opacity-60 ml-1">({count})</span>
                    </Badge>
                  );
                })}
              </div>
              <p className="text-sm text-gray-400">
                <Sparkles className="w-4 h-4 inline mr-1 text-amber-500" />
                These tags are in use but not assigned to any category. Consider adding them to a category for better organization.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Tag Usage Analytics */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              Tag Usage Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {Object.entries(getTotalTagUsage())
                .sort(([, a], [, b]) => b - a)
                .slice(0, 10)
                .map(([tag, count]) => (
                  <div key={tag} className="flex items-center justify-between">
                    <Badge variant="outline" className="border-[#2d3748] text-gray-300">
                      {tag}
                    </Badge>
                    <div className="flex items-center gap-3 flex-1 ml-4">
                      <div className="flex-1 bg-[#1a2128] rounded-full h-2">
                        <div
                          className="bg-emerald-500 h-2 rounded-full transition-all"
                          style={{ width: `${(count / documents.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-400 w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}