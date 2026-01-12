import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Settings, 
  Sparkles, 
  Loader2,
  Check,
  Plus,
  Trash2,
  BarChart3,
  Zap,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAISettings({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [createNew, setCreateNew] = useState(false);

  const { data: configs = [] } = useQuery({
    queryKey: ['document-ai-configs'],
    queryFn: () => dataClient.entities.DocumentAIConfig.list('-created_date'),
    enabled: isOpen
  });

  const activeConfig = configs.find(c => c.is_active);

  const toggleActiveMutation = useMutation({
    mutationFn: async (configId) => {
      await Promise.all(
        configs.map(c => 
          dataClient.entities.DocumentAIConfig.update(c.id, { is_active: false })
        )
      );
      await dataClient.entities.DocumentAIConfig.update(configId, { is_active: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-ai-configs'] });
      toast.success('Configuration activated');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.DocumentAIConfig.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-ai-configs'] });
      toast.success('Configuration deleted');
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            Document AI Configuration
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">
              Configure automatic document analysis, classification, and tag generation
            </p>
            <Button
              size="sm"
              onClick={() => setCreateNew(true)}
              className="bg-purple-500 hover:bg-purple-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Config
            </Button>
          </div>

          {activeConfig && (
            <Card className="bg-purple-500/10 border-purple-500/30">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-purple-500" />
                    <span className="font-semibold text-white">Active Configuration</span>
                  </div>
                  <Badge className="bg-purple-500/20 text-purple-400">
                    {activeConfig.config_name}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <p className="text-gray-400 text-xs">Auto-Analyze</p>
                    <p className="text-white font-semibold">
                      {activeConfig.auto_analyze_on_upload ? 'On' : 'Off'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Auto-Apply Class.</p>
                    <p className="text-white font-semibold">
                      {activeConfig.auto_apply_classification 
                        ? `≥${Math.round(activeConfig.classification_threshold * 100)}%` 
                        : 'Manual'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Auto-Apply Tags</p>
                    <p className="text-white font-semibold">
                      {activeConfig.auto_apply_tags 
                        ? `≥${Math.round(activeConfig.tags_threshold * 100)}%` 
                        : 'Manual'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Total Analyzed</p>
                    <p className="text-white font-semibold">
                      {activeConfig.stats?.total_analyzed || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
            {configs.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Settings className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p>No configurations yet</p>
              </div>
            ) : (
              configs.map(config => (
                <ConfigCard
                  key={config.id}
                  config={config}
                  isActive={config.is_active}
                  onActivate={() => toggleActiveMutation.mutate(config.id)}
                  onDelete={() => deleteMutation.mutate(config.id)}
                />
              ))
            )}
          </div>
        </div>

        {createNew && (
          <CreateConfigDialog
            isOpen={createNew}
            onClose={() => setCreateNew(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ConfigCard({ config, isActive, onActivate, onDelete }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className={`bg-[#1a2128] ${isActive ? 'border-purple-500/30' : 'border-[#2d3748]'}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-white">{config.config_name}</h3>
              {isActive && (
                <Badge className="bg-purple-500/20 text-purple-400">
                  <Check className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {config.auto_apply_classification && (
                <Badge className="bg-blue-500/20 text-blue-400 text-xs">
                  Auto-Classify ≥{Math.round(config.classification_threshold * 100)}%
                </Badge>
              )}
              {config.auto_apply_tags && (
                <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">
                  Auto-Tag ≥{Math.round(config.tags_threshold * 100)}%
                </Badge>
              )}
              {config.batch_processing_enabled && (
                <Badge className="bg-amber-500/20 text-amber-400 text-xs">
                  Batch: {config.max_batch_size} max
                </Badge>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {!isActive && (
              <Button
                size="sm"
                variant="outline"
                onClick={onActivate}
                className="border-purple-500/30 text-purple-400"
              >
                <Zap className="w-4 h-4 mr-1" />
                Activate
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setExpanded(!expanded)}
              className="text-gray-400"
            >
              {expanded ? 'Hide' : 'Details'}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                if (confirm(`Delete "${config.config_name}"?`)) {
                  onDelete();
                }
              }}
              className="text-red-400"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {expanded && config.stats && (
          <div className="pt-3 border-t border-[#2d3748]">
            <p className="text-xs font-semibold text-gray-400 mb-2">Performance:</p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 bg-[#0a0e14] rounded">
                <p className="text-gray-400">Analyzed</p>
                <p className="text-white font-semibold">{config.stats.total_analyzed || 0}</p>
              </div>
              <div className="p-2 bg-[#0a0e14] rounded">
                <p className="text-gray-400">Auto-Class</p>
                <p className="text-blue-400 font-semibold">{config.stats.auto_applied_classifications || 0}</p>
              </div>
              <div className="p-2 bg-[#0a0e14] rounded">
                <p className="text-gray-400">Auto-Tags</p>
                <p className="text-emerald-400 font-semibold">{config.stats.auto_applied_tags || 0}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CreateConfigDialog({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    config_name: '',
    auto_analyze_on_upload: true,
    auto_apply_classification: false,
    classification_threshold: 0.85,
    auto_apply_tags: false,
    tags_threshold: 0.8,
    auto_extract_entities: true,
    batch_processing_enabled: true,
    max_batch_size: 50,
    notify_on_completion: true
  });

  const createMutation = useMutation({
    mutationFn: (data) => dataClient.entities.DocumentAIConfig.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-ai-configs'] });
      toast.success('Configuration created');
      onClose();
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create AI Configuration</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <label className="text-sm text-gray-400 block mb-2">Configuration Name</label>
            <Input
              value={formData.config_name}
              onChange={(e) => setFormData({ ...formData, config_name: e.target.value })}
              placeholder="e.g., Auto-Apply High Confidence"
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-sm text-white">Analysis Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.auto_analyze_on_upload}
                  onChange={(e) => setFormData({ ...formData, auto_analyze_on_upload: e.target.checked })}
                  className="w-4 h-4"
                />
                <label className="text-sm text-gray-300">Analyze documents automatically on upload</label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.auto_extract_entities}
                  onChange={(e) => setFormData({ ...formData, auto_extract_entities: e.target.checked })}
                  className="w-4 h-4"
                />
                <label className="text-sm text-gray-300">Extract entities for linking</label>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                Auto-Apply Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    checked={formData.auto_apply_classification}
                    onChange={(e) => setFormData({ ...formData, auto_apply_classification: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label className="text-sm text-gray-300">Auto-apply document classification</label>
                </div>
                {formData.auto_apply_classification && (
                  <div className="ml-6">
                    <label className="text-xs text-gray-400 block mb-1">
                      Threshold: {Math.round(formData.classification_threshold * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={formData.classification_threshold}
                      onChange={(e) => setFormData({ ...formData, classification_threshold: parseFloat(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    checked={formData.auto_apply_tags}
                    onChange={(e) => setFormData({ ...formData, auto_apply_tags: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label className="text-sm text-gray-300">Auto-apply suggested tags</label>
                </div>
                {formData.auto_apply_tags && (
                  <div className="ml-6">
                    <label className="text-xs text-gray-400 block mb-1">
                      Threshold: {Math.round(formData.tags_threshold * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={formData.tags_threshold}
                      onChange={(e) => setFormData({ ...formData, tags_threshold: parseFloat(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-500" />
                Batch Processing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.batch_processing_enabled}
                  onChange={(e) => setFormData({ ...formData, batch_processing_enabled: e.target.checked })}
                  className="w-4 h-4"
                />
                <label className="text-sm text-gray-300">Enable batch processing</label>
              </div>

              {formData.batch_processing_enabled && (
                <>
                  <div>
                    <label className="text-sm text-gray-400 block mb-2">
                      Max batch size
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="100"
                      value={formData.max_batch_size}
                      onChange={(e) => setFormData({ ...formData, max_batch_size: parseInt(e.target.value) })}
                      className="bg-[#1a2128] border-[#2d3748] text-white"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.notify_on_completion}
                      onChange={(e) => setFormData({ ...formData, notify_on_completion: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <label className="text-sm text-gray-300">Notify when batch completes</label>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={!formData.config_name || createMutation.isPending}
              className="flex-1 bg-purple-500 hover:bg-purple-600"
            >
              {createMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Create Configuration
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}