import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Loader2, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function KnowledgeSourceDialog({ isOpen, onClose, source, mode }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(source || {
    source_name: '',
    description: '',
    source_type: 'document_collection',
    document_ids: [],
    access_level: 'authenticated',
    is_active: true,
    allowed_user_roles: [],
    allowed_user_emails: []
  });
  const [selectedDocs, setSelectedDocs] = useState(new Set(source?.document_ids || []));

  const { data: documents = [] } = useQuery({
    queryKey: ['all-documents'],
    queryFn: () => dataClient.entities.Document.list('-uploaded_at'),
    initialData: []
  });

  const docsWithEmbeddings = documents.filter(d => d.embeddings?.chunks?.length > 0);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        ...data,
        document_ids: Array.from(selectedDocs)
      };

      if (mode === 'create') {
        return dataClient.entities.KnowledgeSource.create(payload);
      } else {
        return dataClient.entities.KnowledgeSource.update(source.id, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-sources'] });
      toast.success(`Knowledge source ${mode === 'create' ? 'created' : 'updated'}`);
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const toggleDoc = (docId) => {
    const newSet = new Set(selectedDocs);
    if (newSet.has(docId)) {
      newSet.delete(docId);
    } else {
      newSet.add(docId);
    }
    setSelectedDocs(newSet);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-3xl max-h-[90vh] overflow-y-auto" aria-describedby="knowledge-source-description">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Create Knowledge Source' : 'Edit Knowledge Source'}
          </DialogTitle>
        </DialogHeader>
        <p id="knowledge-source-description" className="sr-only">
          Configure a knowledge source with documents and access control for agent RAG queries
        </p>

        <div className="space-y-4">
          <div>
            <Label className="text-gray-300">Source Name</Label>
            <Input
              value={formData.source_name}
              onChange={(e) => setFormData({ ...formData, source_name: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
              placeholder="e.g., NDIS Policy Documents"
            />
          </div>

          <div>
            <Label className="text-gray-300">Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
              placeholder="What this knowledge source contains..."
            />
          </div>

          <MobileSelect
            label="Source Type"
            value={formData.source_type}
            onChange={(value) => setFormData({ ...formData, source_type: value })}
            options={[
              { value: 'document_collection', label: 'Document Collection' },
              { value: 'entity_data', label: 'Entity Data' },
              { value: 'custom', label: 'Custom' }
            ]}
          />

          <MobileSelect
            label="Access Level"
            value={formData.access_level}
            onChange={(value) => setFormData({ ...formData, access_level: value })}
            options={[
              { value: 'public', label: 'Public' },
              { value: 'authenticated', label: 'Authenticated Users' },
              { value: 'admin_only', label: 'Admin Only' },
              { value: 'custom', label: 'Custom' }
            ]}
          />

          <div className="flex items-center justify-between">
            <Label className="text-gray-300">Active</Label>
            <Switch
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
            />
          </div>

          <div>
            <Label className="text-gray-300 mb-2 block">
              Documents ({selectedDocs.size} selected)
            </Label>
            <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
              {docsWithEmbeddings.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No documents with embeddings available
                </p>
              ) : (
                docsWithEmbeddings.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => toggleDoc(doc.id)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedDocs.has(doc.id)
                        ? 'bg-emerald-500/20 border border-emerald-500/30'
                        : 'bg-[#0a0e14] border border-[#2d3748] hover:border-emerald-500/30'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm text-white font-medium">{doc.title}</p>
                        <p className="text-xs text-gray-500">{doc.document_type}</p>
                      </div>
                      {selectedDocs.has(doc.id) && (
                        <Badge className="bg-emerald-500 text-white">Selected</Badge>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-[#2d3748] text-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={() => saveMutation.mutate(formData)}
              disabled={saveMutation.isPending || !formData.source_name}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                mode === 'create' ? 'Create Source' : 'Save Changes'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}