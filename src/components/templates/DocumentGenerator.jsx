import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Eye, Save, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function DocumentGenerator({ isOpen, onClose, templateId }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('fill');
  const [fieldData, setFieldData] = useState({});
  const [documentTitle, setDocumentTitle] = useState('');
  const [relatedEntityType, setRelatedEntityType] = useState('');
  const [relatedEntityId, setRelatedEntityId] = useState('');

  const { data: template } = useQuery({
    queryKey: ['document-template', templateId],
    queryFn: async () => {
      const templates = await dataClient.entities.DocumentTemplate.list();
      return templates.find(t => t.id === templateId);
    },
    enabled: !!templateId
  });

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataClient.entities.Participant.list(),
    initialData: []
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const createDocumentMutation = useMutation({
    mutationFn: async (data) => {
      return dataClient.entities.GeneratedDocument.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generated-documents'] });
      toast.success('Document created successfully');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to create document: ' + error.message);
    }
  });

  const handleSubmit = () => {
    if (!documentTitle.trim()) {
      toast.error('Please enter a document title');
      return;
    }

    const generatedContent = renderContent(template, fieldData);

    createDocumentMutation.mutate({
      template_id: template.id,
      template_name: template.name,
      template_version: template.version,
      document_title: documentTitle,
      status: 'draft',
      generated_content: generatedContent,
      field_data: fieldData,
      related_entity_type: relatedEntityType || null,
      related_entity_id: relatedEntityId || null
    });
  };

  const renderContent = (template, data) => {
    if (!template) return {};

    const sections = {};
    template.sections?.forEach(section => {
      sections[section.section_id] = {
        section_name: section.section_name,
        section_type: section.section_type,
        blocks: section.content_blocks?.map(block => {
          if (block.block_type === 'text' || block.block_type === 'content_block_ref') {
            return { type: 'html', content: block.content };
          } else if (block.block_type === 'field') {
            const fieldName = block.field_mapping?.field_name;
            return { type: 'field', name: fieldName, value: data[fieldName] || '' };
          }
          return block;
        }) || []
      };
    });

    return sections;
  };

  const renderPreview = () => {
    if (!template) return null;

    return (
      <div
        className="bg-white text-black p-8 min-h-[800px] shadow-2xl mx-auto"
        style={{
          maxWidth: template.page_settings?.page_size === 'A4' ? '210mm' : '8.5in',
          fontFamily: template.branding?.font_family || 'Arial, sans-serif'
        }}
      >
        {template.sections?.map((section) => (
          <div key={section.section_id} className="mb-6">
            {section.section_type === 'header' && template.branding?.logo_url && (
              <div className="mb-4">
                <img src={template.branding.logo_url} alt="Logo" className="h-16 object-contain" />
              </div>
            )}

            <h2
              className="text-xl font-bold mb-4"
              style={{ color: template.branding?.primary_color || '#10b981' }}
            >
              {section.section_name}
            </h2>

            {section.content_blocks?.map((block) => (
              <div key={block.block_id} className="mb-3">
                {block.block_type === 'text' && (
                  <div
                    className="prose max-w-none"
                    dangerouslySetInnerHTML={{ __html: block.content }}
                  />
                )}
                {block.block_type === 'content_block_ref' && (
                  <div
                    className="prose max-w-none"
                    dangerouslySetInnerHTML={{ __html: block.content }}
                  />
                )}
                {block.block_type === 'field' && (
                  <div className="my-2">
                    <strong>{block.field_mapping?.field_name}:</strong>{' '}
                    <span className="text-gray-700">
                      {fieldData[block.field_mapping?.field_name] || '[Not provided]'}
                    </span>
                  </div>
                )}
                {block.block_type === 'signature' && (
                  <div className="my-4 border-2 border-gray-400 rounded p-4 text-center">
                    <p className="text-sm text-gray-500">Signature Block</p>
                    <div className="mt-2 border-t-2 border-gray-400 w-64 mx-auto"></div>
                    <p className="text-xs text-gray-400 mt-1">Sign Here</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}

        {template.sections?.some(s => s.section_type === 'footer') && (
          <div className="mt-8 pt-4 border-t border-gray-300 text-xs text-gray-500 text-center">
            Generated on {format(new Date(), 'MMMM d, yyyy')}
          </div>
        )}
      </div>
    );
  };

  const extractFields = () => {
    if (!template) return [];
    const fields = [];
    template.sections?.forEach(section => {
      section.content_blocks?.forEach(block => {
        if (block.block_type === 'field' && block.field_mapping) {
          fields.push({
            name: block.field_mapping.field_name,
            type: block.field_mapping.field_type,
            required: block.field_mapping.required,
            dataSource: block.field_mapping.data_source
          });
        }
      });
    });
    return fields;
  };

  const fields = extractFields();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] max-h-[95vh] overflow-hidden bg-[#151b23] border-[#2d3748] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-white text-xl">
            Generate Document: {template?.name}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="bg-[#1a2128] border border-[#2d3748] shrink-0">
            <TabsTrigger value="fill" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              <FileText className="w-4 h-4 mr-2" />
              Fill Fields
            </TabsTrigger>
            <TabsTrigger value="preview" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4">
            <TabsContent value="fill" className="mt-0 space-y-4">
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardContent className="p-4 space-y-4">
                  <div>
                    <Label className="text-gray-300">Document Title</Label>
                    <Input
                      value={documentTitle}
                      onChange={(e) => setDocumentTitle(e.target.value)}
                      placeholder="Enter document title..."
                      className="bg-[#0a0e14] border-[#2d3748] text-white mt-1"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-gray-300">Related Entity Type (Optional)</Label>
                      <select
                        value={relatedEntityType}
                        onChange={(e) => {
                          setRelatedEntityType(e.target.value);
                          setRelatedEntityId('');
                        }}
                        className="w-full px-3 py-2 bg-[#0a0e14] border-2 border-[#2d3748] rounded-lg text-white mt-1"
                      >
                        <option value="">None</option>
                        <option value="Participant">Participant</option>
                        <option value="Property">Property</option>
                      </select>
                    </div>
                    {relatedEntityType && (
                      <div>
                        <Label className="text-gray-300">Select Entity</Label>
                        <select
                          value={relatedEntityId}
                          onChange={(e) => setRelatedEntityId(e.target.value)}
                          className="w-full px-3 py-2 bg-[#0a0e14] border-2 border-[#2d3748] rounded-lg text-white mt-1"
                        >
                          <option value="">Select...</option>
                          {relatedEntityType === 'Participant' && participants.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.first_name} {p.last_name}
                            </option>
                          ))}
                          {relatedEntityType === 'Property' && properties.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name || p.address}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {fields.length > 0 && (
                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4 space-y-4">
                    <Label className="text-white text-lg">Template Fields</Label>
                    {fields.map((field, index) => (
                      <div key={index}>
                        <Label className="text-gray-300">
                          {field.name}
                          {field.required && <span className="text-red-500"> *</span>}
                        </Label>
                        {field.type === 'text' && (
                          <Input
                            value={fieldData[field.name] || ''}
                            onChange={(e) => setFieldData({ ...fieldData, [field.name]: e.target.value })}
                            placeholder={`Enter ${field.name.toLowerCase()}...`}
                            className="bg-[#0a0e14] border-[#2d3748] text-white mt-1"
                            required={field.required}
                          />
                        )}
                        {field.type === 'date' && (
                          <Input
                            type="date"
                            value={fieldData[field.name] || ''}
                            onChange={(e) => setFieldData({ ...fieldData, [field.name]: e.target.value })}
                            className="bg-[#0a0e14] border-[#2d3748] text-white mt-1"
                            required={field.required}
                          />
                        )}
                        {field.type === 'number' && (
                          <Input
                            type="number"
                            value={fieldData[field.name] || ''}
                            onChange={(e) => setFieldData({ ...fieldData, [field.name]: e.target.value })}
                            className="bg-[#0a0e14] border-[#2d3748] text-white mt-1"
                            required={field.required}
                          />
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {fields.length === 0 && (
                <Card className="bg-blue-500/10 border-blue-500/30">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                      <p className="text-sm text-blue-400">
                        This template has no dynamic fields. You can preview and generate it directly.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="preview" className="mt-0">
              <Card className="bg-gray-100 border-[#2d3748]">
                <CardContent className="p-8">
                  {renderPreview()}
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t border-[#2d3748]">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-[#2d3748] text-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-emerald-500 hover:bg-emerald-600"
            disabled={createDocumentMutation.isPending || !documentTitle.trim()}
          >
            <Save className="w-4 h-4 mr-2" />
            Generate Document
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}