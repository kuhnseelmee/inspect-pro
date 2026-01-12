import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Download, 
  Edit, 
  Trash2,
  Calendar,
  User,
  Building2,
  Tag,
  Eye,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';
import AIDocumentSuggestions from './AIDocumentSuggestions';

export default function DocumentDetailsDialog({ 
  document, 
  onClose, 
  onEdit, 
  onDelete,
  showAISuggestions = false 
}) {
  if (!document) return null;

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown size';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" />
            {document.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* AI Suggestions */}
          {showAISuggestions && document.ai_analysis?.status === 'completed' && (
            <AIDocumentSuggestions 
              document={document}
              onApplied={() => {
                // Refresh handled by mutations
              }}
            />
          )}

          {/* Document Details */}
          <div className="grid grid-cols-2 gap-4">
            <DetailItem label="Document Type" value={document.document_type} />
            <DetailItem label="File Name" value={document.file_name} />
            <DetailItem label="File Size" value={formatFileSize(document.file_size)} />
            <DetailItem 
              label="Uploaded By" 
              value={document.uploaded_by} 
              icon={User}
            />
            <DetailItem 
              label="Upload Date" 
              value={document.uploaded_at ? format(new Date(document.uploaded_at), 'PPP') : 'Unknown'}
              icon={Calendar}
            />
            {document.issue_date && (
              <DetailItem 
                label="Issue Date" 
                value={format(new Date(document.issue_date), 'PPP')}
                icon={Calendar}
              />
            )}
            {document.expiry_date && (
              <DetailItem 
                label="Expiry Date" 
                value={format(new Date(document.expiry_date), 'PPP')}
                icon={Calendar}
              />
            )}
            {document.related_entity_type && (
              <DetailItem 
                label="Related Entity" 
                value={`${document.related_entity_type}: ${document.related_entity_id}`}
                icon={Building2}
              />
            )}
          </div>

          {document.description && (
            <div>
              <label className="text-sm text-gray-400 block mb-2">Description:</label>
              <p className="text-sm text-gray-300 p-3 bg-[#1a2128] rounded">{document.description}</p>
            </div>
          )}

          {document.tags && document.tags.length > 0 && (
            <div>
              <label className="text-sm text-gray-400 block mb-2 flex items-center gap-1">
                <Tag className="w-3 h-3" />
                Tags:
              </label>
              <div className="flex flex-wrap gap-2">
                {document.tags.map((tag, idx) => (
                  <Badge key={idx} variant="outline" className="border-[#2d3748] text-gray-300">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {document.ai_enabled && (
            <Badge className="bg-purple-500/20 text-purple-400">
              <Sparkles className="w-3 h-3 mr-1" />
              AI Processing Enabled
            </Badge>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t border-[#2d3748]">
            <a 
              href={document.file_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex-1"
            >
              <Button
                variant="outline"
                className="w-full border-emerald-500/30 text-emerald-500"
              >
                <Eye className="w-4 h-4 mr-2" />
                View Document
              </Button>
            </a>
            <a 
              href={document.file_url} 
              download={document.file_name}
              className="flex-1"
            >
              <Button
                variant="outline"
                className="w-full border-blue-500/30 text-blue-400"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </a>
            {onEdit && (
              <Button
                variant="outline"
                onClick={() => onEdit(document)}
                className="border-purple-500/30 text-purple-400"
              >
                <Edit className="w-4 h-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="outline"
                onClick={() => onDelete(document.id)}
                className="border-red-500/30 text-red-400"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailItem({ label, value, icon: Icon }) {
  return (
    <div>
      <label className="text-xs text-gray-400 block mb-1 flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3" />}
        {label}
      </label>
      <p className="text-sm text-white capitalize">{value || 'N/A'}</p>
    </div>
  );
}