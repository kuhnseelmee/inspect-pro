import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function BindingDialog({ isOpen, onClose, binding, mode, knowledgeSources }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(binding || {
    agent_name: '',
    knowledge_source_id: '',
    binding_type: 'query_only',
    priority: 50,
    is_active: true,
    query_config: {
      max_results: 10,
      min_similarity: 0.5,
      include_metadata: true
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      // Find and cache source name
      const source = knowledgeSources.find(s => s.id === data.knowledge_source_id);
      const payload = {
        ...data,
        source_name: source?.source_name || '',
        activated_at: data.is_active ? new Date().toISOString() : data.activated_at
      };

      if (mode === 'create') {
        return dataClient.entities.AgentRAGBinding.create(payload);
      } else {
        return dataClient.entities.AgentRAGBinding.update(binding.id, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-rag-bindings'] });
      toast.success(`Binding ${mode === 'create' ? 'created' : 'updated'}`);
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const availableAgents = [
    { value: 'compliance_assistant', label: 'Compliance Assistant' },
    { value: 'participant_profiler', label: 'Participant Profiler' },
    { value: 'custom_agent', label: 'Custom Agent' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white" aria-describedby="binding-description">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Create Agent Binding' : 'Edit Agent Binding'}
          </DialogTitle>
        </DialogHeader>
        <p id="binding-description" className="sr-only">
          Link an agent to a knowledge source with priority and query configuration
        </p>

        <div className="space-y-4">
          <MobileSelect
            label="Agent"
            value={formData.agent_name}
            onChange={(value) => setFormData({ ...formData, agent_name: value })}
            options={availableAgents}
            placeholder="Select agent..."
          />

          <MobileSelect
            label="Knowledge Source"
            value={formData.knowledge_source_id}
            onChange={(value) => setFormData({ ...formData, knowledge_source_id: value })}
            options={knowledgeSources.map(s => ({
              value: s.id,
              label: `${s.source_name} (${s.document_ids?.length || 0} docs)`
            }))}
            placeholder="Select knowledge source..."
          />

          <MobileSelect
            label="Binding Type"
            value={formData.binding_type}
            onChange={(value) => setFormData({ ...formData, binding_type: value })}
            options={[
              { value: 'full_access', label: 'Full Access' },
              { value: 'read_only', label: 'Read Only' },
              { value: 'query_only', label: 'Query Only' }
            ]}
          />

          <div>
            <Label className="text-gray-300">Priority (0-100)</Label>
            <Input
              type="number"
              min="0"
              max="100"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div className="border-t border-[#2d3748] pt-4">
            <h4 className="text-sm font-semibold text-white mb-3">Query Configuration</h4>
            
            <div className="space-y-3">
              <div>
                <Label className="text-gray-300">Max Results</Label>
                <Input
                  type="number"
                  min="1"
                  max="50"
                  value={formData.query_config?.max_results || 10}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    query_config: { 
                      ...formData.query_config, 
                      max_results: parseInt(e.target.value) 
                    }
                  })}
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>

              <div>
                <Label className="text-gray-300">Min Similarity (0-1)</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="1"
                  value={formData.query_config?.min_similarity || 0.5}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    query_config: { 
                      ...formData.query_config, 
                      min_similarity: parseFloat(e.target.value) 
                    }
                  })}
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-gray-300">Include Metadata</Label>
                <Switch
                  checked={formData.query_config?.include_metadata !== false}
                  onCheckedChange={(checked) => setFormData({ 
                    ...formData, 
                    query_config: { 
                      ...formData.query_config, 
                      include_metadata: checked 
                    }
                  })}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#2d3748] pt-4">
            <Label className="text-gray-300">Active Binding</Label>
            <Switch
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-[#2d3748] text-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={() => saveMutation.mutate(formData)}
              disabled={saveMutation.isPending || !formData.agent_name || !formData.knowledge_source_id}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                mode === 'create' ? 'Create Binding' : 'Save Changes'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}