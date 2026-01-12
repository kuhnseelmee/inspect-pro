import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Trash2,
  GripVertical,
  Eye,
  Save,
  Type,
  FileText,
  Layers,
  Settings
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { toast } from 'sonner';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

export default function TemplateBuilder({ isOpen, onClose, template }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('builder');
  const [formData, setFormData] = useState(template || {
    name: '',
    template_type: 'form',
    category: '',
    description: '',
    status: 'draft',
    version: 1,
    sections: [],
    branding: {
      logo_url: '',
      primary_color: '#10b981',
      secondary_color: '#3b82f6',
      font_family: 'Arial, sans-serif'
    },
    page_settings: {
      page_size: 'A4',
      orientation: 'portrait',
      margins: { top: 20, right: 20, bottom: 20, left: 20 }
    },
    tags: []
  });

  const { data: contentBlocks = [] } = useQuery({
    queryKey: ['content-blocks'],
    queryFn: () => dataClient.entities.ContentBlock.list('-updated_date'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => dataClient.entities.DocumentTemplate.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-templates'] });
      toast.success('Template created');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to create: ' + error.message);
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data) => dataClient.entities.DocumentTemplate.update(template.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-templates'] });
      toast.success('Template updated');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to update: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (template) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const addSection = (type) => {
    const newSection = {
      section_id: `section_${Date.now()}`,
      section_type: type,
      section_name: type.charAt(0).toUpperCase() + type.slice(1),
      content_blocks: [],
      order: formData.sections.length
    };
    setFormData({
      ...formData,
      sections: [...formData.sections, newSection]
    });
  };

  const removeSection = (sectionIndex) => {
    const newSections = formData.sections.filter((_, idx) => idx !== sectionIndex);
    setFormData({ ...formData, sections: newSections });
  };

  const addBlock = (sectionIndex, blockType) => {
    const newSections = [...formData.sections];
    const newBlock = {
      block_id: `block_${Date.now()}`,
      block_type: blockType,
      content: '',
      order: newSections[sectionIndex].content_blocks.length
    };
    newSections[sectionIndex].content_blocks.push(newBlock);
    setFormData({ ...formData, sections: newSections });
  };

  const addContentBlockRef = (sectionIndex, contentBlockId) => {
    const newSections = [...formData.sections];
    const contentBlock = contentBlocks.find(cb => cb.id === contentBlockId);
    const newBlock = {
      block_id: `block_${Date.now()}`,
      block_type: 'content_block_ref',
      content_block_id: contentBlockId,
      content: contentBlock?.content || '',
      order: newSections[sectionIndex].content_blocks.length
    };
    newSections[sectionIndex].content_blocks.push(newBlock);
    setFormData({ ...formData, sections: newSections });
  };

  const removeBlock = (sectionIndex, blockIndex) => {
    const newSections = [...formData.sections];
    newSections[sectionIndex].content_blocks = newSections[sectionIndex].content_blocks.filter((_, idx) => idx !== blockIndex);
    setFormData({ ...formData, sections: newSections });
  };

  const updateBlock = (sectionIndex, blockIndex, field, value) => {
    const newSections = [...formData.sections];
    newSections[sectionIndex].content_blocks[blockIndex] = {
      ...newSections[sectionIndex].content_blocks[blockIndex],
      [field]: value
    };
    setFormData({ ...formData, sections: newSections });
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, type } = result;

    if (type === 'SECTION') {
      const newSections = Array.from(formData.sections);
      const [removed] = newSections.splice(source.index, 1);
      newSections.splice(destination.index, 0, removed);
      setFormData({ ...formData, sections: newSections });
    } else if (type.startsWith('BLOCK-')) {
      const sectionIndex = parseInt(type.split('-')[1]);
      const newSections = [...formData.sections];
      const newBlocks = Array.from(newSections[sectionIndex].content_blocks);
      const [removed] = newBlocks.splice(source.index, 1);
      newBlocks.splice(destination.index, 0, removed);
      newSections[sectionIndex].content_blocks = newBlocks;
      setFormData({ ...formData, sections: newSections });
    }
  };

  const renderPreview = () => {
    return (
      <div
        className="bg-white text-black p-8 min-h-[800px] shadow-2xl mx-auto"
        style={{
          maxWidth: formData.page_settings.page_size === 'A4' ? '210mm' : '8.5in',
          fontFamily: formData.branding.font_family
        }}
      >
        {formData.sections.map((section) => (
          <div key={section.section_id} className="mb-6">
            {section.section_type === 'header' && formData.branding.logo_url && (
              <div className="mb-4">
                <img src={formData.branding.logo_url} alt="Logo" className="h-16 object-contain" />
              </div>
            )}
            
            <h2
              className="text-xl font-bold mb-4"
              style={{ color: formData.branding.primary_color }}
            >
              {section.section_name}
            </h2>
            
            {section.content_blocks.map((block) => (
              <div key={block.block_id} className="mb-3">
                {block.block_type === 'text' && (
                  <div
                    className="prose max-w-none"
                    dangerouslySetInnerHTML={{ __html: block.content }}
                  />
                )}
                {block.block_type === 'content_block_ref' && (
                  <div
                    className="prose max-w-none bg-blue-50 p-3 rounded border border-blue-200"
                    dangerouslySetInnerHTML={{ __html: block.content }}
                  />
                )}
                {block.block_type === 'field' && (
                  <div className="my-2">
                    <label className="block text-sm font-medium mb-1">
                      {block.field_mapping?.field_name || 'Field Name'}
                      {block.field_mapping?.required && <span className="text-red-500"> *</span>}
                    </label>
                    <div className="border-2 border-gray-300 rounded px-3 py-2 bg-gray-50 text-gray-500">
                      [{block.field_mapping?.field_type || 'text'} field]
                    </div>
                  </div>
                )}
                {block.block_type === 'signature' && (
                  <div className="my-4 border-2 border-dashed border-gray-400 rounded p-4 text-center">
                    <p className="text-sm text-gray-500">Signature Block</p>
                    <div className="mt-2 border-t-2 border-gray-400 w-64 mx-auto"></div>
                    <p className="text-xs text-gray-400 mt-1">Sign Here</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] max-h-[95vh] overflow-hidden bg-[#151b23] border-[#2d3748] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-white text-xl">
            {template ? 'Edit Template' : 'Create Template'}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="bg-[#1a2128] border border-[#2d3748] shrink-0">
            <TabsTrigger value="builder" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              <FileText className="w-4 h-4 mr-2" />
              Builder
            </TabsTrigger>
            <TabsTrigger value="preview" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4">
            <TabsContent value="builder" className="mt-0 space-y-4">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-300">Template Name</Label>
                        <Input
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g. NDIS Service Agreement"
                          className="bg-[#0a0e14] border-[#2d3748] text-white mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-gray-300">Template Type</Label>
                        <select
                          value={formData.template_type}
                          onChange={(e) => setFormData({ ...formData, template_type: e.target.value })}
                          className="w-full px-3 py-2 bg-[#0a0e14] border-2 border-[#2d3748] rounded-lg text-white mt-1"
                        >
                          <option value="service_agreement">Service Agreement</option>
                          <option value="consent_form">Consent Form</option>
                          <option value="welcome_pack">Welcome Pack</option>
                          <option value="care_plan">Care Plan</option>
                          <option value="risk_assessment">Risk Assessment</option>
                          <option value="email">Email</option>
                          <option value="form">Form</option>
                          <option value="letter">Letter</option>
                          <option value="custom">Custom</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300">Description</Label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Brief description"
                        className="bg-[#0a0e14] border-[#2d3748] text-white mt-1"
                        rows={2}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Sections */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-white text-lg">Template Sections</Label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={() => addSection('header')}
                        size="sm"
                        variant="outline"
                        className="border-blue-500/30 text-blue-400"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Header
                      </Button>
                      <Button
                        type="button"
                        onClick={() => addSection('body')}
                        size="sm"
                        variant="outline"
                        className="border-emerald-500/30 text-emerald-400"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Body
                      </Button>
                      <Button
                        type="button"
                        onClick={() => addSection('footer')}
                        size="sm"
                        variant="outline"
                        className="border-purple-500/30 text-purple-400"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Footer
                      </Button>
                    </div>
                  </div>

                  <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="sections" type="SECTION">
                      {(provided) => (
                        <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                          {formData.sections.map((section, sectionIndex) => (
                            <Draggable key={section.section_id} draggableId={section.section_id} index={sectionIndex}>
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
                                      <Badge className={
                                        section.section_type === 'header' ? 'bg-blue-500/20 text-blue-400' :
                                        section.section_type === 'footer' ? 'bg-purple-500/20 text-purple-400' :
                                        'bg-emerald-500/20 text-emerald-400'
                                      }>
                                        {section.section_type}
                                      </Badge>
                                      <Input
                                        value={section.section_name}
                                        onChange={(e) => {
                                          const newSections = [...formData.sections];
                                          newSections[sectionIndex].section_name = e.target.value;
                                          setFormData({ ...formData, sections: newSections });
                                        }}
                                        placeholder="Section name"
                                        className="flex-1 bg-[#0a0e14] border-[#2d3748] text-white"
                                      />
                                      <Button
                                        type="button"
                                        onClick={() => removeSection(sectionIndex)}
                                        variant="ghost"
                                        size="icon"
                                        className="text-red-500 hover:text-red-400"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>

                                    {/* Content Blocks */}
                                    <div className="ml-8 space-y-2">
                                      <div className="flex items-center justify-between">
                                        <Label className="text-gray-400 text-sm">Content Blocks</Label>
                                        <div className="flex gap-1">
                                          <Button
                                            type="button"
                                            onClick={() => addBlock(sectionIndex, 'text')}
                                            size="sm"
                                            variant="outline"
                                            className="border-[#2d3748] text-gray-300 text-xs"
                                          >
                                            <Type className="w-3 h-3 mr-1" />
                                            Text
                                          </Button>
                                          <Button
                                            type="button"
                                            onClick={() => addBlock(sectionIndex, 'field')}
                                            size="sm"
                                            variant="outline"
                                            className="border-[#2d3748] text-gray-300 text-xs"
                                          >
                                            <FileText className="w-3 h-3 mr-1" />
                                            Field
                                          </Button>
                                          <div className="relative group">
                                            <Button
                                              type="button"
                                              size="sm"
                                              variant="outline"
                                              className="border-purple-500/30 text-purple-400 text-xs"
                                            >
                                              <Layers className="w-3 h-3 mr-1" />
                                              Insert Block
                                            </Button>
                                            <div className="absolute right-0 top-full mt-1 w-64 bg-[#0a0e14] border-2 border-[#2d3748] rounded-lg shadow-xl p-2 hidden group-hover:block z-50">
                                              <div className="max-h-48 overflow-y-auto space-y-1">
                                                {contentBlocks.length === 0 ? (
                                                  <p className="text-xs text-gray-500 p-2">No content blocks available</p>
                                                ) : (
                                                  contentBlocks.map((block) => (
                                                    <button
                                                      key={block.id}
                                                      type="button"
                                                      onClick={() => addContentBlockRef(sectionIndex, block.id)}
                                                      className="w-full text-left px-2 py-1 text-xs text-gray-300 hover:bg-purple-500/10 rounded"
                                                    >
                                                      {block.name}
                                                    </button>
                                                  ))
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>

                                      <Droppable droppableId={`blocks-${sectionIndex}`} type={`BLOCK-${sectionIndex}`}>
                                        {(provided) => (
                                          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                            {section.content_blocks.map((block, blockIndex) => (
                                              <Draggable
                                                key={block.block_id}
                                                draggableId={block.block_id}
                                                index={blockIndex}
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
                                                        <div className="flex items-center justify-between">
                                                          <Badge className="text-xs">
                                                            {block.block_type === 'content_block_ref' ? 'Content Block' : block.block_type}
                                                          </Badge>
                                                          <Button
                                                            type="button"
                                                            onClick={() => removeBlock(sectionIndex, blockIndex)}
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-red-500 hover:text-red-400 h-6 w-6"
                                                          >
                                                            <Trash2 className="w-3 h-3" />
                                                          </Button>
                                                        </div>

                                                        {block.block_type === 'text' && (
                                                          <ReactQuill
                                                            value={block.content}
                                                            onChange={(value) => updateBlock(sectionIndex, blockIndex, 'content', value)}
                                                            theme="snow"
                                                            className="bg-white text-black rounded"
                                                          />
                                                        )}

                                                        {block.block_type === 'field' && (
                                                          <div className="space-y-2">
                                                            <Input
                                                              value={block.field_mapping?.field_name || ''}
                                                              onChange={(e) => {
                                                                updateBlock(sectionIndex, blockIndex, 'field_mapping', {
                                                                  ...block.field_mapping,
                                                                  field_name: e.target.value
                                                                });
                                                              }}
                                                              placeholder="Field name (e.g., Participant Name)"
                                                              className="bg-[#151b23] border-[#2d3748] text-white text-xs"
                                                            />
                                                            <select
                                                              value={block.field_mapping?.field_type || 'text'}
                                                              onChange={(e) => {
                                                                updateBlock(sectionIndex, blockIndex, 'field_mapping', {
                                                                  ...block.field_mapping,
                                                                  field_type: e.target.value
                                                                });
                                                              }}
                                                              className="w-full px-2 py-1 bg-[#151b23] border-2 border-[#2d3748] rounded text-white text-xs"
                                                            >
                                                              <option value="text">Text</option>
                                                              <option value="number">Number</option>
                                                              <option value="date">Date</option>
                                                              <option value="select">Select</option>
                                                              <option value="checkbox">Checkbox</option>
                                                              <option value="signature">Signature</option>
                                                            </select>
                                                          </div>
                                                        )}

                                                        {block.block_type === 'content_block_ref' && (
                                                          <div className="p-2 bg-purple-500/10 border border-purple-500/30 rounded text-xs text-purple-400">
                                                            Reusable content block will be inserted here
                                                          </div>
                                                        )}
                                                      </div>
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
                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    className="border-[#2d3748] text-gray-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-600"
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {template ? 'Update Template' : 'Create Template'}
                  </Button>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="preview" className="mt-0">
              <Card className="bg-gray-100 border-[#2d3748]">
                <CardContent className="p-8">
                  {renderPreview()}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="mt-0 space-y-4">
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardContent className="p-4 space-y-4">
                  <div>
                    <Label className="text-white text-lg mb-4 block">Branding</Label>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-gray-300 text-sm">Logo URL</Label>
                        <Input
                          value={formData.branding.logo_url}
                          onChange={(e) => setFormData({
                            ...formData,
                            branding: { ...formData.branding, logo_url: e.target.value }
                          })}
                          placeholder="https://..."
                          className="bg-[#0a0e14] border-[#2d3748] text-white mt-1"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-gray-300 text-sm">Primary Color</Label>
                          <Input
                            type="color"
                            value={formData.branding.primary_color}
                            onChange={(e) => setFormData({
                              ...formData,
                              branding: { ...formData.branding, primary_color: e.target.value }
                            })}
                            className="bg-[#0a0e14] border-[#2d3748] mt-1 h-10"
                          />
                        </div>
                        <div>
                          <Label className="text-gray-300 text-sm">Secondary Color</Label>
                          <Input
                            type="color"
                            value={formData.branding.secondary_color}
                            onChange={(e) => setFormData({
                              ...formData,
                              branding: { ...formData.branding, secondary_color: e.target.value }
                            })}
                            className="bg-[#0a0e14] border-[#2d3748] mt-1 h-10"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label className="text-white text-lg mb-4 block">Page Settings</Label>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-gray-300 text-sm">Page Size</Label>
                          <select
                            value={formData.page_settings.page_size}
                            onChange={(e) => setFormData({
                              ...formData,
                              page_settings: { ...formData.page_settings, page_size: e.target.value }
                            })}
                            className="w-full px-3 py-2 bg-[#0a0e14] border-2 border-[#2d3748] rounded-lg text-white mt-1"
                          >
                            <option value="A4">A4</option>
                            <option value="Letter">Letter</option>
                            <option value="Legal">Legal</option>
                          </select>
                        </div>
                        <div>
                          <Label className="text-gray-300 text-sm">Orientation</Label>
                          <select
                            value={formData.page_settings.orientation}
                            onChange={(e) => setFormData({
                              ...formData,
                              page_settings: { ...formData.page_settings, orientation: e.target.value }
                            })}
                            className="w-full px-3 py-2 bg-[#0a0e14] border-2 border-[#2d3748] rounded-lg text-white mt-1"
                          >
                            <option value="portrait">Portrait</option>
                            <option value="landscape">Landscape</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}