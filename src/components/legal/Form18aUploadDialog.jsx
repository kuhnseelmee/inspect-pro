import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, Upload, FileText, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';
import { isSupabaseStorageConfigured, uploadFileToSupabaseStorage } from '@/utils/supabaseStorage';

export default function Form18aUploadDialog({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractionResult, setExtractionResult] = useState(null);
  const documentsEnabled = dataClient.isEntityMapped('Document');
  const extractionEnabled = dataClient.isFunctionAvailable('extractForm18a');
  const supabaseStorageReady = isSupabaseStorageConfigured();
  const canUpload = supabaseStorageReady;

  const handleFileSelect = (e) => {
    if (!canUpload) {
      toast.error('Set SUPABASE_STORAGE_BUCKET to enable uploads.');
      return;
    }
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Only PDF files are supported');
        return;
      }
      setSelectedFile(file);
      setExtractionResult(null);
    }
  };

  const handleUploadAndExtract = async () => {
    if (!canUpload) {
      toast.error('Set SUPABASE_STORAGE_BUCKET to enable uploads.');
      return;
    }
    if (!selectedFile) {
      toast.error('Please select a file');
      return;
    }

    console.log('Starting upload and extraction process...');
    setUploading(true);
    
    try {
      if (!documentsEnabled) {
        await uploadFileToSupabaseStorage({ file: selectedFile });
        toast.success('Form 18a uploaded to Supabase storage.');
        setUploading(false);
        setExtractionResult({
          success: false,
          error: 'Upload complete. Document records are not available locally yet.'
        });
        return;
      }

      // 1. Upload file
      console.log('Uploading file:', selectedFile.name);
      const uploadResponse = await dataClient.integrations.Core.UploadFile({ file: selectedFile });
      console.log('Upload response:', uploadResponse);
      
      if (!uploadResponse?.file_url) {
        throw new Error('File upload failed - no file URL returned');
      }

      // 2. Create document record
      console.log('Creating document record...');
      const document = await dataClient.entities.Document.create({
        related_entity_type: 'GeneralTenancyAgreement',
        document_type: 'compliance',
        file_url: uploadResponse.file_url,
        file_name: selectedFile.name,
        file_type: selectedFile.type,
        file_size: selectedFile.size,
        title: `Form 18a - ${selectedFile.name}`,
        description: 'Queensland RTA General Tenancy Agreement (Form 18a)'
      });
      console.log('Document created:', document);

      if (!document?.id) {
        throw new Error('Document creation failed - no document ID returned');
      }

      toast.success('Document uploaded successfully');
      setUploading(false);
      if (!extractionEnabled) {
        setExtractionResult({
          success: false,
          error: 'Document uploaded. Extraction is not available locally yet.'
        });
        return;
      }

      setExtracting(true);

      // 3. Extract Form 18a data
      console.log('Invoking extractForm18a function with document_id:', document.id);
      const result = await dataClient.functions.invoke('extractForm18a', {
        document_id: document.id
      });
      console.log('Extraction result:', result);

      setExtracting(false);
      
      if (!result || !result.data) {
        throw new Error('Extraction function returned no data');
      }
      
      setExtractionResult(result.data);

      if (result.data.success) {
        if (result.data.requires_review) {
          toast.warning('Extraction complete - manual review recommended');
        } else {
          toast.success('Form 18a extracted successfully');
        }
      } else {
        toast.error('Extraction failed: ' + (result.data.error || 'Unknown error'));
      }

      queryClient.invalidateQueries({ queryKey: ['tenancy-agreements'] });
      queryClient.invalidateQueries({ queryKey: ['documents'] });

      // Close dialog after brief delay on success
      if (result.data.success && !result.data.requires_review) {
        setTimeout(() => {
          onClose();
          setSelectedFile(null);
          setExtractionResult(null);
        }, 2000);
      }

    } catch (error) {
      console.error('Upload/extraction error:', error);
      const errorMessage = error?.message || error?.toString() || 'Unknown error occurred';
      toast.error('Failed to process Form 18a: ' + errorMessage);
      setUploading(false);
      setExtracting(false);
      setExtractionResult({
        success: false,
        error: errorMessage
      });
    }
  };

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Upload Form 18a - General Tenancy Agreement">
      <div className="space-y-6">
        {(!supabaseStorageReady || !documentsEnabled || !extractionEnabled) && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
            <p className="text-sm text-amber-200">
              {!supabaseStorageReady
                ? 'Set SUPABASE_STORAGE_BUCKET to enable uploads.'
                : !documentsEnabled
                ? 'Document records are not available locally yet. Uploads go to Supabase storage only.'
                : 'Extraction is not available locally yet.'}
            </p>
          </div>
        )}
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-purple-400 mb-1">AI-Powered Extraction</p>
              <p className="text-xs text-gray-400">
                Upload a Queensland RTA Form 18a PDF. Our AI will automatically extract all tenancy details, 
                match the property, and validate compliance with RTA requirements.
              </p>
            </div>
          </div>
        </div>

        <div>
          <label className="text-gray-300 text-sm font-medium block mb-2">
            Form 18a PDF <span className="text-red-500">*</span>
          </label>
          <label className="block">
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading || extracting || !canUpload}
            />
            <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all border-[#2d3748] hover:border-purple-500/30 hover:bg-purple-500/5">
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="w-8 h-8 text-purple-500" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">{selectedFile.name}</p>
                    <p className="text-xs text-gray-400">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Click to select Form 18a PDF</p>
                  <p className="text-xs text-gray-500 mt-1">Queensland RTA General Tenancy Agreement</p>
                </>
              )}
            </div>
          </label>
        </div>

        {extractionResult && (
          <div className={`rounded-lg p-4 ${
            extractionResult.success 
              ? (extractionResult.requires_review 
                  ? 'bg-amber-500/10 border border-amber-500/30' 
                  : 'bg-emerald-500/10 border border-emerald-500/30')
              : 'bg-red-500/10 border border-red-500/30'
          }`}>
            <div className="flex items-start gap-3">
              {extractionResult.success ? (
                extractionResult.requires_review ? (
                  <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
                )
              ) : (
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium text-white mb-1">
                  {extractionResult.success 
                    ? (extractionResult.requires_review ? 'Review Required' : 'Extraction Complete')
                    : 'Extraction Failed'}
                </p>
                {extractionResult.success && (
                  <div className="text-xs text-gray-300 space-y-1">
                    <p>Confidence: {(extractionResult.extraction_confidence * 100).toFixed(0)}%</p>
                    {extractionResult.property_matches?.length > 0 && (
                      <p>Property matches found: {extractionResult.property_matches.length}</p>
                    )}
                  </div>
                )}
                {extractionResult.validation?.warnings?.length > 0 && (
                  <ul className="text-xs text-amber-400 space-y-1 mt-2">
                    {extractionResult.validation.warnings.slice(0, 3).map((warning, idx) => (
                      <li key={idx}>• {warning}</li>
                    ))}
                  </ul>
                )}
                {extractionResult.validation?.errors?.length > 0 && (
                  <ul className="text-xs text-red-400 space-y-1 mt-2">
                    {extractionResult.validation.errors.map((error, idx) => (
                      <li key={idx}>• {error}</li>
                    ))}
                  </ul>
                )}
                {!extractionResult.success && extractionResult.error && (
                  <p className="text-xs text-red-400 mt-2">{extractionResult.error}</p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={uploading || extracting}
            className="border-[#2d3748] text-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUploadAndExtract}
            disabled={!selectedFile || uploading || extracting || !canUpload}
            className="bg-purple-500 hover:bg-purple-600 text-white"
          >
            {uploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {extracting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {uploading ? 'Uploading...' : extracting ? 'Extracting...' : 'Upload & Extract'}
          </Button>
        </div>
      </div>
    </MobileDialog>
  );
}
