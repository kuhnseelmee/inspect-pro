import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import MobileDialog from '@/components/mobile/MobileDialog';
import MobileSelect from '@/components/mobile/MobileSelect';
import { MobileDatePicker } from '@/components/mobile/MobileDateTimePicker';
import EnhancedTagInput from './EnhancedTagInput';
import { isSupabaseStorageConfigured, uploadFileToSupabaseStorage } from '@/utils/supabaseStorage';
import { Loader2, Upload, X, Sparkles, Check } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

export default function DocumentUploadDialog({ isOpen, onClose, relatedEntity, relatedEntityId }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    document_type: 'other',
    related_entity_type: relatedEntity || 'none',
    related_entity_id: relatedEntityId || '',
    expiry_date: '',
    issue_date: '',
    access_level: 'admin_only',
    tags: [],
  });
  const [tagInput, setTagInput] = useState('');
  const aiFeaturesEnabled = dataClient.isFunctionAvailable('documentIntelligence');
  const [enableAIExtraction, setEnableAIExtraction] = useState(aiFeaturesEnabled);
  const [uploadedFileUrl, setUploadedFileUrl] = useState(null);
  const documentsEnabled = dataClient.isEntityMapped('Document');
  const supabaseStorageReady = isSupabaseStorageConfigured();
  const canUpload = supabaseStorageReady;

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    enabled: formData.related_entity_type === 'Property',
  });

  const { data: workOrders = [] } = useQuery({
    queryKey: ['work-orders'],
    queryFn: () => dataClient.entities.WorkOrder.list(),
    enabled: formData.related_entity_type === 'WorkOrder',
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: () => dataClient.entities.Staff.list(),
    enabled: formData.related_entity_type === 'Staff',
  });

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataClient.entities.Participant.list(),
    enabled: formData.related_entity_type === 'Participant',
  });



  const resetForm = () => {
    setSelectedFile(null);
    setFormData({
      title: '',
      description: '',
      document_type: 'other',
      related_entity_type: relatedEntity || 'none',
      related_entity_id: relatedEntityId || '',
      expiry_date: '',
      issue_date: '',
      access_level: 'admin_only',
      tags: [],
    });
    setTagInput('');
    setUploadedFileUrl(null);
  };

  const handleFileSelect = async (e) => {
    if (!canUpload) {
      toast.error('Set SUPABASE_STORAGE_BUCKET to enable uploads.');
      return;
    }
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    if (!formData.title) {
      setFormData({ ...formData, title: file.name });
    }

    // Upload file immediately for AI tag suggestions
    if (aiFeaturesEnabled && file.type.includes('pdf')) {
      try {
        const { file_url } = await dataClient.integrations.Core.UploadFile({ file });
        setUploadedFileUrl(file_url);
      } catch (error) {
        console.error('Failed to upload file for preview:', error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canUpload) {
      toast.error('Set SUPABASE_STORAGE_BUCKET to enable uploads.');
      return;
    }
    if (!selectedFile) {
      toast.error('Please select a file');
      return;
    }

    setUploading(true);
    try {
      if (!documentsEnabled) {
        await uploadFileToSupabaseStorage({ file: selectedFile });
        toast.success('Document uploaded to Supabase storage. Document records are not available locally yet.');
        onClose();
        resetForm();
        return;
      }
      if (!user) {
        throw new Error('User not available');
      }
      // Use already uploaded file URL or upload now
      const file_url = uploadedFileUrl || (await dataClient.integrations.Core.UploadFile({ file: selectedFile })).file_url;

      // Create document record
      const docData = {
        ...formData,
        related_entity_type: formData.related_entity_type === 'none' ? undefined : formData.related_entity_type,
        related_entity_id: formData.related_entity_type === 'none' ? undefined : formData.related_entity_id,
        file_url,
        file_name: selectedFile.name,
        file_size: selectedFile.size,
        file_type: selectedFile.type,
        uploaded_by: user.email,
        uploaded_at: new Date().toISOString(),
        ai_enabled: enableAIExtraction,
        ai_analysis: enableAIExtraction ? {
          status: 'pending',
          started_at: new Date().toISOString()
        } : undefined
      };

      const doc = await dataClient.entities.Document.create(docData);

      // Trigger AI intelligence and entity extraction if enabled
      if (aiFeaturesEnabled && enableAIExtraction && selectedFile.type.includes('pdf')) {
        // Run document intelligence (classification + key info + tags)
        dataClient.functions.invoke('documentIntelligence', {
          document_id: doc.id
        }).catch(err => console.error('Document intelligence failed:', err));
        
        // Run entity extraction in parallel
        dataClient.functions.invoke('extractEntities', {
          document_id: doc.id,
          file_url
        }).then(() => {
          // Link extracted entities after extraction completes
          dataClient.functions.invoke('linkExtractedEntities', {
            document_id: doc.id
          }).catch(err => console.error('Entity linking failed:', err));
        }).catch(err => console.error('Entity extraction failed:', err));
      }

      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document uploaded' + (enableAIExtraction ? ' - AI analysis started' : ''));
      onClose();
      resetForm();
    } catch (error) {
      toast.error('Failed to upload: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const getEntityOptions = () => {
    if (formData.related_entity_type === 'Property') {
      return properties.map(p => ({
        value: p.id,
        label: p.name || p.address || `Property ${p.id}`,
      }));
    }
    if (formData.related_entity_type === 'WorkOrder') {
      return workOrders.map(w => ({
        value: w.id,
        label: w.work_order_number || w.title || `WO-${w.id}`,
      }));
    }
    if (formData.related_entity_type === 'Staff') {
      return staff.map(s => ({
        value: s.id,
        label: s.staff_name || s.email || `Staff ${s.id}`,
      }));
    }
    if (formData.related_entity_type === 'Participant') {
      return participants.map(p => ({
        value: p.id,
        label: `${p.first_name} ${p.last_name}${p.ndis_number ? ` (${p.ndis_number})` : ''}`,
      }));
    }
    return [];
  };

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Upload Document">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File Upload */}
        {(!supabaseStorageReady || !documentsEnabled || !aiFeaturesEnabled) && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
            <p className="text-sm text-amber-200">
              {!supabaseStorageReady
                ? 'Set SUPABASE_STORAGE_BUCKET to enable uploads.'
                : !documentsEnabled
                ? 'Document records are not available locally yet. Uploads go to Supabase storage only.'
                : 'AI extraction is not available locally yet.'}
            </p>
          </div>
        )}

        <div>
          <label className="text-gray-300 text-sm font-medium block mb-2">
            File <span className="text-red-500">*</span>
          </label>
          <label className="block">
            <input
              type="file"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading || !canUpload}
            />
            <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all border-[#2d3748] hover:border-emerald-500/30 hover:bg-emerald-500/5">
              <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
              {selectedFile ? (
                <div>
                  <p className="text-sm text-white font-medium">{selectedFile.name}</p>
                  <p className="text-xs text-gray-500">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                </div>
              ) : (
                <p className="text-sm text-gray-400">Click to select file</p>
              )}
            </div>
          </label>
        </div>

        {/* AI Extraction Toggle */}
        {selectedFile?.type.includes('pdf') && (
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={enableAIExtraction}
                onChange={(e) => setEnableAIExtraction(e.target.checked)}
                className="w-4 h-4"
                disabled={!aiFeaturesEnabled}
              />
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-400 font-medium">
                Enable AI data extraction after upload
              </span>
            </label>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="text-gray-300 text-sm font-medium block mb-2">
            Title <span className="text-red-500">*</span>
          </label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
            placeholder="Document title"
            className="bg-[#1a2128] border-[#2d3748] text-white"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-gray-300 text-sm font-medium block mb-2">Description</label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description..."
            className="bg-[#1a2128] border-[#2d3748] text-white"
          />
        </div>

        {/* Document Type */}
        <MobileSelect
          label="Document Type"
          value={formData.document_type}
          onChange={(value) => setFormData({ ...formData, document_type: value })}
          options={[
            { value: 'certification', label: 'Certification' },
            { value: 'contract', label: 'Contract' },
            { value: 'insurance', label: 'Insurance' },
            { value: 'identification', label: 'Identification' },
            { value: 'license', label: 'License' },
            { value: 'policy', label: 'Policy' },
            { value: 'compliance', label: 'Compliance' },
            { value: 'other', label: 'Other' },
          ]}
          required
        />

        {/* Related Entity Type */}
        {!relatedEntity && (
          <MobileSelect
            label="Link to Entity"
            value={formData.related_entity_type}
            onChange={(value) => setFormData({ ...formData, related_entity_type: value === 'none' ? 'none' : value, related_entity_id: '' })}
            options={[
              { value: 'none', label: 'None' },
              { value: 'Participant', label: 'Participant' },
              { value: 'Property', label: 'Property' },
              { value: 'WorkOrder', label: 'Work Order' },
              { value: 'Staff', label: 'Staff/Contractor' },
              { value: 'Contract', label: 'Contract' },
              { value: 'Inspection', label: 'Inspection' },
            ]}
          />
        )}

        {/* Related Entity Selection */}
        {formData.related_entity_type && formData.related_entity_type !== 'none' && !relatedEntityId && (
          <MobileSelect
            label="Select Entity"
            value={formData.related_entity_id}
            onChange={(value) => setFormData({ ...formData, related_entity_id: value })}
            options={getEntityOptions()}
          />
        )}

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <MobileDatePicker
            label="Issue Date"
            value={formData.issue_date}
            onChange={(value) => setFormData({ ...formData, issue_date: value })}
          />
          <MobileDatePicker
            label="Expiry Date"
            value={formData.expiry_date}
            onChange={(value) => setFormData({ ...formData, expiry_date: value })}
          />
        </div>

        {/* Access Level */}
        <MobileSelect
          label="Access Level"
          value={formData.access_level}
          onChange={(value) => setFormData({ ...formData, access_level: value })}
          options={[
            { value: 'admin_only', label: 'Admin Only' },
            { value: 'staff_and_admin', label: 'Staff & Admin' },
            { value: 'public', label: 'Public' },
          ]}
          required
        />

        {/* Enhanced Tag Input */}
        <EnhancedTagInput
          selectedTags={formData.tags}
          onTagsChange={(tags) => setFormData({ ...formData, tags })}
          documentType={formData.document_type}
          fileUrl={uploadedFileUrl}
          title={formData.title}
          description={formData.description}
          showAISuggestions={aiFeaturesEnabled && enableAIExtraction && !!selectedFile}
        />

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={uploading || !canUpload}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {uploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Upload
          </Button>
        </div>
      </form>
    </MobileDialog>
  );
}
