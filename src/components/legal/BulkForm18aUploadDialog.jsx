import React, { useState, useCallback } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Upload, X, CheckCircle2, AlertCircle, Loader2, FileText, AlertTriangle } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB per PDF
const MAX_FILES = 10; // Lower limit for AI processing

export default function BulkForm18aUploadDialog({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});

  const validateFile = useCallback((file) => {
    if (file.type !== 'application/pdf') {
      return 'Only PDF files allowed for Form 18a';
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File too large (max 20MB)`;
    }
    return null;
  }, []);

  const handleFilesSelected = useCallback((e) => {
    const selectedFiles = Array.from(e.target.files || []);
    
    if (selectedFiles.length > MAX_FILES) {
      toast.error(`Maximum ${MAX_FILES} Form 18a files allowed at once`);
      return;
    }

    const validatedFiles = selectedFiles.map(file => {
      const error = validateFile(file);
      return {
        file,
        id: Math.random().toString(36).substr(2, 9),
        status: error ? 'invalid' : 'pending',
        error,
        progress: 0
      };
    });

    setFiles(validatedFiles);
  }, [validateFile]);

  const removeFile = useCallback((fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  }, []);

  const processFile = async (fileObj) => {
    try {
      setUploadProgress(prev => ({ 
        ...prev, 
        [fileObj.id]: { status: 'uploading', progress: 10, stage: 'Uploading PDF...' } 
      }));

      // 1. Upload file
      const uploadResult = await dataClient.integrations.Core.UploadFile({ file: fileObj.file });
      
      setUploadProgress(prev => ({ 
        ...prev, 
        [fileObj.id]: { status: 'uploading', progress: 30, stage: 'Creating document...' } 
      }));

      // 2. Create document
      const document = await dataClient.entities.Document.create({
        related_entity_type: 'GeneralTenancyAgreement',
        document_type: 'compliance',
        file_url: uploadResult.file_url,
        file_name: fileObj.file.name,
        file_type: fileObj.file.type,
        file_size: fileObj.file.size,
        title: `Form 18a - ${fileObj.file.name}`,
        description: 'Queensland RTA General Tenancy Agreement (Form 18a)'
      });

      setUploadProgress(prev => ({ 
        ...prev, 
        [fileObj.id]: { status: 'extracting', progress: 60, stage: 'AI extraction in progress...' } 
      }));

      // 3. Extract data (this takes longest)
      const extractionResult = await dataClient.functions.invoke('extractForm18a', {
        document_id: document.id
      });

      if (!extractionResult.data.success) {
        throw new Error(extractionResult.data.error || 'Extraction failed');
      }

      setUploadProgress(prev => ({ 
        ...prev, 
        [fileObj.id]: { 
          status: 'success', 
          progress: 100, 
          stage: 'Complete',
          agreementId: extractionResult.data.agreement_id,
          confidence: extractionResult.data.extraction_confidence
        } 
      }));

      return { success: true, agreementId: extractionResult.data.agreement_id };
    } catch (error) {
      console.error(`Failed to process ${fileObj.file.name}:`, error);
      setUploadProgress(prev => ({ 
        ...prev, 
        [fileObj.id]: { status: 'error', progress: 0, error: error.message } 
      }));
      return { success: false, error: error.message };
    }
  };

  const handleUpload = async () => {
    const validFiles = files.filter(f => f.status === 'pending');
    
    if (validFiles.length === 0) {
      toast.error('No valid files to upload');
      return;
    }

    setUploading(true);

    try {
      // Process files sequentially to avoid rate limits (max 2 concurrent)
      const chunkSize = 2;
      const chunks = [];
      for (let i = 0; i < validFiles.length; i += chunkSize) {
        chunks.push(validFiles.slice(i, i + chunkSize));
      }

      let successCount = 0;
      let failCount = 0;

      for (const chunk of chunks) {
        const results = await Promise.all(chunk.map(processFile));
        successCount += results.filter(r => r.success).length;
        failCount += results.filter(r => !r.success).length;
        
        // Small delay between chunks to avoid rate limits
        if (chunks.indexOf(chunk) < chunks.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      queryClient.invalidateQueries({ queryKey: ['tenancy-agreements'] });
      queryClient.invalidateQueries({ queryKey: ['documents'] });

      if (failCount === 0) {
        toast.success(`Successfully processed ${successCount} agreements`);
        setTimeout(() => onClose(), 2000);
      } else if (successCount > 0) {
        toast.warning(`Processed ${successCount} agreements, ${failCount} failed`);
      } else {
        toast.error('All extractions failed');
      }
    } catch (error) {
      toast.error('Bulk upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const validFileCount = files.filter(f => f.status === 'pending').length;
  const totalSize = files.reduce((sum, f) => sum + f.file.size, 0);
  const uploadedCount = Object.values(uploadProgress).filter(p => p.status === 'success').length;
  const failedCount = Object.values(uploadProgress).filter(p => p.status === 'error').length;

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Bulk Form 18a Upload">
      <div className="space-y-4">
        {/* Warning Banner */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
            <div className="text-xs text-amber-400">
              <p className="font-medium mb-1">AI Extraction Notice</p>
              <p className="text-gray-400">
                Each Form 18a will be processed using AI. This may take 10-30 seconds per file. 
                Please keep this window open during processing.
              </p>
            </div>
          </div>
        </div>

        {files.length === 0 ? (
          <div className="border-2 border-dashed rounded-lg p-8 text-center border-[#2d3748]">
            <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-sm text-gray-400 mb-2">
              Select up to {MAX_FILES} Form 18a PDFs
            </p>
            <p className="text-xs text-gray-500 mb-4">
              Each file will be automatically extracted and validated
            </p>
            <input
              type="file"
              multiple
              accept=".pdf"
              onChange={handleFilesSelected}
              className="hidden"
              id="form18a-file-input"
              disabled={uploading}
            />
            <label htmlFor="form18a-file-input">
              <Button type="button" className="bg-blue-500 hover:bg-blue-600 cursor-pointer" asChild>
                <span>Select PDFs</span>
              </Button>
            </label>
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Selected Files:</span>
                <Badge className="bg-blue-500/20 text-blue-400">
                  {validFileCount} valid
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Total Size:</span>
                <span>{(totalSize / 1024 / 1024).toFixed(2)} MB</span>
              </div>
              {uploading && (
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Progress:</span>
                    <span className="text-white">{uploadedCount + failedCount} / {validFileCount}</span>
                  </div>
                  <Progress value={((uploadedCount + failedCount) / validFileCount) * 100} className="h-2" />
                  <p className="text-xs text-gray-500 text-center pt-1">
                    Estimated time remaining: ~{Math.max(0, (validFileCount - uploadedCount - failedCount) * 20)}s
                  </p>
                </div>
              )}
            </div>

            {/* File List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {files.map((fileObj) => {
                const progress = uploadProgress[fileObj.id];
                const isProcessing = progress && ['uploading', 'extracting'].includes(progress.status);
                const isSuccess = progress?.status === 'success';
                const isError = progress?.status === 'error';

                return (
                  <div
                    key={fileObj.id}
                    className={`bg-[#1a2128] border rounded-lg p-3 ${
                      fileObj.status === 'invalid' ? 'border-red-500/30' :
                      isSuccess ? 'border-green-500/30' :
                      isError ? 'border-red-500/30' :
                      'border-[#2d3748]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <FileText className={`w-5 h-5 mt-0.5 ${
                        fileObj.status === 'invalid' ? 'text-red-500' :
                        isSuccess ? 'text-green-500' :
                        isError ? 'text-red-500' :
                        'text-blue-400'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {fileObj.file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(fileObj.file.size / 1024).toFixed(0)} KB
                        </p>
                        {fileObj.error && (
                          <p className="text-xs text-red-400 mt-1">{fileObj.error}</p>
                        )}
                        {isError && progress?.error && (
                          <p className="text-xs text-red-400 mt-1">{progress.error}</p>
                        )}
                        {isSuccess && progress?.confidence !== undefined && (
                          <p className="text-xs text-green-400 mt-1">
                            Extracted • Confidence: {(progress.confidence * 100).toFixed(0)}%
                          </p>
                        )}
                        {isProcessing && (
                          <>
                            <p className="text-xs text-blue-400 mt-1">{progress.stage}</p>
                            <Progress value={progress.progress} className="h-1 mt-2" />
                          </>
                        )}
                      </div>
                      {!uploading && !isSuccess && (
                        <button
                          onClick={() => removeFile(fileObj.id)}
                          className="text-gray-500 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      {isSuccess && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                      {isError && <AlertCircle className="w-5 h-5 text-red-500" />}
                      {isProcessing && <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              {!uploading && (
                <>
                  <input
                    type="file"
                    multiple
                    accept=".pdf"
                    onChange={handleFilesSelected}
                    className="hidden"
                    id="form18a-add-more-input"
                  />
                  <label htmlFor="form18a-add-more-input" className="flex-1">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-[#2d3748] text-gray-300 cursor-pointer"
                      asChild
                    >
                      <span>Add More Files</span>
                    </Button>
                  </label>
                </>
              )}
              <Button
                onClick={handleUpload}
                disabled={uploading || validFileCount === 0}
                className="flex-1 bg-blue-500 hover:bg-blue-600"
              >
                {uploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {uploading ? 'Processing...' : `Process ${validFileCount} Forms`}
              </Button>
            </div>
          </>
        )}
      </div>
    </MobileDialog>
  );
}