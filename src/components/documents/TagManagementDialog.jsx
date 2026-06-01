import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Tag,
  Plus,
  X,
  Edit2,
  Trash2,
  Save,
  FolderOpen,
  Hash,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function TagManagementDialog({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#3b82f6');
  const [editingCategory, setEditingCategory] = useState(null);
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
      setEditingCategory(null);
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

  const colorOptions = [
    { value: '#3b82f6', label: 'Blue' },
    { value: '#10b981', label: 'Green' },
    { value: '#f59e0b', label: 'Amber' },
    { value: '#ef4444', label: 'Red' },
    { value: '#8b5cf6', label: 'Purple' },
    { value: '#ec4899', label: 'Pink' },
    { value: '#06b6d4', label: 'Cyan' },
  ];

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Tag Management">
      <div className="space-y-6">
        {/* Create New Category */}
        <Card className="bg-[#1a2128] border-[#2d3748]">
          <CardHeader>
            <CardTitle className="text-white text-sm flex items-center gap-2">
              <FolderOpen className="w-4 h-4" />
              Create New Category
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Category Name</label>
              <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g., Compliance, Property Type"
                className="bg-[#0a0e14] border-[#2d3748] text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Description (Optional)</label>
              <Input
                value={newCategoryDescription}
                onChange={(e) => setNewCategoryDescription(e.target.value)}
                placeholder="What this category represents"
                className="bg-[#0a0e14] border-[#2d3748] text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Color</label>
              <div className="flex gap-2 flex-wrap">
                {colorOptions.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setNewCategoryColor(value)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      newCategoryColor === value ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: value }}
                    title={label}
                  />
                ))}
              </div>
            </div>
            <Button
              onClick={handleCreateCategory}
              disabled={createCategoryMutation.isPending}
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Category
            </Button>
          </CardContent>
        </Card>

        {/* Existing Categories */}
        <div className="space-y-4">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <Tag className="w-4 h-4" />
            Tag Categories ({categories.length})
          </h3>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
            </div>
          ) : categories.length === 0 ? (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardContent className="p-6 text-center">
                <FolderOpen className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No categories yet. Create one above!</p>
              </CardContent>
            </Card>
          ) : (
            categories.map(category => (
              <Card key={category.id} className="bg-[#1a2128] border-[#2d3748]">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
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
                <CardContent className="space-y-3">
                  {/* Existing Tags */}
                  {category.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {category.tags.map(tag => (
                        <Badge
                          key={tag}
                          className="flex items-center gap-1"
                          style={{
                            backgroundColor: `${category.color}20`,
                            color: category.color,
                            borderColor: `${category.color}40`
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
                  )}

                  {/* Add Tag Input */}
                  {selectedCategory === category.id && (
                    <div className="flex gap-2">
                      <Input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleAddTagToCategory(category);
                          }
                        }}
                        placeholder="Enter tag name..."
                        className="bg-[#0a0e14] border-[#2d3748] text-white text-sm"
                      />
                      <Button
                        size="sm"
                        onClick={() => handleAddTagToCategory(category)}
                        className="bg-emerald-600 hover:bg-emerald-700"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {selectedCategory !== category.id && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedCategory(category.id);
                        setTagInput('');
                      }}
                      className="w-full border-[#2d3748] text-gray-400"
                    >
                      <Hash className="w-4 h-4 mr-2" />
                      Add Tags
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Uncategorized Tags */}
        {getUnusedTags().length > 0 && (
          <Card className="bg-[#1a2128] border-amber-500/30">
            <CardHeader>
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                Uncategorized Tags ({getUnusedTags().length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {getUnusedTags().map(tag => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="border-amber-500/30 text-amber-400"
                  >
                    {tag}
                    <span className="text-xs opacity-60 ml-1">({getTagUsageCount(tag)})</span>
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3">
                These tags are in use but not assigned to any category. Consider adding them to a category for better organization.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </MobileDialog>
  );
}