import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Package,
  Loader2,
  Link as LinkIcon,
  Settings,
  Check,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function CustomEntityManager({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(null);

  const { data: customTypes = [] } = useQuery({
    queryKey: ['custom-entity-types'],
    queryFn: () => dataClient.entities.CustomEntityType.list('-created_date'),
    enabled: isOpen
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.CustomEntityType.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-entity-types'] });
      toast.success('Custom type deleted');
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-purple-500" />
            Custom Entity Types
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <Button
            onClick={() => setCreateDialog(true)}
            className="bg-emerald-500 hover:bg-emerald-600 w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Entity Type
          </Button>

          {customTypes.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Package className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p>No custom entity types yet</p>
              <p className="text-sm text-gray-500 mt-2">
                Create flexible entity types to extend beyond built-in NDIS entities
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {customTypes.map(type => (
                <Card key={type.id} className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-white flex items-center gap-2">
                          <span 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: type.color }}
                          />
                          {type.type_name}
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">{type.description}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditDialog(type)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (confirm(`Delete "${type.type_name}"?`)) {
                              deleteMutation.mutate(type.id);
                            }
                          }}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                        {type.fields?.length || 0} fields
                      </Badge>
                      <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                        {type.usage_count || 0} instances
                      </Badge>
                      {!type.is_active && (
                        <Badge className="bg-red-500/20 text-red-400 text-xs">
                          Inactive
                        </Badge>
                      )}
                    </div>

                    {type.link_to_ndis_entities?.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <LinkIcon className="w-3 h-3" />
                        <span>Links to: {type.link_to_ndis_entities.join(', ')}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {createDialog && (
          <CreateCustomTypeDialog
            isOpen={createDialog}
            onClose={() => setCreateDialog(false)}
          />
        )}

        {editDialog && (
          <EditCustomTypeDialog
            type={editDialog}
            isOpen={!!editDialog}
            onClose={() => setEditDialog(null)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateCustomTypeDialog({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    type_name: '',
    description: '',
    color: '#6366f1',
    icon: 'Package',
    fields: [{ field_name: '', field_type: 'text', is_required: false }],
    link_to_ndis_entities: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => dataClient.entities.CustomEntityType.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-entity-types'] });
      toast.success('Custom type created');
      onClose();
    }
  });

  const addField = () => {
    setFormData({
      ...formData,
      fields: [...formData.fields, { field_name: '', field_type: 'text', is_required: false }]
    });
  };

  const removeField = (idx) => {
    setFormData({
      ...formData,
      fields: formData.fields.filter((_, i) => i !== idx)
    });
  };

  const updateField = (idx, key, value) => {
    const updated = [...formData.fields];
    updated[idx][key] = value;
    setFormData({ ...formData, fields: updated });
  };

  const toggleNDISEntity = (entityType) => {
    const current = formData.link_to_ndis_entities || [];
    if (current.includes(entityType)) {
      setFormData({
        ...formData,
        link_to_ndis_entities: current.filter(t => t !== entityType)
      });
    } else {
      setFormData({
        ...formData,
        link_to_ndis_entities: [...current, entityType]
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Custom Entity Type</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-2">Type Name *</label>
            <Input
              value={formData.type_name}
              onChange={(e) => setFormData({ ...formData, type_name: e.target.value })}
              placeholder="e.g., Medical Provider, Equipment Supplier"
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">Description</label>
            <Input
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What this entity type represents"
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 block mb-2">Color</label>
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-full h-10 bg-[#1a2128] border-2 border-[#2d3748] rounded cursor-pointer"
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-2">Icon</label>
              <Input
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="Lucide icon name"
                className="bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>
          </div>

          {/* Fields */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-gray-400">Custom Fields *</label>
              <Button size="sm" onClick={addField} variant="outline" className="border-emerald-500/30 text-emerald-400">
                <Plus className="w-3 h-3 mr-1" />
                Add Field
              </Button>
            </div>
            <div className="space-y-2">
              {formData.fields.map((field, idx) => (
                <div key={idx} className="flex gap-2 items-start">
                  <Input
                    value={field.field_name}
                    onChange={(e) => updateField(idx, 'field_name', e.target.value)}
                    placeholder="Field name"
                    className="flex-1 bg-[#1a2128] border-[#2d3748] text-white"
                  />
                  <select
                    value={field.field_type}
                    onChange={(e) => updateField(idx, 'field_type', e.target.value)}
                    className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
                  >
                    <option value="text">Text</option>
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                    <option value="date">Date</option>
                    <option value="number">Number</option>
                    <option value="address">Address</option>
                    <option value="url">URL</option>
                  </select>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeField(idx)}
                    className="text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* NDIS Entity Links */}
          <div>
            <label className="text-sm text-gray-400 block mb-2">Can Link To:</label>
            <div className="flex flex-wrap gap-2">
              {['Participant', 'Contact', 'Property', 'ServiceProvider', 'Staff'].map(entityType => (
                <Badge
                  key={entityType}
                  onClick={() => toggleNDISEntity(entityType)}
                  className={`cursor-pointer ${
                    formData.link_to_ndis_entities?.includes(entityType)
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      : 'bg-[#1a2128] text-gray-400 border-[#2d3748]'
                  }`}
                >
                  {formData.link_to_ndis_entities?.includes(entityType) && (
                    <Check className="w-3 h-3 mr-1" />
                  )}
                  {entityType}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={!formData.type_name || formData.fields.length === 0 || createMutation.isPending}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
            >
              {createMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Create Type
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EditCustomTypeDialog({ type, isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(type);

  const updateMutation = useMutation({
    mutationFn: (data) => dataClient.entities.CustomEntityType.update(type.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-entity-types'] });
      toast.success('Custom type updated');
      onClose();
    }
  });

  const toggleActive = () => {
    setFormData({ ...formData, is_active: !formData.is_active });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Custom Type</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-2">Type Name</label>
            <Input
              value={formData.type_name}
              onChange={(e) => setFormData({ ...formData, type_name: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">Description</label>
            <Input
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={toggleActive}
              className="w-4 h-4"
            />
            <label className="text-sm text-gray-300">Active</label>
          </div>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              onClick={() => updateMutation.mutate(formData)}
              disabled={updateMutation.isPending}
              className="flex-1 bg-blue-500 hover:bg-blue-600"
            >
              {updateMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}