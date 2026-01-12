import React from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { History, Calendar, User, Eye, Download, FileText } from 'lucide-react';
import { format } from 'date-fns';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function DocumentVersionHistory({ document, isOpen, onClose }) {
  const { data: allDocuments = [], isLoading } = useQuery({
    queryKey: ['all-documents'],
    queryFn: () => dataClient.entities.Document.list('-uploaded_at'),
    enabled: isOpen,
  });

  // Find all versions of this document
  const versions = allDocuments.filter(doc => {
    // Include current document and all that replace it or are replaced by it
    return doc.id === document.id || 
           doc.replaces_document_id === document.id ||
           document.replaces_document_id === doc.id ||
           (doc.title === document.title && doc.related_entity_id === document.related_entity_id);
  }).sort((a, b) => (b.version || 1) - (a.version || 1));

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Version History">
      <div className="space-y-4">
        {/* Current Document Info */}
        <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <History className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-white">{document.title}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Badge className="bg-amber-500/20 text-amber-400">
              Current Version: {document.version || 1}
            </Badge>
          </div>
        </div>

        {/* Version List */}
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto"></div>
          </div>
        ) : versions.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No version history found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {versions.map((ver, index) => (
              <div
                key={ver.id}
                className={`bg-[#1a2128] border rounded-lg p-4 ${
                  ver.id === document.id ? 'border-emerald-500/50' : 'border-[#2d3748]'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Badge className={
                      ver.id === document.id
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-[#2d3748] text-gray-400'
                    }>
                      Version {ver.version || 1}
                    </Badge>
                    {ver.id === document.id && (
                      <Badge className="bg-blue-500/20 text-blue-400">Current</Badge>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">
                    {index === 0 ? 'Latest' : `${index} version${index > 1 ? 's' : ''} ago`}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-gray-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    <span>{format(new Date(ver.uploaded_at || ver.created_date), 'MMM d, yyyy h:mm a')}</span>
                  </div>
                  {ver.uploaded_by && (
                    <div className="flex items-center gap-2">
                      <User className="w-3 h-3" />
                      <span>{ver.uploaded_by}</span>
                    </div>
                  )}
                  {ver.version_notes && (
                    <div className="mt-2 pt-2 border-t border-[#2d3748]">
                      <p className="text-xs text-gray-300">{ver.version_notes}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.open(ver.file_url, '_blank')}
                    className="text-blue-500 hover:text-blue-400"
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    View
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = ver.file_url;
                      a.download = ver.file_name || 'document';
                      a.click();
                    }}
                    className="text-emerald-500 hover:text-emerald-400"
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end pt-4 border-t border-[#2d3748]">
          <Button onClick={onClose} className="bg-emerald-500 hover:bg-emerald-600">
            Close
          </Button>
        </div>
      </div>
    </MobileDialog>
  );
}