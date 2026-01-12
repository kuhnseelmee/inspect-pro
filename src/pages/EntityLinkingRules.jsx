import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import {
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Zap,
  Users,
  Building2,
  FileText,
  TrendingUp,
  ArrowUp,
  ArrowDown,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function EntityLinkingRules() {
  const queryClient = useQueryClient();
  const [ruleDialog, setRuleDialog] = useState(null);

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ['entity-linking-rules'],
    queryFn: () => dataClient.entities.EntityLinkingRule.list('-priority'),
    initialData: []
  });

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataClient.entities.Participant.list(),
    initialData: []
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: () => dataClient.entities.Staff.list(),
    initialData: []
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const { data: providers = [] } = useQuery({
    queryKey: ['providers'],
    queryFn: () => dataClient.entities.ServiceProvider.list(),
    initialData: []
  });

  const { data: contacts = [] } = useQuery({
    queryKey: ['contacts'],
    queryFn: () => dataClient.entities.ParticipantContact.list(),
    initialData: []
  });

  const deleteMutation = useMutation({
    mutationFn: (ruleId) => dataClient.entities.EntityLinkingRule.delete(ruleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entity-linking-rules'] });
      toast.success('Rule deleted');
    }
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ ruleId, isActive }) => 
      dataClient.entities.EntityLinkingRule.update(ruleId, { is_active: isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entity-linking-rules'] });
      toast.success('Rule updated');
    }
  });

  const stats = {
    total: rules.length,
    active: rules.filter(r => r.is_active).length,
    inactive: rules.filter(r => !r.is_active).length,
    totalMatches: rules.reduce((sum, r) => sum + (r.matches_count || 0), 0)
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Entity Linking Rules</h1>
            <p className="text-gray-400">Create custom rules for automated entity linking</p>
          </div>
          <Button
            onClick={() => setRuleDialog({})}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Rule
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Total Rules</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Active</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.active}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="w-4 h-4 text-gray-500" />
                <span className="text-xs text-gray-400">Inactive</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.inactive}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Total Matches</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalMatches}</p>
            </CardContent>
          </Card>
        </div>

        {/* Rules List */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Rules</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
              </div>
            ) : rules.length === 0 ? (
              <div className="p-8 text-center">
                <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">No rules defined yet</p>
                <Button
                  onClick={() => setRuleDialog({})}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Rule
                </Button>
              </div>
            ) : (
              <div>
                {rules.map((rule) => (
                  <div key={rule.id} className="border-b border-[#2d3748] last:border-0 p-4 hover:bg-[#1a2128]">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-white">{rule.rule_name}</h3>
                          <Badge className={rule.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'}>
                            {rule.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                          <Badge className="bg-purple-500/20 text-purple-400">
                            Priority {rule.priority}
                          </Badge>
                        </div>

                        {rule.description && (
                          <p className="text-sm text-gray-400 mb-3">{rule.description}</p>
                        )}

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-3">
                          <div>
                            <span className="text-gray-500">Entity Type:</span>
                            <p className="text-white font-medium">{rule.entity_type}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Match Type:</span>
                            <p className="text-white font-medium">{rule.match_type}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Match Value:</span>
                            <p className="text-white font-mono text-xs">{rule.match_value}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Links To:</span>
                            <p className="text-white font-medium">
                              {rule.target_entity_type}: {rule.target_entity_name || rule.target_entity_id}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Matches: {rule.matches_count || 0}</span>
                          {rule.last_matched_at && (
                            <span>Last matched: {format(new Date(rule.last_matched_at), 'MMM d, yyyy')}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Switch
                          checked={rule.is_active}
                          onCheckedChange={(checked) => 
                            toggleActiveMutation.mutate({ ruleId: rule.id, isActive: checked })
                          }
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setRuleDialog(rule)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (confirm('Delete this rule?')) {
                              deleteMutation.mutate(rule.id);
                            }
                          }}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {ruleDialog && (
          <RuleDialog
            rule={ruleDialog}
            participants={participants}
            staff={staff}
            properties={properties}
            providers={providers}
            contacts={contacts}
            onClose={() => setRuleDialog(null)}
            onSaved={() => {
              queryClient.invalidateQueries({ queryKey: ['entity-linking-rules'] });
              setRuleDialog(null);
              toast.success(ruleDialog.id ? 'Rule updated' : 'Rule created');
            }}
          />
        )}
      </div>
    </div>
  );
}

function RuleDialog({ rule, participants, staff, properties, providers, contacts, onClose, onSaved }) {
  const [formData, setFormData] = useState(rule.id ? rule : {
    rule_name: '',
    description: '',
    is_active: true,
    priority: 0,
    entity_type: 'person',
    match_type: 'exact',
    match_value: '',
    case_sensitive: false,
    document_types: [],
    target_entity_type: 'Participant',
    target_entity_id: '',
    target_entity_name: ''
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (rule.id) {
        return await dataClient.entities.EntityLinkingRule.update(rule.id, formData);
      }
      return await dataClient.entities.EntityLinkingRule.create(formData);
    },
    onSuccess: onSaved
  });

  const getEntityOptions = () => {
    if (formData.target_entity_type === 'Participant') {
      return participants.map(p => ({
        value: p.id,
        label: `${p.first_name} ${p.last_name}${p.ndis_number ? ` (${p.ndis_number})` : ''}`,
        name: `${p.first_name} ${p.last_name}`
      }));
    }
    if (formData.target_entity_type === 'Staff') {
      return staff.map(s => ({
        value: s.id,
        label: s.staff_name || s.email,
        name: s.staff_name
      }));
    }
    if (formData.target_entity_type === 'Property') {
      return properties.map(p => ({
        value: p.id,
        label: p.name || p.address || `Property ${p.id}`,
        name: p.name || p.address
      }));
    }
    if (formData.target_entity_type === 'ServiceProvider') {
      return providers.map(p => ({
        value: p.id,
        label: `${p.provider_name}${p.abn ? ` (ABN: ${p.abn})` : ''}`,
        name: p.provider_name
      }));
    }
    if (formData.target_entity_type === 'ParticipantContact') {
      return contacts.map(c => ({
        value: c.id,
        label: `${c.name}${c.relationship ? ` (${c.relationship})` : ''}`,
        name: c.name
      }));
    }
    return [];
  };

  const handleEntitySelection = (entityId) => {
    const options = getEntityOptions();
    const selected = options.find(o => o.value === entityId);
    setFormData({
      ...formData,
      target_entity_id: entityId,
      target_entity_name: selected?.name || ''
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{rule.id ? 'Edit Rule' : 'Create New Rule'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-2">Rule Name *</label>
            <Input
              value={formData.rule_name}
              onChange={(e) => setFormData({ ...formData, rule_name: e.target.value })}
              placeholder="e.g., Auto-link John Doe"
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">Description</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What does this rule do?"
              className="bg-[#1a2128] border-[#2d3748] text-white"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <MobileSelect
              label="Entity Type *"
              value={formData.entity_type}
              onChange={(value) => setFormData({ ...formData, entity_type: value })}
              options={[
                { value: 'person', label: 'Person' },
                { value: 'ndis_number', label: 'NDIS Number' },
                { value: 'organization', label: 'Organization' },
                { value: 'phone', label: 'Phone' },
                { value: 'email', label: 'Email' },
                { value: 'address', label: 'Address' },
                { value: 'date', label: 'Date' }
              ]}
            />

            <MobileSelect
              label="Match Type *"
              value={formData.match_type}
              onChange={(value) => setFormData({ ...formData, match_type: value })}
              options={[
                { value: 'exact', label: 'Exact Match' },
                { value: 'contains', label: 'Contains' },
                { value: 'starts_with', label: 'Starts With' },
                { value: 'ends_with', label: 'Ends With' },
                { value: 'pattern', label: 'Regex Pattern' }
              ]}
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">Match Value *</label>
            <Input
              value={formData.match_value}
              onChange={(e) => setFormData({ ...formData, match_value: e.target.value })}
              placeholder={formData.match_type === 'pattern' ? 'e.g., ^\\d{9}$' : 'e.g., John Doe'}
              className="bg-[#1a2128] border-[#2d3748] text-white font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 block mb-2">Priority</label>
              <Input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                className="bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>

            <div className="flex items-center gap-3 pt-6">
              <Switch
                checked={formData.case_sensitive}
                onCheckedChange={(checked) => setFormData({ ...formData, case_sensitive: checked })}
              />
              <span className="text-sm text-gray-400">Case Sensitive</span>
            </div>
          </div>

          <div className="border-t border-[#2d3748] pt-4">
            <h4 className="text-sm font-semibold text-white mb-3">Link Target</h4>

            <div className="space-y-4">
              <MobileSelect
                label="Target Entity Type *"
                value={formData.target_entity_type}
                onChange={(value) => setFormData({ ...formData, target_entity_type: value, target_entity_id: '', target_entity_name: '' })}
                options={[
                  { value: 'Participant', label: 'Participant' },
                  { value: 'Staff', label: 'Staff' },
                  { value: 'Property', label: 'Property' },
                  { value: 'ServiceProvider', label: 'Service Provider' },
                  { value: 'ParticipantContact', label: 'Contact' }
                ]}
              />

              <MobileSelect
                label="Target Entity *"
                value={formData.target_entity_id}
                onChange={handleEntitySelection}
                options={getEntityOptions()}
                placeholder="Select entity to link to..."
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4">
            <Switch
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
            />
            <span className="text-sm text-gray-400">Rule Active</span>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-[#2d3748]">
            <Button variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={!formData.rule_name || !formData.match_value || !formData.target_entity_id || saveMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {saveMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mr-2" />
              )}
              {rule.id ? 'Update' : 'Create'} Rule
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}