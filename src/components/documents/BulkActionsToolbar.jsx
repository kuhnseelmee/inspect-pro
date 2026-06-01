import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Tag, 
  Lock, 
  Trash2, 
  Sparkles, 
  X, 
  Check,
  AlertCircle,
  RefreshCw,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function BulkActionsToolbar({ 
  selectedDocs, 
  onClearSelection, 
  onBulkTag,
  onBulkAccessLevel,
  onBulkRAG,
  onBulkDelete,
  onReprocess,
  onMultiDocQnA
}) {
  const [showTagDialog, setShowTagDialog] = useState(false);
  const [showAccessDialog, setShowAccessDialog] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [tagsToAdd, setTagsToAdd] = useState([]);
  const [selectedAccessLevel, setSelectedAccessLevel] = useState('admin_only');

  const handleAddTag = () => {
    if (tagInput.trim() && !tagsToAdd.includes(tagInput.trim())) {
      setTagsToAdd([...tagsToAdd, tagInput.trim().toLowerCase().replace(/\s+/g, '_')]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    setTagsToAdd(tagsToAdd.filter(t => t !== tag));
  };

  const handleApplyTags = () => {
    if (tagsToAdd.length === 0) {
      toast.error('Please add at least one tag');
      return;
    }
    onBulkTag(selectedDocs, tagsToAdd);
    setShowTagDialog(false);
    setTagsToAdd([]);
  };

  const handleApplyAccessLevel = () => {
    onBulkAccessLevel(selectedDocs, selectedAccessLevel);
    setShowAccessDialog(false);
  };

  const handleBulkDelete = () => {
    if (confirm(`Delete ${selectedDocs.length} document${selectedDocs.length !== 1 ? 's' : ''}? This cannot be undone.`)) {
      onBulkDelete(selectedDocs);
    }
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-[#151b23] border-t-2 border-emerald-500 p-4 z-40 shadow-2xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-500 text-white px-3 py-1.5 text-sm">
              {selectedDocs.length} Selected
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() => setShowTagDialog(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Tag className="w-4 h-4 mr-1" />
              Add Tags
            </Button>
            <Button
              size="sm"
              onClick={() => setShowAccessDialog(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Lock className="w-4 h-4 mr-1" />
              Access Level
            </Button>
            <Button
              size="sm"
              onClick={() => onBulkRAG(selectedDocs)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Sparkles className="w-4 h-4 mr-1" />
              Process RAG
            </Button>
            {onReprocess && (
              <Button
                size="sm"
                onClick={onReprocess}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                Analyze
              </Button>
            )}
            {onMultiDocQnA && (
              <Button
                size="sm"
                onClick={onMultiDocQnA}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <MessageSquare className="w-4 h-4 mr-1" />
                Ask AI
              </Button>
            )}
            <Button
              size="sm"
              variant="destructive"
              onClick={handleBulkDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Bulk Tag Dialog */}
      <MobileDialog isOpen={showTagDialog} onClose={() => setShowTagDialog(false)} title="Add Tags to Documents">
        <div className="space-y-4">
          <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
              <p className="text-sm text-blue-400">
                Tags will be added to all {selectedDocs.length} selected document{selectedDocs.length !== 1 ? 's' : ''}. 
                Existing tags will be preserved.
              </p>
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-300 mb-2 block">Tags to Add</label>
            {tagsToAdd.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3 p-2 bg-[#1a2128] border border-[#2d3748] rounded-lg">
                {tagsToAdd.map(tag => (
                  <Badge key={tag} className="bg-purple-500/20 text-purple-400 border-purple-500/40">
                    {tag}
                    <X
                      className="w-3 h-3 ml-2 cursor-pointer hover:text-red-400"
                      onClick={() => handleRemoveTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                placeholder="Enter tag..."
                className="bg-[#1a2128] border-[#2d3748] text-white"
              />
              <Button
                onClick={handleAddTag}
                variant="outline"
                className="border-purple-500/30 text-purple-400"
              >
                Add
              </Button>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowTagDialog(false)}
              className="flex-1 border-[#2d3748] text-gray-400"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApplyTags}
              disabled={tagsToAdd.length === 0}
              className="flex-1 bg-purple-600 hover:bg-purple-700"
            >
              <Check className="w-4 h-4 mr-2" />
              Apply Tags
            </Button>
          </div>
        </div>
      </MobileDialog>

      {/* Bulk Access Level Dialog */}
      <MobileDialog isOpen={showAccessDialog} onClose={() => setShowAccessDialog(false)} title="Change Access Level">
        <div className="space-y-4">
          <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
              <p className="text-sm text-blue-400">
                Access level will be updated for all {selectedDocs.length} selected document{selectedDocs.length !== 1 ? 's' : ''}.
              </p>
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-300 mb-2 block">New Access Level</label>
            <select
              value={selectedAccessLevel}
              onChange={(e) => setSelectedAccessLevel(e.target.value)}
              className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
            >
              <option value="admin_only">Admin Only</option>
              <option value="staff_and_admin">Staff & Admin</option>
              <option value="public">Public</option>
            </select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowAccessDialog(false)}
              className="flex-1 border-[#2d3748] text-gray-400"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApplyAccessLevel}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              <Check className="w-4 h-4 mr-2" />
              Apply
            </Button>
          </div>
        </div>
      </MobileDialog>
    </>
  );
}