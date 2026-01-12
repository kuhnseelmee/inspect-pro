import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, 
  Download, 
  Trash2, 
  Eye, 
  Plus,
  FileImage,
  FileVideo,
  Calendar,
  User,
  Search,
  X,
  Filter,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import DocumentUploader from './DocumentUploader';
import AIDocumentAnalysis from './AIDocumentAnalysis';

export default function DocumentList({ 
  relatedEntityType, 
  relatedEntityId,
  user,
  title = 'Documents'
}) {
  const [showUploader, setShowUploader] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterExpiry, setFilterExpiry] = useState('all');
  const queryClient = useQueryClient();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents', relatedEntityType, relatedEntityId],
    queryFn: async () => {
      const allDocs = await dataClient.entities.Document.list('-uploaded_at');
      return allDocs.filter(d => 
        d.related_entity_type === relatedEntityType && 
        d.related_entity_id === relatedEntityId
      );
    },
    enabled: !!relatedEntityId,
    initialData: []
  });

  const deleteMutation = useMutation({
    mutationFn: (documentId) => dataClient.entities.Document.delete(documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', relatedEntityType, relatedEntityId] });
      toast.success('Document deleted');
    },
    onError: (error) => {
      toast.error('Failed to delete: ' + error.message);
    }
  });

  const handleDelete = (doc) => {
    if (window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) {
      deleteMutation.mutate(doc.id);
    }
  };

  const getFileIcon = (fileType) => {
    if (fileType?.startsWith('image/')) return FileImage;
    if (fileType?.startsWith('video/')) return FileVideo;
    return FileText;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown size';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate) return null;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) {
      return { status: 'expired', color: 'bg-red-500/10 text-red-500', label: 'EXPIRED' };
    } else if (daysUntilExpiry <= 7) {
      return { status: 'expiring_soon', color: 'bg-orange-500/10 text-orange-500', label: `${daysUntilExpiry}d left` };
    } else if (daysUntilExpiry <= 30) {
      return { status: 'expiring_soon', color: 'bg-amber-500/10 text-amber-500', label: `${daysUntilExpiry}d left` };
    }
    return { status: 'valid', color: 'bg-green-500/10 text-green-500', label: 'Valid' };
  };

  const typeColors = {
    certification: 'bg-blue-500/10 text-blue-500',
    contract: 'bg-purple-500/10 text-purple-500',
    insurance: 'bg-emerald-500/10 text-emerald-500',
    identification: 'bg-amber-500/10 text-amber-500',
    license: 'bg-cyan-500/10 text-cyan-500',
    policy: 'bg-pink-500/10 text-pink-500',
    compliance: 'bg-green-500/10 text-green-500',
    other: 'bg-gray-500/10 text-gray-500'
  };

  // Filter documents
  const filteredDocuments = documents.filter(doc => {
    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const matchesTitle = doc.title?.toLowerCase().includes(search);
      const matchesType = doc.document_type?.toLowerCase().includes(search);
      const matchesFileName = doc.file_name?.toLowerCase().includes(search);
      const matchesDescription = doc.description?.toLowerCase().includes(search);
      const matchesTags = doc.tags?.some(tag => tag.toLowerCase().includes(search));
      
      if (!matchesTitle && !matchesType && !matchesFileName && !matchesDescription && !matchesTags) {
        return false;
      }
    }
    
    // Type filter
    if (filterType !== 'all' && doc.document_type !== filterType) {
      return false;
    }
    
    // Expiry filter
    if (filterExpiry !== 'all') {
      if (!doc.expiry_date && filterExpiry !== 'no_expiry') {
        return false;
      }
      
      if (doc.expiry_date) {
        const expiryStatus = getExpiryStatus(doc.expiry_date);
        if (filterExpiry === 'expired' && expiryStatus?.status !== 'expired') return false;
        if (filterExpiry === 'expiring_soon' && expiryStatus?.status !== 'expiring_soon') return false;
        if (filterExpiry === 'valid' && expiryStatus?.status !== 'valid') return false;
        if (filterExpiry === 'no_expiry') return false;
      }
    }
    
    return true;
  });

  const hasActiveFilters = searchTerm || filterType !== 'all' || filterExpiry !== 'all';

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              {title} ({documents.length})
            </CardTitle>
            {user?.role === 'admin' && (
              <Button
                onClick={() => setShowUploader(true)}
                size="sm"
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                <Plus className="w-4 h-4 mr-1" />
                Upload
              </Button>
            )}
          </div>
          
          {documents.length > 0 && (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, type, or tags..."
                  className="pl-10 bg-[#1a2128] border-[#2d3748] text-white placeholder:text-gray-500"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-40 bg-[#1a2128] border-[#2d3748] text-white">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="certification">Certification</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="insurance">Insurance</SelectItem>
                      <SelectItem value="identification">ID</SelectItem>
                      <SelectItem value="license">License</SelectItem>
                      <SelectItem value="policy">Policy</SelectItem>
                      <SelectItem value="compliance">Compliance</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Select value={filterExpiry} onValueChange={setFilterExpiry}>
                  <SelectTrigger className="w-44 bg-[#1a2128] border-[#2d3748] text-white">
                    <SelectValue placeholder="Expiry Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Documents</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="expiring_soon">Expiring Soon (≤30d)</SelectItem>
                    <SelectItem value="valid">Valid (&gt;30d)</SelectItem>
                    <SelectItem value="no_expiry">No Expiry Date</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-[#1a2128] rounded-lg animate-pulse" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No documents uploaded yet</p>
            {user?.role === 'admin' && (
              <Button
                onClick={() => setShowUploader(true)}
                variant="outline"
                size="sm"
                className="mt-4 border-emerald-500/30 text-emerald-500"
              >
                <Plus className="w-4 h-4 mr-1" />
                Upload First Document
              </Button>
            )}
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No documents match your filters</p>
            <Button
              onClick={() => {
                setSearchTerm('');
                setFilterType('all');
                setFilterExpiry('all');
              }}
              variant="outline"
              size="sm"
              className="mt-4 border-[#2d3748] text-gray-400"
            >
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDocuments.map((doc) => {
              const FileIcon = getFileIcon(doc.file_type);
              const expiryStatus = getExpiryStatus(doc.expiry_date);
              
              return (
                <div 
                  key={doc.id}
                  className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-emerald-500/30 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-emerald-500/10 rounded-lg">
                      <FileIcon className="w-5 h-5 text-emerald-500" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-white truncate">{doc.title}</h4>
                          <p className="text-xs text-gray-500">{doc.file_name}</p>
                        </div>
                        <div className="flex flex-wrap gap-1 shrink-0">
                          <Badge className={`${typeColors[doc.document_type]} text-xs`}>
                            {doc.document_type}
                          </Badge>
                          {expiryStatus && (
                            <Badge className={`${expiryStatus.color} text-xs flex items-center gap-1`}>
                              {expiryStatus.status === 'expired' && <AlertTriangle className="w-3 h-3" />}
                              {expiryStatus.label}
                            </Badge>
                          )}
                          {doc.ai_enabled && (
                            <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                              <Sparkles className="w-3 h-3 mr-1" />
                              AI
                            </Badge>
                          )}
                        </div>
                      </div>

                      {doc.description && (
                        <p className="text-sm text-gray-400 mb-2 line-clamp-2">{doc.description}</p>
                      )}

                      {doc.tags && doc.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {doc.tags.map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {doc.uploaded_by || 'Unknown'}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(doc.uploaded_at || doc.created_date), 'MMM d, yyyy')}
                        </div>
                        <span>{formatFileSize(doc.file_size)}</span>
                        {doc.expiry_date && !expiryStatus && (
                          <span>Expires: {format(new Date(doc.expiry_date), 'MMM d, yyyy')}</span>
                        )}
                      </div>

                      <div className="flex gap-2 mt-3">
                        <a 
                          href={doc.file_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex-1"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                        </a>
                        <a 
                          href={doc.file_url} 
                          download={doc.file_name}
                          className="flex-1"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full border-[#2d3748] text-gray-300"
                          >
                            <Download className="w-3 h-3 mr-1" />
                            Download
                          </Button>
                        </a>
                        {user?.role === 'admin' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(doc)}
                            disabled={deleteMutation.isPending}
                            className="border-red-500/30 text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      <DocumentUploader
        relatedEntityType={relatedEntityType}
        relatedEntityId={relatedEntityId}
        isOpen={showUploader}
        onClose={() => setShowUploader(false)}
        user={user}
      />
    </Card>
  );
}