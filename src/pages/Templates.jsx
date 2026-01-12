import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { canManageTemplates, isAdmin } from '../components/utils/permissions';
import { 
  ClipboardList, 
  Plus, 
  Search,
  Pencil,
  Trash2,
  FileText,
  History
} from 'lucide-react';
import { toast } from 'sonner';
import TemplateFormDialog from '../components/templates/TemplateFormDialog';
import TemplateVersionHistory from '../components/templates/TemplateVersionHistory';

export default function Templates() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [versionHistoryTemplate, setVersionHistoryTemplate] = useState(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['templates'],
    queryFn: () => dataClient.entities.InspectionTemplate.list('-created_date'),
    initialData: [],
    enabled: canManageTemplates(user),
  });

  // Access control - only admins can manage templates
  if (user && !canManageTemplates(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <ClipboardList className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Admin Access Required</h3>
              <p className="text-gray-400">Only administrators can manage inspection templates.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.InspectionTemplate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      toast.success('Template deleted successfully');
    },
    onError: (error) => {
      console.error('Failed to delete template:', error);
      toast.error('Failed to delete template: ' + error.message);
    }
  });

  const filteredTemplates = templates.filter(template =>
    template.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.inspection_type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const typeColors = {
    entry: 'bg-emerald-500/10 text-emerald-500',
    exit: 'bg-blue-500/10 text-blue-500',
    routine: 'bg-purple-500/10 text-purple-500',
    incident: 'bg-red-500/10 text-red-500',
    compliance: 'bg-amber-500/10 text-amber-500'
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Inspection Templates</h1>
            <p className="text-gray-400">Create and manage inspection checklists</p>
            </div>
            {user?.user_metadata?.role === 'admin' && (
            <Button 
              onClick={() => {
                setSelectedTemplate(null);
                setIsDialogOpen(true);
              }}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
            )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[#151b23] border-[#2d3748] text-white placeholder:text-gray-500 focus:border-emerald-500"
          />
        </div>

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
              <ClipboardList className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                {searchTerm ? 'No templates found' : 'No templates yet'}
              </h3>
              <p className="text-gray-400 mb-6">
                {searchTerm 
                  ? 'Try adjusting your search terms'
                  : 'Create your first inspection template to get started'
                }
              </p>
              {!searchTerm && (
                <Button 
                  onClick={() => setIsDialogOpen(true)}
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
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <Badge className={`${typeColors[template.inspection_type]} text-xs mb-2`}>
                        {template.inspection_type}
                      </Badge>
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
                      <span>{template.areas?.length || 0} areas</span>
                      <span className="text-gray-600">•</span>
                      <span>
                        {template.areas?.reduce((sum, area) => sum + (area.items?.length || 0), 0) || 0} items
                      </span>
                    </div>
                    {!template.is_active && (
                      <Badge variant="outline" className="text-xs border-gray-600 text-gray-500">
                        Inactive
                      </Badge>
                    )}
                  </div>

            {isAdmin(user) && (
                    <div className="flex gap-2 pt-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedTemplate(template);
                          setIsDialogOpen(true);
                        }}
                        className="flex-1 border-[#2d3748] text-gray-300 hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/30"
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setVersionHistoryTemplate(template.id)}
                        className="border-[#2d3748] text-gray-300 hover:bg-purple-500/10 hover:text-purple-500 hover:border-purple-500/30"
                      >
                        <History className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this template?')) {
                            deleteMutation.mutate(template.id);
                          }
                        }}
                        className="border-[#2d3748] text-gray-300 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <TemplateFormDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setSelectedTemplate(null);
        }}
        template={selectedTemplate}
      />

      {versionHistoryTemplate && (
        <TemplateVersionHistory
          isOpen={!!versionHistoryTemplate}
          onClose={() => setVersionHistoryTemplate(null)}
          templateId={versionHistoryTemplate}
          onSelectVersion={(version) => {
            setSelectedTemplate(version);
            setVersionHistoryTemplate(null);
            setIsDialogOpen(true);
          }}
        />
      )}
    </div>
  );
}