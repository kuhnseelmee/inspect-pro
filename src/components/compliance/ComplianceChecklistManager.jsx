import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function ComplianceChecklistManager({ isOpen, onClose }) {
  const [checklistName, setChecklistName] = useState('');
  const [checklistType, setChecklistType] = useState('regulatory');
  const [jurisdiction, setJurisdiction] = useState('QLD');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState([]);
  const queryClient = useQueryClient();

  const { data: checklists = [] } = useQuery({
    queryKey: ['compliance-checklists'],
    queryFn: () => dataClient.entities.ComplianceChecklist.list('-created_date'),
    initialData: [],
    enabled: isOpen
  });

  const createChecklistMutation = useMutation({
    mutationFn: (data) => dataClient.entities.ComplianceChecklist.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance-checklists'] });
      toast.success('Checklist created successfully');
      resetForm();
    },
    onError: (error) => {
      toast.error('Failed to create checklist: ' + error.message);
    }
  });

  const deleteChecklistMutation = useMutation({
    mutationFn: (id) => dataClient.entities.ComplianceChecklist.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance-checklists'] });
      toast.success('Checklist deleted');
    }
  });

  const resetForm = () => {
    setChecklistName('');
    setChecklistType('regulatory');
    setJurisdiction('QLD');
    setDescription('');
    setRequirements([]);
  };

  const addRequirement = () => {
    setRequirements([...requirements, {
      requirement_id: `REQ-${Date.now()}`,
      requirement_name: '',
      category: 'Legal',
      description: '',
      criticality: 'medium',
      check_criteria: '',
      pass_criteria: '',
      legal_reference: ''
    }]);
  };

  const updateRequirement = (index, field, value) => {
    const updated = [...requirements];
    updated[index][field] = value;
    setRequirements(updated);
  };

  const removeRequirement = (index) => {
    setRequirements(requirements.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!checklistName || requirements.length === 0) {
      toast.error('Please provide checklist name and at least one requirement');
      return;
    }

    createChecklistMutation.mutate({
      checklist_name: checklistName,
      checklist_type: checklistType,
      jurisdiction,
      description,
      compliance_requirements: requirements,
      version: '1.0',
      effective_from: new Date().toISOString().split('T')[0]
    });
  };

  const loadTemplate = (template) => {
    if (template === 'rtra_2008') {
      setChecklistName('RTRA 2008 Compliance');
      setChecklistType('regulatory');
      setJurisdiction('QLD');
      setDescription('Queensland Residential Tenancies and Rooming Accommodation Act 2008');
      setRequirements([
        {
          requirement_id: 'RTRA-001',
          requirement_name: 'Entry Notice Compliance',
          category: 'Legal',
          description: 'Entry notices must comply with RTRA 2008',
          criticality: 'critical',
          check_criteria: 'Check for valid grounds, minimum notice period',
          pass_criteria: 'Entry notice follows Form 9/R9 with 7+ days notice',
          legal_reference: 'RTRA 2008 s192-199'
        },
        {
          requirement_id: 'RTRA-002',
          requirement_name: 'Bond Lodgement',
          category: 'Financial',
          description: 'Security bond must be lodged with RTA',
          criticality: 'critical',
          check_criteria: 'Verify bond lodgement number',
          pass_criteria: 'Valid RTA bond number present',
          legal_reference: 'RTRA 2008 s117-130'
        }
      ]);
    }
  };

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Compliance Checklist Manager">
      <div className="space-y-6">
        <div>
          <Label className="text-gray-300 mb-2 block">Quick Start Templates</Label>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadTemplate('rtra_2008')}
            className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
          >
            RTRA 2008 (QLD)
          </Button>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-gray-300">Checklist Name</Label>
            <Input
              value={checklistName}
              onChange={(e) => setChecklistName(e.target.value)}
              placeholder="e.g., RTRA 2008 Compliance"
              className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-gray-300">Type</Label>
              <select
                value={checklistType}
                onChange={(e) => setChecklistType(e.target.value)}
                className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white mt-1"
              >
                <option value="regulatory">Regulatory</option>
                <option value="contractual">Contractual</option>
                <option value="internal_policy">Internal Policy</option>
              </select>
            </div>
            <div>
              <Label className="text-gray-300">Jurisdiction</Label>
              <select
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white mt-1"
              >
                <option value="QLD">QLD</option>
                <option value="NSW">NSW</option>
                <option value="VIC">VIC</option>
                <option value="Federal">Federal</option>
              </select>
            </div>
          </div>

          <div>
            <Label className="text-gray-300">Description</Label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white mt-1"
              placeholder="Describe what this checklist covers..."
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-gray-300">Requirements</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={addRequirement}
                className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {requirements.map((req, idx) => (
                <Card key={idx} className="bg-[#0a0e14] border-[#2d3748]">
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between mb-2">
                      <Badge className="bg-blue-500/20 text-blue-500 text-xs">
                        Requirement {idx + 1}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeRequirement(idx)}
                        className="text-red-500 hover:bg-red-500/10 h-6 w-6 p-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <Input
                        value={req.requirement_name}
                        onChange={(e) => updateRequirement(idx, 'requirement_name', e.target.value)}
                        placeholder="Requirement name"
                        className="bg-[#1a2128] border-[#2d3748] text-white text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={req.category}
                          onChange={(e) => updateRequirement(idx, 'category', e.target.value)}
                          className="w-full px-2 py-1 bg-[#1a2128] border border-[#2d3748] rounded text-white text-xs"
                        >
                          <option value="Legal">Legal</option>
                          <option value="Financial">Financial</option>
                          <option value="Safety">Safety</option>
                          <option value="Operational">Operational</option>
                        </select>
                        <select
                          value={req.criticality}
                          onChange={(e) => updateRequirement(idx, 'criticality', e.target.value)}
                          className="w-full px-2 py-1 bg-[#1a2128] border border-[#2d3748] rounded text-white text-xs"
                        >
                          <option value="critical">Critical</option>
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                      </div>
                      <textarea
                        value={req.check_criteria}
                        onChange={(e) => updateRequirement(idx, 'check_criteria', e.target.value)}
                        rows={2}
                        placeholder="What to check for..."
                        className="w-full px-2 py-1 bg-[#1a2128] border border-[#2d3748] rounded text-white text-xs"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-[#2d3748] text-gray-400"
            >
              Close
            </Button>
            <Button
              onClick={handleSave}
              disabled={createChecklistMutation.isPending}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {createChecklistMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>

        {checklists.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-2">Existing Checklists</h3>
            <div className="space-y-2">
              {checklists.map(checklist => (
                <div
                  key={checklist.id}
                  className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748] flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{checklist.checklist_name}</p>
                    <Badge className="bg-blue-500/20 text-blue-500 text-xs mt-1">
                      {checklist.compliance_requirements?.length || 0} requirements
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteChecklistMutation.mutate(checklist.id)}
                    className="text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MobileDialog>
  );
}