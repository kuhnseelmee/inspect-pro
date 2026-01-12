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
  Zap, 
  Loader2,
  Check,
  X,
  Sparkles,
  TrendingUp,
  AlertCircle,
  Plus,
  Trash2,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';

export default function AutoLinkSettings({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [createNew, setCreateNew] = useState(false);

  const { data: configs = [] } = useQuery({
    queryKey: ['auto-link-configs'],
    queryFn: () => dataClient.entities.AutoLinkConfig.list('-created_date'),
    enabled: isOpen
  });

  const activeConfig = configs.find(c => c.is_active);

  const toggleActiveMutation = useMutation({
    mutationFn: async (configId) => {
      // Deactivate all others first
      await Promise.all(
        configs.map(c => 
          dataClient.entities.AutoLinkConfig.update(c.id, { is_active: false })
        )
      );
      // Activate selected
      await dataClient.entities.AutoLinkConfig.update(configId, { is_active: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auto-link-configs'] });
      toast.success('Configuration activated');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.AutoLinkConfig.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auto-link-configs'] });
      toast.success('Configuration deleted');
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-500" />
            Auto-Linking Configuration
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">
              Configure AI models and rules for automatic entity linking
            </p>
            <Button
              size="sm"
              onClick={() => setCreateNew(true)}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Config
            </Button>
          </div>

          {/* Active Config Summary */}
          {activeConfig && (
            <Card className="bg-emerald-500/10 border-emerald-500/30">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-emerald-500" />
                    <span className="font-semibold text-white">Active Configuration</span>
                  </div>
                  <Badge className="bg-emerald-500/20 text-emerald-400">
                    {activeConfig.config_name}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <p className="text-gray-400 text-xs">Global Threshold</p>
                    <p className="text-white font-semibold">
                      {Math.round(activeConfig.confidence_threshold * 100)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">AI Enhancement</p>
                    <p className="text-white font-semibold">
                      {activeConfig.ai_model_settings?.use_ai_enhancement ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Auto-Links</p>
                    <p className="text-white font-semibold">
                      {activeConfig.stats?.total_auto_links || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Success Rate</p>
                    <p className="text-white font-semibold">
                      {activeConfig.stats?.total_auto_links > 0 
                        ? Math.round((activeConfig.stats.successful_auto_links / activeConfig.stats.total_auto_links) * 100)
                        : 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* All Configurations */}
          <div className="space-y-3">
            {configs.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Settings className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p>No configurations yet</p>
                <p className="text-sm text-gray-500 mt-2">Create a configuration to enable auto-linking</p>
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
    <Card className={`bg-[#1a2128] ${isActive ? 'border-emerald-500/30' : 'border-[#2d3748]'}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-white">{config.config_name}</h3>
              {isActive && (
                <Badge className="bg-emerald-500/20 text-emerald-400">
                  <Check className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                Threshold: {Math.round(config.confidence_threshold * 100)}%
              </Badge>
              {config.ai_model_settings?.use_ai_enhancement && (
                <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                  <Sparkles className="w-3 h-3 mr-1" />
                  AI Enhanced
                </Badge>
              )}
              {config.auto_create_contacts && (
                <Badge className="bg-blue-500/20 text-blue-400 text-xs">
                  Auto-Create Contacts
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
                className="border-emerald-500/30 text-emerald-400"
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

        {expanded && (
          <div className="space-y-3 pt-3 border-t border-[#2d3748]">
            {/* Entity Type Thresholds */}
            {config.entity_type_thresholds && (
              <div>
                <p className="text-xs font-semibold text-gray-400 mb-2">Entity Type Thresholds:</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {Object.entries(config.entity_type_thresholds).map(([type, threshold]) => (
                    <div key={type} className="p-2 bg-[#0a0e14] rounded text-xs">
                      <span className="text-gray-400">{type}:</span>{' '}
                      <span className="text-white font-semibold">{Math.round(threshold * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stats */}
            {config.stats && (
              <div>
                <p className="text-xs font-semibold text-gray-400 mb-2">Performance:</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 bg-[#0a0e14] rounded">
                    <p className="text-gray-400">Total</p>
                    <p className="text-white font-semibold">{config.stats.total_auto_links || 0}</p>
                  </div>
                  <div className="p-2 bg-[#0a0e14] rounded">
                    <p className="text-gray-400">Successful</p>
                    <p className="text-emerald-400 font-semibold">{config.stats.successful_auto_links || 0}</p>
                  </div>
                  <div className="p-2 bg-[#0a0e14] rounded">
                    <p className="text-gray-400">Avg Confidence</p>
                    <p className="text-blue-400 font-semibold">
                      {Math.round((config.stats.avg_confidence || 0) * 100)}%
                    </p>
                  </div>
                </div>
              </div>
            )}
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
    auto_link_enabled: true,
    confidence_threshold: 0.9,
    entity_type_thresholds: {
      person: 0.9,
      organization: 0.85,
      ndis_number: 0.95,
      phone: 0.8,
      email: 0.85,
      address: 0.8
    },
    ai_model_settings: {
      use_ai_enhancement: true,
      max_candidates_to_analyze: 5,
      ai_boost_threshold: 0.7
    },
    auto_create_contacts: false,
    notify_on_auto_link: true
  });

  const createMutation = useMutation({
    mutationFn: (data) => dataClient.entities.AutoLinkConfig.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auto-link-configs'] });
      toast.success('Configuration created');
      onClose();
    }
  });

  const updateThreshold = (type, value) => {
    setFormData({
      ...formData,
      entity_type_thresholds: {
        ...formData.entity_type_thresholds,
        [type]: parseFloat(value)
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Auto-Link Configuration</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <label className="text-sm text-gray-400 block mb-2">Configuration Name *</label>
            <Input
              value={formData.config_name}
              onChange={(e) => setFormData({ ...formData, config_name: e.target.value })}
              placeholder="e.g., High Precision Mode, Balanced Mode"
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          {/* Global Settings */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-sm text-white">Global Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-2">
                  Default Confidence Threshold: {Math.round(formData.confidence_threshold * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={formData.confidence_threshold}
                  onChange={(e) => setFormData({ ...formData, confidence_threshold: parseFloat(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.auto_link_enabled}
                  onChange={(e) => setFormData({ ...formData, auto_link_enabled: e.target.checked })}
                  className="w-4 h-4"
                />
                <label className="text-sm text-gray-300">Enable automatic linking</label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.auto_create_contacts}
                  onChange={(e) => setFormData({ ...formData, auto_create_contacts: e.target.checked })}
                  className="w-4 h-4"
                />
                <label className="text-sm text-gray-300">Auto-create Contact entities for unmatched people</label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.notify_on_auto_link}
                  onChange={(e) => setFormData({ ...formData, notify_on_auto_link: e.target.checked })}
                  className="w-4 h-4"
                />
                <label className="text-sm text-gray-300">Send notifications on auto-link</label>
              </div>
            </CardContent>
          </Card>

          {/* Entity Type Thresholds */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-500" />
                Entity Type Thresholds
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(formData.entity_type_thresholds).map(([type, threshold]) => (
                <div key={type}>
                  <label className="text-xs text-gray-400 block mb-1">
                    {type}: {Math.round(threshold * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={threshold}
                    onChange={(e) => updateThreshold(type, e.target.value)}
                    className="w-full"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* AI Model Settings */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                AI Model Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.ai_model_settings.use_ai_enhancement}
                  onChange={(e) => setFormData({
                    ...formData,
                    ai_model_settings: {
                      ...formData.ai_model_settings,
                      use_ai_enhancement: e.target.checked
                    }
                  })}
                  className="w-4 h-4"
                />
                <label className="text-sm text-gray-300">Use AI to enhance fuzzy matching</label>
              </div>

              {formData.ai_model_settings.use_ai_enhancement && (
                <>
                  <div>
                    <label className="text-sm text-gray-400 block mb-2">
                      Max candidates to analyze with AI
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.ai_model_settings.max_candidates_to_analyze}
                      onChange={(e) => setFormData({
                        ...formData,
                        ai_model_settings: {
                          ...formData.ai_model_settings,
                          max_candidates_to_analyze: parseInt(e.target.value)
                        }
                      })}
                      className="bg-[#1a2128] border-[#2d3748] text-white"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-400 block mb-2">
                      AI boost threshold: {Math.round(formData.ai_model_settings.ai_boost_threshold * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={formData.ai_model_settings.ai_boost_threshold}
                      onChange={(e) => setFormData({
                        ...formData,
                        ai_model_settings: {
                          ...formData.ai_model_settings,
                          ai_boost_threshold: parseFloat(e.target.value)
                        }
                      })}
                      className="w-full"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Only use AI when fuzzy match score is above this threshold
                    </p>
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
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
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