import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, GripVertical, Settings2 } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { toast } from 'sonner';
import CustomFieldEditor from './CustomFieldEditor';

export default function TemplateFormDialog({ isOpen, onClose, template }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(template || {
    name: '',
    inspection_type: 'routine',
    description: '',
    areas: [],
    is_active: true,
    version: 1,
    version_notes: ''
  });
  const [editingCustomFields, setEditingCustomFields] = useState(null);

  // Reset form data when template changes or dialog opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setFormData(template || {
        name: '',
        inspection_type: 'routine',
        description: '',
        areas: [],
        is_active: true,
        version: 1,
        version_notes: ''
      });
    }
  }, [isOpen, template]);

  const createMutation = useMutation({
    mutationFn: (data) => dataClient.entities.InspectionTemplate.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      toast.success('Template created successfully');
      onClose();
    },
    onError: (error) => {
      console.error('Failed to create template:', error);
      toast.error('Failed to create template: ' + error.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => dataClient.entities.InspectionTemplate.update(template.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      toast.success('Template updated successfully');
      onClose();
    },
    onError: (error) => {
      console.error('Failed to update template:', error);
      toast.error('Failed to update template: ' + error.message);
    },
  });

  const saveAsNewVersionMutation = useMutation({
    mutationFn: (data) => dataClient.entities.InspectionTemplate.create({
      ...data,
      parent_template_id: template?.id || null,
      version: (template?.version || 0) + 1
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      toast.success('New version created successfully');
      onClose();
    },
    onError: (error) => {
      console.error('Failed to create new version:', error);
      toast.error('Failed to create new version: ' + error.message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log('Submitting template form:', formData);

    // Validate required fields
    if (!formData.name?.trim()) {
      toast.error('Template name is required');
      return;
    }

    if (!formData.inspection_type) {
      toast.error('Inspection type is required');
      return;
    }

    // Ensure required fields are present
    const submissionData = {
      ...formData,
      property_types: formData.property_types || [],
    };

    console.log('Final submission data:', submissionData);

    if (template) {
      updateMutation.mutate(submissionData);
    } else {
      createMutation.mutate(submissionData);
    }
  };

  const handleSaveAsNewVersion = () => {
    if (!formData.version_notes?.trim()) {
      toast.error('Please add version notes');
      return;
    }
    saveAsNewVersionMutation.mutate(formData);
  };

  const addArea = () => {
    setFormData({
      ...formData,
      areas: [...formData.areas, { name: '', items: [] }]
    });
  };

  const removeArea = (areaIndex) => {
    const newAreas = formData.areas.filter((_, idx) => idx !== areaIndex);
    setFormData({ ...formData, areas: newAreas });
  };

  const updateArea = (areaIndex, field, value) => {
    const newAreas = [...formData.areas];
    newAreas[areaIndex] = { ...newAreas[areaIndex], [field]: value };
    setFormData({ ...formData, areas: newAreas });
  };

  const addItem = (areaIndex) => {
    const newAreas = [...formData.areas];
    newAreas[areaIndex].items.push({
      name: '',
      mandatory_photo: false,
      mandatory_comment: false,
      rating_scale: 5,
      default_condition: null,
      custom_fields: []
    });
    setFormData({ ...formData, areas: newAreas });
  };

  const removeItem = (areaIndex, itemIndex) => {
    const newAreas = [...formData.areas];
    newAreas[areaIndex].items = newAreas[areaIndex].items.filter((_, idx) => idx !== itemIndex);
    setFormData({ ...formData, areas: newAreas });
  };

  const updateItem = (areaIndex, itemIndex, field, value) => {
    const newAreas = [...formData.areas];
    newAreas[areaIndex].items[itemIndex] = {
      ...newAreas[areaIndex].items[itemIndex],
      [field]: value
    };
    setFormData({ ...formData, areas: newAreas });
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, type } = result;

    if (type === 'AREA') {
      const newAreas = Array.from(formData.areas);
      const [removed] = newAreas.splice(source.index, 1);
      newAreas.splice(destination.index, 0, removed);
      setFormData({ ...formData, areas: newAreas });
    } else if (type.startsWith('ITEM-')) {
      const areaIndex = parseInt(type.split('-')[1]);
      const newAreas = [...formData.areas];
      const newItems = Array.from(newAreas[areaIndex].items);
      const [removed] = newItems.splice(source.index, 1);
      newItems.splice(destination.index, 0, removed);
      newAreas[areaIndex].items = newItems;
      setFormData({ ...formData, areas: newAreas });
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
          <DialogHeader>
            <DialogTitle className="text-white text-xl">
              {template ? 'Edit Template' : 'Create Template'}
              {template && (
                <Badge className="ml-2 bg-emerald-500/20 text-emerald-500">
                  v{template.version || 1}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Template Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Standard Entry Inspection"
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  required
                />
              </div>
              <div>
                <Label className="text-gray-300">Inspection Type</Label>
                <Select
                  value={formData.inspection_type}
                  onValueChange={(value) => setFormData({ ...formData, inspection_type: value })}
                >
                  <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                    <SelectItem value="entry">Entry</SelectItem>
                    <SelectItem value="exit">Exit</SelectItem>
                    <SelectItem value="routine">Routine</SelectItem>
                    <SelectItem value="incident">Incident</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-gray-300">Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of this template"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                rows={2}
              />
            </div>

            {template && (
              <div>
                <Label className="text-gray-300">Version Notes</Label>
                <Textarea
                  value={formData.version_notes}
                  onChange={(e) => setFormData({ ...formData, version_notes: e.target.value })}
                  placeholder="What changed in this version?"
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  rows={2}
                />
              </div>
            )}

            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label className="text-gray-300">Active Template</Label>
            </div>

            {/* Areas */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-white text-lg">Inspection Areas</Label>
                <Button
                  type="button"
                  onClick={addArea}
                  size="sm"
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Area
                </Button>
              </div>

              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="areas" type="AREA">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                      {formData.areas.map((area, areaIndex) => (
                        <Draggable key={areaIndex} draggableId={`area-${areaIndex}`} index={areaIndex}>
                          {(provided) => (
                            <Card
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="bg-[#1a2128] border-[#2d3748]"
                            >
                              <CardContent className="p-4 space-y-3">
                                <div className="flex items-center gap-3">
                                  <div {...provided.dragHandleProps}>
                                    <GripVertical className="w-5 h-5 text-gray-500 cursor-grab" />
                                  </div>
                                  <Input
                                    value={area.name}
                                    onChange={(e) => updateArea(areaIndex, 'name', e.target.value)}
                                    placeholder="Area name (e.g. Living Room)"
                                    className="flex-1 bg-[#0a0e14] border-[#2d3748] text-white"
                                    required
                                  />
                                  <Button
                                    type="button"
                                    onClick={() => removeArea(areaIndex)}
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-500 hover:text-red-400 hover:bg-red-500/10"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>

                                {/* Items */}
                                <div className="ml-8 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <Label className="text-gray-400 text-sm">Items to Inspect</Label>
                                    <Button
                                      type="button"
                                      onClick={() => addItem(areaIndex)}
                                      size="sm"
                                      variant="outline"
                                      className="border-[#2d3748] text-gray-300"
                                    >
                                      <Plus className="w-3 h-3 mr-1" />
                                      Add Item
                                    </Button>
                                  </div>

                                  <Droppable droppableId={`items-${areaIndex}`} type={`ITEM-${areaIndex}`}>
                                    {(provided) => (
                                      <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                        {area.items.map((item, itemIndex) => (
                                          <Draggable
                                            key={itemIndex}
                                            draggableId={`item-${areaIndex}-${itemIndex}`}
                                            index={itemIndex}
                                          >
                                            {(provided) => (
                                              <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                className="bg-[#0a0e14] rounded-lg p-3 border border-[#2d3748]"
                                              >
                                                <div className="flex items-start gap-2">
                                                  <div {...provided.dragHandleProps} className="mt-2">
                                                    <GripVertical className="w-4 h-4 text-gray-600 cursor-grab" />
                                                  </div>
                                                  <div className="flex-1 space-y-2">
                                                    <Input
                                                      value={item.name}
                                                      onChange={(e) => updateItem(areaIndex, itemIndex, 'name', e.target.value)}
                                                      placeholder="Item name (e.g. Walls, Ceiling)"
                                                      className="bg-[#151b23] border-[#2d3748] text-white text-sm"
                                                      required
                                                    />
                                                    
                                                    <div className="grid grid-cols-2 gap-2">
                                                      <div>
                                                        <Label className="text-xs text-gray-500">Default Condition</Label>
                                                        <Select
                                                          value={item.default_condition || 'none'}
                                                          onValueChange={(value) => updateItem(areaIndex, itemIndex, 'default_condition', value === 'none' ? null : value)}
                                                        >
                                                          <SelectTrigger className="bg-[#151b23] border-[#2d3748] text-white text-xs h-8">
                                                            <SelectValue />
                                                          </SelectTrigger>
                                                          <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                                                            <SelectItem value="none">No Default</SelectItem>
                                                            <SelectItem value="ok">OK</SelectItem>
                                                            <SelectItem value="minor_issue">Minor Issue</SelectItem>
                                                            <SelectItem value="major_issue">Major Issue</SelectItem>
                                                          </SelectContent>
                                                        </Select>
                                                      </div>
                                                      <div className="flex gap-2">
                                                        <label className="flex items-center gap-1 text-xs text-gray-400">
                                                          <input
                                                            type="checkbox"
                                                            checked={item.mandatory_photo}
                                                            onChange={(e) => updateItem(areaIndex, itemIndex, 'mandatory_photo', e.target.checked)}
                                                            className="rounded"
                                                          />
                                                          Photo Required
                                                        </label>
                                                        <label className="flex items-center gap-1 text-xs text-gray-400">
                                                          <input
                                                            type="checkbox"
                                                            checked={item.mandatory_comment}
                                                            onChange={(e) => updateItem(areaIndex, itemIndex, 'mandatory_comment', e.target.checked)}
                                                            className="rounded"
                                                          />
                                                          Note Required
                                                        </label>
                                                      </div>
                                                    </div>

                                                    <Button
                                                      type="button"
                                                      onClick={() => setEditingCustomFields({ areaIndex, itemIndex, fields: item.custom_fields || [] })}
                                                      variant="outline"
                                                      size="sm"
                                                      className="w-full border-emerald-500/30 text-emerald-500 text-xs"
                                                    >
                                                      <Settings2 className="w-3 h-3 mr-1" />
                                                      Custom Fields {item.custom_fields?.length > 0 && `(${item.custom_fields.length})`}
                                                    </Button>
                                                  </div>
                                                  <Button
                                                    type="button"
                                                    onClick={() => removeItem(areaIndex, itemIndex)}
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-400 hover:bg-red-500/10 h-8 w-8"
                                                  >
                                                    <Trash2 className="w-3 h-3" />
                                                  </Button>
                                                </div>
                                              </div>
                                            )}
                                          </Draggable>
                                        ))}
                                        {provided.placeholder}
                                      </div>
                                    )}
                                  </Droppable>
                                </div>
                              </CardContent>
                            </Card>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </div>

            {/* Actions */}
            <div className="flex justify-between pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="border-[#2d3748] text-gray-300"
              >
                Cancel
              </Button>
              <div className="flex gap-2">
                {template && (
                  <Button
                    type="button"
                    onClick={handleSaveAsNewVersion}
                    variant="outline"
                    className="border-blue-500/30 text-blue-500"
                  >
                    Save as New Version
                  </Button>
                )}
                <Button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-600"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {template ? 'Update Template' : 'Create Template'}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Custom Field Editor Dialog */}
      {editingCustomFields && (
        <CustomFieldEditor
          isOpen={!!editingCustomFields}
          onClose={() => setEditingCustomFields(null)}
          customFields={editingCustomFields.fields}
          onSave={(fields) => {
            updateItem(editingCustomFields.areaIndex, editingCustomFields.itemIndex, 'custom_fields', fields);
            setEditingCustomFields(null);
          }}
        />
      )}
    </>
  );
}