import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, FileText, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

export default function TemplateVersionHistory({ isOpen, onClose, templateId, onSelectVersion }) {
  const { data: allTemplates = [] } = useQuery({
    queryKey: ['templates'],
    queryFn: () => dataClient.entities.InspectionTemplate.list('-version'),
  });

  // Get the main template
  const mainTemplate = allTemplates.find(t => t.id === templateId);
  
  // Get all versions (including the main one and its versions)
  const versions = allTemplates.filter(t => 
    t.id === templateId || t.parent_template_id === templateId
  ).sort((a, b) => (b.version || 1) - (a.version || 1));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
        <DialogHeader>
          <DialogTitle className="text-white">Version History</DialogTitle>
          <p className="text-sm text-gray-400">{mainTemplate?.name}</p>
        </DialogHeader>

        <div className="space-y-3">
          {versions.map((version, idx) => (
            <Card 
              key={version.id}
              className={`bg-[#1a2128] border-[#2d3748] ${
                version.is_active ? 'border-emerald-500/30' : ''
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-emerald-500/20 text-emerald-500">
                        Version {version.version || 1}
                      </Badge>
                      {version.is_active && (
                        <Badge className="bg-green-500/20 text-green-500">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      )}
                      {idx === 0 && (
                        <Badge className="bg-blue-500/20 text-blue-500">
                          Latest
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Clock className="w-4 h-4" />
                        <span>{format(new Date(version.created_date), 'MMM d, yyyy h:mm a')}</span>
                      </div>
                      
                      {version.version_notes && (
                        <div className="flex items-start gap-2 text-gray-300">
                          <FileText className="w-4 h-4 mt-0.5 text-gray-500" />
                          <span>{version.version_notes}</span>
                        </div>
                      )}

                      <div className="text-xs text-gray-500 mt-2">
                        {version.areas?.length || 0} areas • {version.areas?.reduce((sum, a) => sum + (a.items?.length || 0), 0)} items
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => onSelectVersion(version)}
                    variant="outline"
                    size="sm"
                    className="border-emerald-500/30 text-emerald-500"
                  >
                    View
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {versions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-2 text-gray-600" />
              <p>No version history available</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}