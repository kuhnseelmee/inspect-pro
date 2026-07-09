import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin } from '@/components/utils/permissions';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Plus,
  Search,
  Edit,
  Trash2,
  Copy,
  Eye,
  Archive,
  Layers,
  Mail,
  FileCheck
} from 'lucide-react';
import { toast } from 'sonner';
import TemplateBuilder from '@/components/templates/TemplateBuilder';
import ContentBlockLibrary from '@/components/templates/ContentBlockLibrary';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import DocumentGenerator from '@/components/templates/DocumentGenerator';
import SeedTemplatesButton from '@/components/templates/SeedTemplatesButton';

export default function TemplateManagementHub() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active');
  const [builderOpen, setBuilderOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [contentBlockLibraryOpen, setContentBlockLibraryOpen] = useState(false);
  const [documentGeneratorOpen, setDocumentGeneratorOpen] = useState(false);
  const [selectedTemplateForGeneration, setSelectedTemplateForGeneration] = useState(null);

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['document-templates'],
    queryFn: () => dataClient.entities.DocumentTemplate.list('-updated_date'),
    initialData: []
  });

  const { data: contentBlocks = [] } = useQuery({
    queryKey: ['content-blocks'],
    queryFn: () => dataClient.entities.ContentBlock.list('-updated_date'),
    initialData: []
  });

  const { data: generatedDocs = [] } = useQuery({
    queryKey: ['generated-documents'],
    queryFn: () => dataClient.entities.GeneratedDocument.list('-created_date', 10),
    initialData: []
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.DocumentTemplate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-templates'] });
      toast.success('Template deleted');
    },
    onError: (error) => {
      toast.error('Failed to delete: ' + error.message);
    }
  });

  const duplicateMutation = useMutation({
    mutationFn: async (template) => {
      const templateData = { ...template };
      delete templateData.id;
      delete templateData.created_date;
      delete templateData.updated_date;
      delete templateData.created_by;
      return dataClient.entities.DocumentTemplate.create({
        ...templateData,
        name: `${template.name} (Copy)`,
        status: 'draft',
        version: 1,
        parent_template_id: null
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-templates'] });
      toast.success('Template duplicated');
    }
  });

  const archiveMutation = useMutation({
    mutationFn: (id) => dataClient.entities.DocumentTemplate.update(id, { status: 'archived' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-templates'] });
      toast.success('Template archived');
    }
  });

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || template.template_type === typeFilter;
    const matchesStatus = statusFilter === 'all' || template.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const typeColors = {
    service_agreement: 'bg-blue-500/20 text-blue-400',
    consent_form: 'bg-purple-500/20 text-purple-400',
    welcome_pack: 'bg-emerald-500/20 text-emerald-400',
    care_plan: 'bg-indigo-500/20 text-indigo-400',
    risk_assessment: 'bg-red-500/20 text-red-400',
    email: 'bg-pink-500/20 text-pink-400',
    form: 'bg-amber-500/20 text-amber-400',
    letter: 'bg-cyan-500/20 text-cyan-400'
  };

  const statusColors = {
    draft: 'bg-gray-500/20 text-gray-400',
    active: 'bg-emerald-500/20 text-emerald-400',
    archived: 'bg-amber-500/20 text-amber-400'
  };

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Admin Access Required</h3>
              <p className="text-gray-400">Only administrators can manage templates.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Template Management Hub</h1>
            <p className="text-gray-400">Create and deploy forms, documents, and emails with modular content</p>
          </div>
          <div className="flex gap-2">
            <SeedTemplatesButton />
            <Button
              onClick={() => setContentBlockLibraryOpen(true)}
              variant="outline"
              className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
            >
              <Layers className="w-4 h-4 mr-2" />
              Content Blocks
            </Button>
            <Button
              onClick={() => {
                setSelectedTemplate(null);
                setBuilderOpen(true);
              }}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Total Templates</span>
              </div>
              <p className="text-2xl font-bold text-white">{templates.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileCheck className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Active</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {templates.filter(t => t.status === 'active').length}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Layers className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Content Blocks</span>
              </div>
              <p className="text-2xl font-bold text-white">{contentBlocks.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="w-4 h-4 text-pink-500" />
                <span className="text-xs text-gray-400">Generated</span>
              </div>
              <p className="text-2xl font-bold text-white">{generatedDocs.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="templates" className="w-full">
          <TabsList className="bg-[#151b23] border border-[#2d3748]">
            <TabsTrigger value="templates" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              Templates
            </TabsTrigger>
            <TabsTrigger value="generated" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              Generated Documents
            </TabsTrigger>
          </TabsList>

          <TabsContent value="templates" className="space-y-4">
            {/* Filters */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <Input
                      placeholder="Search templates..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
                    />
                  </div>

                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
                  >
                    <option value="all">All Types</option>
                    <option value="service_agreement">Service Agreement</option>
                    <option value="consent_form">Consent Form</option>
                    <option value="welcome_pack">Welcome Pack</option>
                    <option value="care_plan">Care Plan</option>
                    <option value="risk_assessment">Risk Assessment</option>
                    <option value="email">Email</option>
                    <option value="form">Form</option>
                    <option value="letter">Letter</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
                  >
                    <option value="all">All Status</option>
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Templates Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                    <CardContent className="p-6 space-y-3">
                      <div className="h-4 bg-[#1a2128] rounded w-3/4" />
                      <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredTemplates.length === 0 ? (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardContent className="p-12 text-center">
                  <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {searchTerm ? 'No templates found' : 'No templates yet'}
                  </h3>
                  <p className="text-gray-400 mb-6">
                    {searchTerm
                      ? 'Try adjusting your search'
                      : 'Create your first template to get started'
                    }
                  </p>
                  {!searchTerm && (
                    <Button
                      onClick={() => setBuilderOpen(true)}
                      className="bg-emerald-500 hover:bg-emerald-600"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Template
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map((template) => (
                  <Card
                    key={template.id}
                    className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all"
                  >
                    <CardContent className="p-6 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={typeColors[template.template_type] || 'bg-gray-500/20 text-gray-400'}>
                              {template.template_type?.replace(/_/g, ' ')}
                            </Badge>
                            <Badge className={statusColors[template.status]}>
                              {template.status}
                            </Badge>
                            {template.version > 1 && (
                              <Badge variant="outline" className="border-purple-500/30 text-purple-400">
                                v{template.version}
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-semibold text-white text-lg mb-1 line-clamp-2">
                            {template.name}
                          </h3>
                          {template.description && (
                            <p className="text-sm text-gray-400 line-clamp-2">{template.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-gray-400">
                          <FileText className="w-4 h-4" />
                          <span>{template.sections?.length || 0} sections</span>
                          {template.usage_count > 0 && (
                            <>
                              <span className="text-gray-600">•</span>
                              <span>Used {template.usage_count} times</span>
                            </>
                          )}
                        </div>
                        {template.updated_date && (
                          <div className="text-xs text-gray-500">
                            Updated {format(new Date(template.updated_date), 'MMM d, yyyy')}
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 pt-2">
                        {template.status === 'active' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedTemplateForGeneration(template.id);
                              setDocumentGeneratorOpen(true);
                            }}
                            className="flex-1 border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                          >
                            <FileText className="w-4 h-4 mr-1" />
                            Use
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedTemplate(template);
                            setBuilderOpen(true);
                          }}
                          className="flex-1 border-[#2d3748] text-gray-300 hover:bg-emerald-500/10 hover:text-emerald-500"
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => duplicateMutation.mutate(template)}
                          className="border-[#2d3748] text-gray-300 hover:bg-blue-500/10 hover:text-blue-500"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        {template.status !== 'archived' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => archiveMutation.mutate(template.id)}
                            className="border-[#2d3748] text-gray-300 hover:bg-amber-500/10 hover:text-amber-500"
                          >
                            <Archive className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (confirm('Delete this template?')) {
                              deleteMutation.mutate(template.id);
                            }
                          }}
                          className="border-[#2d3748] text-gray-300 hover:bg-red-500/10 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="generated" className="space-y-4">
            {generatedDocs.length === 0 ? (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardContent className="p-12 text-center">
                  <Mail className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No generated documents yet</h3>
                  <p className="text-gray-400">Documents created from templates will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {generatedDocs.map((doc) => (
                  <Card key={doc.id} className="bg-[#151b23] border-[#2d3748]">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1">{doc.document_title}</h3>
                          <p className="text-sm text-gray-400">From: {doc.template_name}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge className={statusColors[doc.status]}>
                              {doc.status}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {format(new Date(doc.created_date), 'MMM d, yyyy')}
                            </span>
                          </div>
                        </div>
                        {doc.file_url && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(doc.file_url, '_blank')}
                            className="border-[#2d3748] text-gray-300"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {builderOpen && (
        <TemplateBuilder
          isOpen={builderOpen}
          onClose={() => {
            setBuilderOpen(false);
            setSelectedTemplate(null);
          }}
          template={selectedTemplate}
        />
      )}

      {contentBlockLibraryOpen && (
        <ContentBlockLibrary
          isOpen={contentBlockLibraryOpen}
          onClose={() => setContentBlockLibraryOpen(false)}
        />
      )}

      {documentGeneratorOpen && (
        <DocumentGenerator
          isOpen={documentGeneratorOpen}
          onClose={() => {
            setDocumentGeneratorOpen(false);
            setSelectedTemplateForGeneration(null);
          }}
          templateId={selectedTemplateForGeneration}
        />
      )}
    </div>
  );
}
