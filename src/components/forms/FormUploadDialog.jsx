import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function FormUploadDialog({ isOpen, onClose, templates }) {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [templateId, setTemplateId] = useState('');

  const uploadMutation = useMutation({
    mutationFn: async ({ file, templateId }) => {
      // Upload file first
      const uploadRes = await dataClient.integrations.Core.UploadFile({ file });
      const fileUrl = uploadRes.file_url;

      const submission = await dataClient.entities.FormSubmission.create({
        template_id: templateId,
        file_url: fileUrl,
        file_name: file?.name ?? null,
        file_size: file?.size ?? null,
        submission_status: 'extracting'
      });

      try {
        // Extract form data
        const extractRes = await dataClient.functions.invoke('extractFormData', {
          submission_id: submission.id,
          template_id: templateId,
          file_url: fileUrl
        });

        return extractRes.data;
      } catch (error) {
        await dataClient.entities.FormSubmission.update(submission.id, {
          submission_status: 'failed',
          processing_errors: [{ message: error.message, at: new Date().toISOString() }]
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['form-submissions'] });
      toast.success('Form processed successfully');
      setSelectedFile(null);
      setTemplateId('');
      onClose();
    },
    onError: (error) => {
      toast.error('Processing failed: ' + error.message);
    }
  });

  const handleSubmit = () => {
    if (!selectedFile || !templateId) {
      toast.error('Please select a file and template');
      return;
    }

    uploadMutation.mutate({ file: selectedFile, templateId });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white">
        <DialogHeader>
          <DialogTitle>Process New Form</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <MobileSelect
            label="Form Template"
            value={templateId}
            onChange={setTemplateId}
            options={templates.filter(t => t.is_active).map(t => ({
              value: t.id,
              label: `${t.template_name} (${t.category.replace('_', ' ')})`
            }))}
            placeholder="Select template..."
          />

          <div>
            <Label className="text-gray-300 mb-2 block">Upload PDF</Label>
            <div className="border-2 border-dashed border-[#2d3748] rounded-lg p-6 text-center hover:border-purple-500/50 transition-colors">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                <p className="text-sm text-gray-400">
                  {selectedFile ? selectedFile.name : 'Click to upload PDF'}
                </p>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-[#2d3748] text-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={uploadMutation.isPending || !selectedFile || !templateId}
              className="bg-purple-500 hover:bg-purple-600"
            >
              {uploadMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                'Process Form'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
