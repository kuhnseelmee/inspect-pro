import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Sparkles, 
  Loader2, 
  Upload, 
  CheckCircle2,
  AlertTriangle,
  Plus,
  Edit,
  GitMerge,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';

export default function AITemplateSuggestion() {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [suggestion, setSuggestion] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editedTemplate, setEditedTemplate] = useState(null);

  const suggestMutation = useMutation({
    mutationFn: async (file) => {
      const uploadRes = await dataClient.integrations.Core.UploadFile({ file });
      const response = await dataClient.functions.invoke('suggestFormTemplate', {
        file_url: uploadRes.file_url
      });
      return response.data;
    },
    onSuccess: (data) => {
      setSuggestion(data);
      setEditedTemplate(data.suggested_template);
      toast.success('Template suggested successfully');
    },
    onError: (error) => {
      toast.error('Suggestion failed: ' + error.message);
    }
  });

  const createMutation = useMutation({
    mutationFn: async (template) => {
      return dataClient.entities.FormTemplate.create({
        ...template,
        usage_stats: {
          total_uses: 0,
          successful_extractions: 0,
          failed_extractions: 0,
          avg_confidence: 0,
          avg_processing_time_ms: 0
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['form-templates'] });
      toast.success('Template created successfully');
      setSuggestion(null);
      setSelectedFile(null);
      setEditMode(false);
    },
    onError: (error) => {
      toast.error('Creation failed: ' + error.message);
    }
  });

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    setSuggestion(null);
  };

  const handleAnalyze = () => {
    if (!selectedFile) return;
    suggestMutation.mutate(selectedFile);
  };

  const handleCreateTemplate = () => {
    if (!editedTemplate) return;
    createMutation.mutate(editedTemplate);
  };

  const updateField = (index, updates) => {
    const newFields = [...editedTemplate.extraction_schema.fields];
    newFields[index] = { ...newFields[index], ...updates };
    setEditedTemplate({
      ...editedTemplate,
      extraction_schema: { fields: newFields }
    });
  };

  const addField = () => {
    const newFields = [...(editedTemplate?.extraction_schema?.fields || [])];
    newFields.push({
      field_name: 'new_field',
      field_type: 'string',
      description: 'New field description',
      required: false
    });
    setEditedTemplate({
      ...editedTemplate,
      extraction_schema: { fields: newFields }
    });
  };

  const removeField = (index) => {
    const newFields = editedTemplate.extraction_schema.fields.filter((_, i) => i !== index);
    setEditedTemplate({
      ...editedTemplate,
      extraction_schema: { fields: newFields }
    });
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          AI Template Suggestion
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {!suggestion ? (
          <>
            <div>
              <Label className="text-gray-300 mb-2 block">Upload Sample PDF</Label>
              <div className="border-2 border-dashed border-[#2d3748] rounded-lg p-8 text-center hover:border-purple-500/50 transition-colors">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="template-suggest-upload"
                />
                <label htmlFor="template-suggest-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                  <p className="text-sm text-gray-400 mb-1">
                    {selectedFile ? selectedFile.name : 'Click to upload a sample PDF form'}
                  </p>
                  <p className="text-xs text-gray-500">
                    AI will analyze the form and suggest extraction fields
                  </p>
                </label>
              </div>
            </div>

            {selectedFile && (
              <Button
                onClick={handleAnalyze}
                disabled={suggestMutation.isPending}
                className="w-full bg-purple-500 hover:bg-purple-600"
              >
                {suggestMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing Form...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Suggest Template
                  </>
                )}
              </Button>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-5 h-5 text-purple-400" />
                <span className="text-sm font-semibold text-purple-400">Template Suggested</span>
                <Badge className="bg-emerald-500/20 text-emerald-400">
                  {Math.round(suggestion.confidence * 100)}% confidence
                </Badge>
              </div>
              <p className="text-xs text-gray-400">{suggestion.field_count} fields • {suggestion.required_fields} required</p>
            </div>

            {/* Merge Recommendation */}
            {suggestion.merge_recommendation && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-start gap-2">
                    <GitMerge className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                      <span className="text-sm font-semibold text-amber-400">Merge Recommended</span>
                      <Badge className="ml-2 bg-amber-500/20 text-amber-400">
                        {suggestion.merge_recommendation.similarity}% match
                      </Badge>
                      <p className="text-xs text-gray-400 mt-1">{suggestion.merge_recommendation.reasoning}</p>
                      <p className="text-xs text-amber-400 mt-2">
                        Add {suggestion.merge_recommendation.fields_to_add.length} unique field(s) to: "{suggestion.merge_recommendation.target_template_name}"
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={async () => {
                      try {
                        const targetTemplate = await dataClient.entities.FormTemplate.get(suggestion.merge_recommendation.target_template_id);
                        if (!targetTemplate) {
                          throw new Error('Target template unavailable.');
                        }
                        const newFields = suggestion.suggested_template.extraction_schema.fields.filter(f =>
                          suggestion.merge_recommendation.fields_to_add.includes(f.field_name)
                        );
                        const mergedFields = [...targetTemplate.extraction_schema.fields, ...newFields];
                        setEditedTemplate({
                          ...targetTemplate,
                          extraction_schema: { fields: mergedFields }
                        });
                        setEditMode(true);
                        toast.success(`Prepared merge with ${newFields.length} new fields`);
                      } catch (error) {
                        toast.error('Merge preparation failed: ' + error.message);
                      }
                    }}
                    className="bg-amber-500 hover:bg-amber-600 shrink-0"
                  >
                    <GitMerge className="w-4 h-4 mr-1" />
                    Merge
                  </Button>
                </div>
              </div>
            )}

            {/* Category Recommendation */}
            {suggestion.category_recommendation && (
              <div className={`${suggestion.category_recommendation.is_new ? 'bg-blue-500/10 border-blue-500/30' : 'bg-green-500/10 border-green-500/30'} border rounded-lg p-4`}>
                <div className="flex items-start gap-2">
                  <TrendingUp className={`w-5 h-5 ${suggestion.category_recommendation.is_new ? 'text-blue-400' : 'text-green-400'} shrink-0`} />
                  <div>
                    <span className={`text-sm font-semibold ${suggestion.category_recommendation.is_new ? 'text-blue-400' : 'text-green-400'}`}>
                      {suggestion.category_recommendation.is_new ? 'New Category Detected' : 'Unique Subcategory'}
                    </span>
                    <Badge className={`ml-2 ${suggestion.category_recommendation.is_new ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                      {suggestion.category_recommendation.suggested_category}
                    </Badge>
                    <p className="text-xs text-gray-400 mt-1">{suggestion.category_recommendation.reasoning}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Similar Templates */}
            {suggestion.similar_templates && suggestion.similar_templates.length > 0 && (
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-white">Similar Existing Templates</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {suggestion.similar_templates.map((sim, idx) => (
                    <div key={idx} className="bg-[#0a0e14] p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white text-sm font-medium">{sim.existing_template_name}</span>
                        <Badge className={sim.should_merge ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}>
                          {sim.similarity_score}% similar
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-400 mb-2">
                        {sim.shared_fields.length} shared • {sim.new_fields_only.length} unique to this form • {sim.existing_fields_only.length} unique to existing
                      </p>
                      {sim.shared_fields.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {sim.shared_fields.slice(0, 3).map((field, fIdx) => (
                            <div key={fIdx} className="text-xs text-gray-500 flex items-center gap-1">
                              <span className="text-emerald-400">✓</span>
                              <span>{field.name}</span>
                              {field.matched_with !== field.name && (
                                <span className="text-gray-600">→ {field.matched_with}</span>
                              )}
                              <span className="text-blue-400">({field.similarity}%)</span>
                            </div>
                          ))}
                          {sim.shared_fields.length > 3 && (
                            <p className="text-xs text-gray-600">+{sim.shared_fields.length - 3} more matches</p>
                          )}
                        </div>
                      )}
                      {sim.should_merge && (
                        <p className="text-xs text-amber-400 mt-2">
                          <GitMerge className="w-3 h-3 inline mr-1" />
                          Consider merging instead of creating new template
                        </p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {!editMode ? (
              <>
                <div className="space-y-2">
                  <div>
                    <span className="text-xs text-gray-400">Template Name</span>
                    <p className="text-white font-semibold">{editedTemplate.template_name}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400">Description</span>
                    <p className="text-sm text-gray-300">{editedTemplate.description}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400">Category</span>
                    <Badge className="bg-blue-500/20 text-blue-400 mt-1">
                      {editedTemplate.category?.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs text-gray-400">Fields ({editedTemplate.extraction_schema?.fields?.length})</span>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {editedTemplate.extraction_schema?.fields?.map((field, idx) => (
                      <div key={idx} className="bg-[#1a2128] p-2 rounded text-xs">
                        <span className="text-white font-medium">{field.field_name}</span>
                        <span className="text-gray-500"> ({field.field_type})</span>
                        {field.required && <Badge className="ml-2 text-xs bg-red-500/20 text-red-400">Required</Badge>}
                        <p className="text-gray-400 mt-1">{field.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => setEditMode(true)}
                    variant="outline"
                    className="flex-1 border-blue-500/30 text-blue-400"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Template
                  </Button>
                  <Button
                    onClick={handleCreateTemplate}
                    disabled={createMutation.isPending}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                  >
                    {createMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-2" />
                    )}
                    Create Template
                  </Button>
                </div>
              </>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div>
                  <Label className="text-gray-300">Template Name</Label>
                  <Input
                    value={editedTemplate.template_name}
                    onChange={(e) => setEditedTemplate({ ...editedTemplate, template_name: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">Description</Label>
                  <Textarea
                    value={editedTemplate.description}
                    onChange={(e) => setEditedTemplate({ ...editedTemplate, description: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">Extraction Prompt</Label>
                  <Textarea
                    value={editedTemplate.extraction_prompt}
                    onChange={(e) => setEditedTemplate({ ...editedTemplate, extraction_prompt: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white h-24"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-gray-300">Fields</Label>
                    <Button size="sm" onClick={addField} variant="outline" className="border-emerald-500/30 text-emerald-400">
                      <Plus className="w-3 h-3 mr-1" />
                      Add Field
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {editedTemplate.extraction_schema?.fields?.map((field, idx) => (
                      <div key={idx} className="bg-[#1a2128] p-3 rounded-lg space-y-2">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Field name"
                            value={field.field_name}
                            onChange={(e) => updateField(idx, { field_name: e.target.value })}
                            className="bg-[#0a0e14] border-[#2d3748] text-white text-xs"
                          />
                          <select
                            value={field.field_type}
                            onChange={(e) => updateField(idx, { field_type: e.target.value })}
                            className="bg-[#0a0e14] border border-[#2d3748] text-white px-2 py-1 rounded text-xs"
                          >
                            <option value="string">String</option>
                            <option value="number">Number</option>
                            <option value="date">Date</option>
                            <option value="boolean">Boolean</option>
                            <option value="array">Array</option>
                          </select>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeField(idx)}
                            className="text-red-400 hover:text-red-300"
                          >
                            ×
                          </Button>
                        </div>
                        <Input
                          placeholder="Description"
                          value={field.description}
                          onChange={(e) => updateField(idx, { description: e.target.value })}
                          className="bg-[#0a0e14] border-[#2d3748] text-white text-xs"
                        />
                        <label className="flex items-center gap-2 text-xs text-gray-400">
                          <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) => updateField(idx, { required: e.target.checked })}
                            className="rounded border-[#2d3748]"
                          />
                          Required field
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => setEditMode(false)}
                    variant="outline"
                    className="flex-1 border-[#2d3748] text-gray-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateTemplate}
                    disabled={createMutation.isPending}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                  >
                    {createMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-2" />
                    )}
                    Create Template
                  </Button>
                </div>
              </div>
            )}

            {suggestion?.analysis_notes && (
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                <p className="text-xs text-blue-400">{suggestion.analysis_notes}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
