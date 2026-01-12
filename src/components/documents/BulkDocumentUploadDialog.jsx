import React, { useState, useCallback } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Upload, X, CheckCircle2, AlertCircle, Loader2, FileText } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_FILES = 20;
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/jpg',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

export default function BulkDocumentUploadDialog({ isOpen, onClose, relatedEntityType, relatedEntityId }) {
  const queryClient = useQueryClient();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});

  const validateFile = useCallback((file) => {
    if (file.size > MAX_FILE_SIZE) {
      return `File too large (max 50MB)`;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `Invalid file type`;
    }
    return null;
  }, []);

  const handleFilesSelected = useCallback((e) => {
    const selectedFiles = Array.from(e.target.files || []);
    
    if (selectedFiles.length > MAX_FILES) {
      toast.error(`Maximum ${MAX_FILES} files allowed`);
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

  const uploadFile = async (fileObj) => {
    try {
      // Update status to uploading
      setUploadProgress(prev => ({ ...prev, [fileObj.id]: { status: 'uploading', progress: 0 } }));

      // Upload file
      const uploadResult = await dataClient.integrations.Core.UploadFile({ file: fileObj.file });
      
      setUploadProgress(prev => ({ ...prev, [fileObj.id]: { status: 'creating', progress: 50 } }));

      // Create document record
      const document = await dataClient.entities.Document.create({
        related_entity_type: relatedEntityType,
        related_entity_id: relatedEntityId,
        document_type: 'other',
        title: fileObj.file.name,
        description: `Bulk uploaded on ${new Date().toLocaleDateString()}`,
        file_url: uploadResult.file_url,
        file_name: fileObj.file.name,
        file_type: fileObj.file.type,
        file_size: fileObj.file.size,
        access_level: 'admin_only'
      });

      setUploadProgress(prev => ({ ...prev, [fileObj.id]: { status: 'success', progress: 100, documentId: document.id } }));
      return { success: true, documentId: document.id };
    } catch (error) {
      setUploadProgress(prev => ({ ...prev, [fileObj.id]: { status: 'error', progress: 0, error: error.message } }));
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
      // Upload files in parallel (max 5 concurrent)
      const chunkSize = 5;
      const chunks = [];
      for (let i = 0; i < validFiles.length; i += chunkSize) {
        chunks.push(validFiles.slice(i, i + chunkSize));
      }

      let successCount = 0;
      let failCount = 0;

      for (const chunk of chunks) {
        const results = await Promise.all(chunk.map(uploadFile));
        successCount += results.filter(r => r.success).length;
        failCount += results.filter(r => !r.success).length;
      }

      queryClient.invalidateQueries({ queryKey: ['documents'] });

      if (failCount === 0) {
        toast.success(`Successfully uploaded ${successCount} documents`);
        setTimeout(() => onClose(), 2000);
      } else if (successCount > 0) {
        toast.warning(`Uploaded ${successCount} documents, ${failCount} failed`);
      } else {
        toast.error('All uploads failed');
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
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Bulk Document Upload">
      <div className="space-y-4">
        {files.length === 0 ? (
          <div className="border-2 border-dashed rounded-lg p-8 text-center border-[#2d3748]">
            <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-sm text-gray-400 mb-4">
              Select up to {MAX_FILES} files (PDF, Images, Word)
            </p>
            <label>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={handleFilesSelected}
                className="hidden"
                disabled={uploading}
              />
              <Button type="button" className="bg-blue-500 hover:bg-blue-600">
                Select Files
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
                </div>
              )}
            </div>

            {/* File List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {files.map((fileObj) => {
                const progress = uploadProgress[fileObj.id];
                const isUploading = progress?.status === 'uploading' || progress?.status === 'creating';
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
                        {isUploading && (
                          <Progress value={progress.progress} className="h-1 mt-2" />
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
                      {isUploading && <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              {!uploading && (
                <label className="flex-1">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleFilesSelected}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-[#2d3748] text-gray-300"
                  >
                    Add More Files
                  </Button>
                </label>
              )}
              <Button
                onClick={handleUpload}
                disabled={uploading || validFileCount === 0}
                className="flex-1 bg-blue-500 hover:bg-blue-600"
              >
                {uploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {uploading ? 'Uploading...' : `Upload ${validFileCount} Files`}
              </Button>
            </div>
          </>
        )}
      </div>
    </MobileDialog>
  );
}