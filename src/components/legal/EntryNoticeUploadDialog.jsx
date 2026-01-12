import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function EntryNoticeUploadDialog({ isOpen, onClose, preselectedPropertyId }) {
  const queryClient = useQueryClient();
  const [selectedPropertyId, setSelectedPropertyId] = useState(preselectedPropertyId || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractionResult, setExtractionResult] = useState(null);

  // Fetch properties for selection
  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    enabled: !preselectedPropertyId
  });

  const handleFileSelect = (e) => {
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
    if (!selectedFile || !selectedPropertyId) {
      toast.error('Please select a property and file');
      return;
    }

    setUploading(true);
    try {
      // 1. Upload file
      const { file_url } = await dataClient.integrations.Core.UploadFile({ file: selectedFile });

      // 2. Create document record
      const document = await dataClient.entities.Document.create({
        related_entity_type: 'Property',
        related_entity_id: selectedPropertyId,
        document_type: 'compliance',
        file_url,
        file_name: selectedFile.name,
        file_type: selectedFile.type,
        file_size: selectedFile.size,
        title: `Entry Notice - ${selectedFile.name}`,
        description: 'Queensland RTA Entry Notice (Form 9 or Form R9)'
      });

      toast.success('Document uploaded successfully');
      setUploading(false);
      setExtracting(true);

      // 3. Extract entry notice data
      const result = await dataClient.functions.invoke('extractEntryNotice', {
        document_id: document.id
      });

      setExtracting(false);
      setExtractionResult(result.data);

      if (result.data.compliant) {
        toast.success('Entry notice validated successfully');
      } else {
        toast.warning('Entry notice needs review');
      }

      queryClient.invalidateQueries({ queryKey: ['entry-notices'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });

      // Close dialog after brief delay
      setTimeout(() => {
        onClose();
        setSelectedFile(null);
        setExtractionResult(null);
      }, 2000);

    } catch (error) {
      console.error('Upload/extraction error:', error);
      toast.error('Failed to process entry notice: ' + error.message);
      setUploading(false);
      setExtracting(false);
    }
  };

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Upload Entry Notice">
      <div className="space-y-6">
        {!preselectedPropertyId && (
          <MobileSelect
            label="Property"
            value={selectedPropertyId}
            onChange={setSelectedPropertyId}
            options={properties.map(p => ({
              value: p.id,
              label: p.name || p.full_address
            }))}
            placeholder="Select property..."
            required
          />
        )}

        <div>
          <label className="text-gray-300 text-sm font-medium block mb-2">
            Entry Notice PDF <span className="text-red-500">*</span>
          </label>
          <label className="block">
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading || extracting}
            />
            <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all border-[#2d3748] hover:border-emerald-500/30 hover:bg-emerald-500/5">
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="w-8 h-8 text-emerald-500" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">{selectedFile.name}</p>
                    <p className="text-xs text-gray-400">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Click to select Form 9 or Form R9 PDF</p>
                </>
              )}
            </div>
          </label>
        </div>

        {extractionResult && (
          <div className={`rounded-lg p-4 ${extractionResult.compliant ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-amber-500/10 border border-amber-500/30'}`}>
            <div className="flex items-start gap-3">
              {extractionResult.compliant ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium text-white mb-1">
                  {extractionResult.compliant ? 'Notice Compliant' : 'Review Required'}
                </p>
                {extractionResult.warnings?.length > 0 && (
                  <ul className="text-xs text-gray-300 space-y-1">
                    {extractionResult.warnings.map((warning, idx) => (
                      <li key={idx}>• {warning}</li>
                    ))}
                  </ul>
                )}
                {extractionResult.errors?.length > 0 && (
                  <ul className="text-xs text-red-400 space-y-1 mt-2">
                    {extractionResult.errors.map((error, idx) => (
                      <li key={idx}>• {error}</li>
                    ))}
                  </ul>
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
            disabled={!selectedFile || !selectedPropertyId || uploading || extracting}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {uploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {extracting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {uploading ? 'Uploading...' : extracting ? 'Processing...' : 'Upload & Process'}
          </Button>
        </div>
      </div>
    </MobileDialog>
  );
}