import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Search, Layers } from 'lucide-react';
import { toast } from 'sonner';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

export default function ContentBlockLibrary({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [blockFormOpen, setBlockFormOpen] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    block_type: 'paragraph',
    category: '',
    content: '',
    tags: [],
    is_active: true
  });

  const { data: contentBlocks = [], isLoading } = useQuery({
    queryKey: ['content-blocks'],
    queryFn: () => dataClient.entities.ContentBlock.list('-updated_date'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => dataClient.entities.ContentBlock.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-blocks'] });
      toast.success('Content block created');
      setBlockFormOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error('Failed to create: ' + error.message);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => dataClient.entities.ContentBlock.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-blocks'] });
      toast.success('Content block updated');
      setBlockFormOpen(false);
      setSelectedBlock(null);
      resetForm();
    },
    onError: (error) => {
      toast.error('Failed to update: ' + error.message);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.ContentBlock.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-blocks'] });
      toast.success('Content block deleted');
    },
    onError: (error) => {
      toast.error('Failed to delete: ' + error.message);
    }
  });

  const resetForm = () => {
    setFormData({
      name: '',
      block_type: 'paragraph',
      category: '',
      content: '',
      tags: [],
      is_active: true
    });
  };

  const handleEdit = (block) => {
    setSelectedBlock(block);
    setFormData({
      name: block.name,
      block_type: block.block_type,
      category: block.category || '',
      content: block.content,
      tags: block.tags || [],
      is_active: block.is_active
    });
    setBlockFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedBlock) {
      updateMutation.mutate({ id: selectedBlock.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const filteredBlocks = contentBlocks.filter(block =>
    block.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    block.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const blockTypeColors = {
    paragraph: 'bg-blue-500/20 text-blue-400',
    clause: 'bg-purple-500/20 text-purple-400',
    term: 'bg-emerald-500/20 text-emerald-400',
    disclaimer: 'bg-amber-500/20 text-amber-400',
    signature_block: 'bg-pink-500/20 text-pink-400',
    table: 'bg-cyan-500/20 text-cyan-400',
    list: 'bg-indigo-500/20 text-indigo-400'
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-white text-xl flex items-center gap-2">
                <Layers className="w-6 h-6 text-purple-500" />
                Content Block Library
              </DialogTitle>
              <Button
                onClick={() => {
                  setSelectedBlock(null);
                  resetForm();
                  setBlockFormOpen(true);
                }}
                size="sm"
                className="bg-purple-500 hover:bg-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Block
              </Button>
            </div>
          </DialogHeader>

          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search content blocks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>

            {/* Blocks Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="bg-[#1a2128] border-[#2d3748] animate-pulse">
                    <CardContent className="p-4 space-y-3">
                      <div className="h-4 bg-[#0a0e14] rounded w-3/4" />
                      <div className="h-3 bg-[#0a0e14] rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredBlocks.length === 0 ? (
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardContent className="p-12 text-center">
                  <Layers className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {searchTerm ? 'No blocks found' : 'No content blocks yet'}
                  </h3>
                  <p className="text-gray-400 mb-6">
                    {searchTerm
                      ? 'Try adjusting your search'
                      : 'Create reusable content blocks to use in your templates'
                    }
                  </p>
                  {!searchTerm && (
                    <Button
                      onClick={() => {
                        setSelectedBlock(null);
                        resetForm();
                        setBlockFormOpen(true);
                      }}
                      className="bg-purple-500 hover:bg-purple-600"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create First Block
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredBlocks.map((block) => (
                  <Card
                    key={block.id}
                    className="bg-[#1a2128] border-[#2d3748] hover:border-purple-500/30 transition-all"
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={blockTypeColors[block.block_type] || 'bg-gray-500/20 text-gray-400'}>
                              {block.block_type}
                            </Badge>
                            {block.category && (
                              <Badge variant="outline" className="border-[#2d3748] text-gray-400 text-xs">
                                {block.category}
                              </Badge>
                            )}
                            {!block.is_active && (
                              <Badge variant="outline" className="border-amber-500/30 text-amber-400 text-xs">
                                Inactive
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-semibold text-white mb-2">{block.name}</h3>
                          <div
                            className="text-sm text-gray-400 line-clamp-3 prose prose-sm max-w-none"
                            dangerouslySetInnerHTML={{ __html: block.content }}
                          />
                          {block.usage_count > 0 && (
                            <p className="text-xs text-gray-500 mt-2">
                              Used in {block.usage_count} template{block.usage_count !== 1 ? 's' : ''}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(block)}
                          className="flex-1 border-[#2d3748] text-gray-300 hover:bg-purple-500/10 hover:text-purple-400"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (confirm('Delete this content block?')) {
                              deleteMutation.mutate(block.id);
                            }
                          }}
                          className="border-[#2d3748] text-gray-300 hover:bg-red-500/10 hover:text-red-500"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Content Block Form Dialog */}
      <Dialog open={blockFormOpen} onOpenChange={setBlockFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
          <DialogHeader>
            <DialogTitle className="text-white">
              {selectedBlock ? 'Edit Content Block' : 'Create Content Block'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Block Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Privacy Policy Clause"
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  required
                />
              </div>
              <div>
                <Label className="text-gray-300">Block Type</Label>
                <select
                  value={formData.block_type}
                  onChange={(e) => setFormData({ ...formData, block_type: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white mt-1"
                >
                  <option value="paragraph">Paragraph</option>
                  <option value="clause">Clause</option>
                  <option value="term">Term</option>
                  <option value="disclaimer">Disclaimer</option>
                  <option value="signature_block">Signature Block</option>
                  <option value="table">Table</option>
                  <option value="list">List</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>

            <div>
              <Label className="text-gray-300">Category</Label>
              <Input
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g. Privacy, Liability, Terms"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">Content</Label>
              <ReactQuill
                value={formData.content}
                onChange={(value) => setFormData({ ...formData, content: value })}
                theme="snow"
                className="bg-white text-black rounded mt-1"
                modules={{
                  toolbar: [
                    ['bold', 'italic', 'underline', 'strike'],
                    ['blockquote', 'code-block'],
                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                    [{ 'header': [1, 2, 3, false] }],
                    ['link'],
                    ['clean']
                  ]
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="rounded"
              />
              <Label className="text-gray-300">Active (available for use in templates)</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setBlockFormOpen(false);
                  setSelectedBlock(null);
                  resetForm();
                }}
                className="border-[#2d3748] text-gray-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-purple-500 hover:bg-purple-600"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {selectedBlock ? 'Update Block' : 'Create Block'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}