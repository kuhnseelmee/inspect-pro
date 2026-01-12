import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Upload, CheckCircle2 } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';
import MobileSelect from '@/components/mobile/MobileSelect';
import { MobileDateTimePicker } from '@/components/mobile/MobileDateTimePicker';

export default function EntryNoticeCompleteDialog({ isOpen, onClose, notice }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    actual_entry_datetime: '',
    entry_performed: 'yes',
    tenant_present: 'unknown',
    duration_minutes: '',
    findings: '',
    actions_taken: '',
    photo_urls: []
  });
  const [uploading, setUploading] = useState(false);

  const completeMutation = useMutation({
    mutationFn: async (data) => {
      return await dataClient.functions.invoke('completeEntryNotice', {
        entry_notice_id: notice.id,
        ...data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entry-notices'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['property-entry-history'] });
      toast.success('Entry documented successfully');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to complete entry: ' + error.message);
    }
  });

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    const uploadedUrls = [];

    try {
      for (const file of files) {
        const { file_url } = await dataClient.integrations.Core.UploadFile({ file });
        uploadedUrls.push(file_url);
      }
      setFormData({
        ...formData,
        photo_urls: [...formData.photo_urls, ...uploadedUrls]
      });
      toast.success('Photos uploaded');
    } catch (error) {
      toast.error('Failed to upload: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    completeMutation.mutate({
      ...formData,
      entry_performed: formData.entry_performed === 'yes',
      tenant_present: formData.tenant_present === 'yes' ? true : formData.tenant_present === 'no' ? false : null,
      duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null
    });
  };

  if (!notice) return null;

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Complete Entry Documentation">
      <form onSubmit={handleSubmit} className="space-y-4">
        <MobileDateTimePicker
          label="Actual Entry Date & Time"
          value={formData.actual_entry_datetime}
          onChange={(value) => setFormData({ ...formData, actual_entry_datetime: value })}
          required
        />

        <MobileSelect
          label="Entry Performed?"
          value={formData.entry_performed}
          onChange={(value) => setFormData({ ...formData, entry_performed: value })}
          options={[
            { value: 'yes', label: 'Yes - Entry Completed' },
            { value: 'no', label: 'No - Entry Cancelled' }
          ]}
          required
        />

        {formData.entry_performed === 'yes' && (
          <>
            <MobileSelect
              label="Was Tenant Present?"
              value={formData.tenant_present || 'unknown'}
              onChange={(value) => setFormData({ ...formData, tenant_present: value })}
              options={[
                { value: 'unknown', label: 'Unknown' },
                { value: 'yes', label: 'Yes' },
                { value: 'no', label: 'No' }
              ]}
            />

            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Duration (minutes)</label>
              <Input
                type="number"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                placeholder="How long did the entry take?"
                className="bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>

            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Findings</label>
              <Textarea
                value={formData.findings}
                onChange={(e) => setFormData({ ...formData, findings: e.target.value })}
                placeholder="What was observed during the entry..."
                className="bg-[#1a2128] border-[#2d3748] text-white min-h-24"
              />
            </div>

            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Actions Taken</label>
              <Textarea
                value={formData.actions_taken}
                onChange={(e) => setFormData({ ...formData, actions_taken: e.target.value })}
                placeholder="What actions were taken (repairs, photos, etc)..."
                className="bg-[#1a2128] border-[#2d3748] text-white min-h-24"
              />
            </div>

            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Entry Photos</label>
              {formData.photo_urls.length > 0 && (
                <div className="flex gap-2 flex-wrap mb-2">
                  {formData.photo_urls.map((photo, idx) => (
                    <img
                      key={idx}
                      src={photo}
                      alt={`Entry photo ${idx + 1}`}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  ))}
                </div>
              )}
              <label className="block">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={uploading}
                />
                <div className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all border-[#2d3748] hover:border-emerald-500/30 hover:bg-emerald-500/5">
                  {uploading ? (
                    <Loader2 className="w-6 h-6 text-emerald-500 mx-auto mb-2 animate-spin" />
                  ) : (
                    <Upload className="w-6 h-6 text-gray-500 mx-auto mb-2" />
                  )}
                  <p className="text-sm text-gray-400">
                    {uploading ? 'Uploading...' : 'Upload entry photos'}
                  </p>
                </div>
              </label>
            </div>
          </>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-[#2d3748] text-gray-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={completeMutation.isPending}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {completeMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Complete Entry
          </Button>
        </div>
      </form>
    </MobileDialog>
  );
}