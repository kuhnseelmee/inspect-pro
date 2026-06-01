import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { isSupabaseStorageConfigured, uploadFileToSupabaseStorage } from '@/utils/supabaseStorage';
import { Upload, Loader2, FileText, X } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentUploader({ 
  relatedEntityType, 
  relatedEntityId,
  isOpen,
  onClose,
  user 
}) {
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    document_type: 'other',
    tags: [],
    file: null
  });
  const [newTag, setNewTag] = useState('');
  const queryClient = useQueryClient();
  const documentsEnabled = dataClient.isEntityMapped('Document');
  const processingEnabled = dataClient.isFunctionAvailable('processNDISDocument');
  const supabaseStorageReady = isSupabaseStorageConfigured();
  const canUpload = supabaseStorageReady;
  const ragProxyEnabled = Boolean(import.meta.env.VITE_RAG_PROXY_URL);

  const documentTypes = [
    { value: 'ndis_plan', label: 'NDIS Plan' },
    { value: 'service_agreement', label: 'Service Agreement' },
    { value: 'welcome_pack', label: 'Welcome Pack' },
    { value: 'support_schedule', label: 'Support Schedule' },
    { value: 'incident', label: 'Incident Report' },
    { value: 'certification', label: 'Certification' },
    { value: 'contract', label: 'Contract' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'identification', label: 'Identification' },
    { value: 'license', label: 'License' },
    { value: 'policy', label: 'Policy' },
    { value: 'compliance', label: 'Compliance' },
    { value: 'other', label: 'Other' }
  ];

  const handleFileChange = (e) => {
    if (!canUpload) {
      toast.error('Set SUPABASE_STORAGE_BUCKET to enable uploads.');
      return;
    }
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ 
        ...prev, 
        file,
        title: prev.title || file.name 
      }));
    }
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, newTag.trim()] }));
      setNewTag('');
    }
  };

  const removeTag = (tag) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const handleUpload = async () => {
    if (!canUpload) {
      toast.error('Set SUPABASE_STORAGE_BUCKET to enable uploads.');
      return;
    }
    if (!formData.file || !formData.title) {
      toast.error('Please select a file and enter a title');
      return;
    }

    setUploading(true);
    try {
      if (!documentsEnabled) {
        await uploadFileToSupabaseStorage({ file: formData.file });
        toast.success('Document uploaded to Supabase storage. Document records are not available locally yet.');
      } else {
        // Upload file
        const { file_url } = await dataClient.integrations.Core.UploadFile({ 
          file: formData.file 
        });

        // Create document record
        const newDocument = await dataClient.entities.Document.create({
          related_entity_type: relatedEntityType,
          related_entity_id: relatedEntityId,
          document_type: formData.document_type,
          title: formData.title,
          description: formData.description,
          tags: formData.tags,
          file_url: file_url,
          file_name: formData.file.name,
          file_size: formData.file.size,
          file_type: formData.file.type,
          uploaded_by: user?.email,
          uploaded_at: new Date().toISOString(),
          access_level: 'admin_only'
        });

        if (ragProxyEnabled) {
          dataClient.functions.invoke('ragIngestDocument', {
            document_id: newDocument.id,
            file_url,
            file_name: formData.file.name,
            document_meta: {
              title: newDocument.title,
              document_type: newDocument.document_type,
              uploaded_by: newDocument.uploaded_by,
              created_date: newDocument.created_date || newDocument.uploaded_at,
              related_entity_type: newDocument.related_entity_type,
              related_entity_id: newDocument.related_entity_id,
            },
          }).catch((err) => {
            console.error('RAG ingestion failed:', err);
            toast.error('RAG indexing failed: ' + err.message);
          });
        }

        queryClient.invalidateQueries({ queryKey: ['documents', relatedEntityType, relatedEntityId] });
        toast.success('Document uploaded successfully');

        // Auto-trigger processing for NDIS documents
        const ndisTypes = ['ndis_plan', 'service_agreement', 'welcome_pack', 'support_schedule', 'incident'];
        if (processingEnabled && ndisTypes.includes(formData.document_type)) {
          toast.info('Processing document in background...');
          try {
            await dataClient.functions.invoke('processNDISDocument', { 
              document_id: newDocument.id 
            });
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success('Document processed successfully');
          } catch (processError) {
            console.error('Auto-processing failed:', processError);
            toast.warning('Document uploaded but processing failed');
          }
        }
      }
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        document_type: 'other',
        tags: [],
        file: null
      });
      setNewTag('');
      onClose();
    } catch (error) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-500" />
            Upload Document
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {(!supabaseStorageReady || !documentsEnabled || !processingEnabled) && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
              <p className="text-sm text-amber-200">
                {!supabaseStorageReady
                  ? 'Set SUPABASE_STORAGE_BUCKET to enable uploads.'
                  : !documentsEnabled
                  ? 'Document records are not available locally yet. Uploads go to Supabase storage only.'
                  : 'NDIS document processing is not available locally yet.'}
              </p>
            </div>
          )}
          <div>
            <Label className="text-gray-300">File</Label>
            <div className="mt-1">
              <label className="block">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={uploading || !canUpload}
                />
                <div className="border-2 border-dashed border-[#2d3748] rounded-lg p-6 text-center cursor-pointer hover:border-emerald-500/30 transition-all">
                  {formData.file ? (
                    <div className="flex items-center justify-center gap-2 text-emerald-500">
                      <FileText className="w-5 h-5" />
                      <span className="text-sm">{formData.file.name}</span>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">Click to select file</p>
                    </>
                  )}
                </div>
              </label>
            </div>
          </div>

          <div>
            <Label className="text-gray-300">Document Type</Label>
            <Select
              value={formData.document_type}
              onValueChange={(value) => setFormData(prev => ({ ...prev, document_type: value }))}
              disabled={!canUpload}
            >
              <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                {documentTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-gray-300">Title</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Document title..."
              className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              disabled={!canUpload}
            />
          </div>

          <div>
            <Label className="text-gray-300">Description (optional)</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Additional details..."
              className="bg-[#1a2128] border-[#2d3748] text-white mt-1 min-h-20"
              disabled={!canUpload}
            />
          </div>

          <div>
            <Label className="text-gray-300">Tags (optional)</Label>
            <div className="flex gap-2 mt-1">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="e.g., lease, insurance..."
                className="bg-[#1a2128] border-[#2d3748] text-white"
                disabled={!canUpload}
              />
              <Button 
                type="button" 
                onClick={addTag} 
                variant="outline" 
                className="border-emerald-500/30 text-emerald-500 shrink-0"
                disabled={!canUpload}
              >
                Add
              </Button>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map((tag, idx) => (
                  <Badge key={idx} className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">
                    {tag}
                    <X 
                      className="w-3 h-3 ml-1 cursor-pointer" 
                      onClick={() => removeTag(tag)} 
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={uploading}
              className="border-[#2d3748] text-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={uploading || !canUpload || !formData.file || !formData.title}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
