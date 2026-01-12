import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import MobileDialog from '@/components/mobile/MobileDialog';
import MobileSelect from '@/components/mobile/MobileSelect';
import { Loader2, AlertCircle, CheckCircle2, Edit3 } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

export default function EntryNoticeReviewDialog({ isOpen, onClose, notice }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [formData, setFormData] = useState({
    status: notice?.status || 'pending_review',
    tenant_agreement_obtained: notice?.tenant_agreement_obtained || false,
    tenant_agreement_method: notice?.tenant_agreement_method || '',
    tenant_agreement_date: notice?.tenant_agreement_date || '',
    notes: notice?.notes || ''
  });

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      return await dataClient.entities.EntryNotice.update(notice.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entry-notices'] });
      toast.success('Entry notice updated');
      onClose();
    },
    onError: (error) => {
      toast.error('Update failed: ' + error.message);
    }
  });

  const applyOverrideMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error('User not available');
      }
      return await dataClient.entities.EntryNotice.update(notice.id, {
        notice_compliant: true,
        status: 'validated',
        manual_override: {
          override_applied: true,
          override_reason: overrideReason,
          override_by_user_id: user.id,
          override_date: new Date().toISOString()
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entry-notices'] });
      toast.success('Compliance override applied');
      onClose();
    },
    onError: (error) => {
      toast.error('Override failed: ' + error.message);
    }
  });

  const handleUpdate = (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleApplyOverride = async () => {
    if (!overrideReason.trim()) {
      toast.error('Please provide a reason for the override');
      return;
    }

    if (!user) {
      toast.error('User not available');
      return;
    }
    applyOverrideMutation.mutate();
  };

  if (!notice) return null;

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Review Entry Notice">
      <div className="space-y-6">
        {/* Compliance Status */}
        <div className={`rounded-lg p-4 ${notice.notice_compliant ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
          <div className="flex items-start gap-3">
            {notice.notice_compliant ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-white mb-2">
                {notice.notice_compliant ? 'Notice Compliant' : 'Compliance Issues Detected'}
              </p>
              <div className="space-y-2">
                {notice.validation_errors?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-red-400 mb-1">Errors:</p>
                    <ul className="text-xs text-gray-300 space-y-1">
                      {notice.validation_errors.map((error, idx) => (
                        <li key={idx}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {notice.validation_warnings?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-amber-400 mb-1">Warnings:</p>
                    <ul className="text-xs text-gray-300 space-y-1">
                      {notice.validation_warnings.map((warning, idx) => (
                        <li key={idx}>• {warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Extracted Information */}
        <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748]">
          <h3 className="text-sm font-semibold text-white mb-3">Extracted Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Form Type:</span>
              <Badge className="bg-emerald-500/20 text-emerald-500">
                {notice.form_type === 'FORM_9_RESIDENTIAL' ? 'Form 9' : 'Form R9'}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Required Notice:</span>
              <span className="text-white">{notice.required_notice_hours} hours</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Actual Notice:</span>
              <span className="text-white">{notice.actual_notice_hours?.toFixed(1)} hours</span>
            </div>
            {notice.grounds_or_reasons?.length > 0 && (
              <div>
                <span className="text-gray-400 block mb-2">Grounds/Reasons:</span>
                <div className="flex flex-wrap gap-1">
                  {notice.grounds_or_reasons.map((ground, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                      {ground.replace(/_/g, ' ').toLowerCase()}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleUpdate} className="space-y-4">
          <MobileSelect
            label="Status"
            value={formData.status}
            onChange={(value) => setFormData({ ...formData, status: value })}
            options={[
              { value: 'pending_review', label: 'Pending Review' },
              { value: 'validated', label: 'Validated' },
              { value: 'active', label: 'Active' },
              { value: 'cancelled', label: 'Cancelled' }
            ]}
          />

          {notice.requires_tenant_agreement && (
            <>
              <MobileSelect
                label="Tenant Agreement Obtained?"
                value={formData.tenant_agreement_obtained ? 'yes' : 'no'}
                onChange={(value) => setFormData({ ...formData, tenant_agreement_obtained: value === 'yes' })}
                options={[
                  { value: 'no', label: 'No' },
                  { value: 'yes', label: 'Yes' }
                ]}
              />

              {formData.tenant_agreement_obtained && (
                <>
                  <MobileSelect
                    label="Agreement Method"
                    value={formData.tenant_agreement_method}
                    onChange={(value) => setFormData({ ...formData, tenant_agreement_method: value })}
                    options={[
                      { value: 'VERBAL', label: 'Verbal' },
                      { value: 'EMAIL', label: 'Email' },
                      { value: 'SMS', label: 'SMS' },
                      { value: 'SIGNED_DOCUMENT', label: 'Signed Document' },
                      { value: 'MUTUAL_AGREEMENT', label: 'Mutual Agreement' }
                    ]}
                  />

                  <div>
                    <label className="text-gray-300 text-sm font-medium block mb-2">Agreement Date</label>
                    <Input
                      type="date"
                      value={formData.tenant_agreement_date}
                      onChange={(e) => setFormData({ ...formData, tenant_agreement_date: e.target.value })}
                      className="bg-[#1a2128] border-[#2d3748] text-white"
                    />
                  </div>
                </>
              )}
            </>
          )}

          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">Notes</label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add review notes..."
              className="bg-[#1a2128] border-[#2d3748] text-white min-h-24"
            />
          </div>

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
            >
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Update Notice
            </Button>
          </div>
        </form>

        {/* Manual Override Section */}
        {!notice.notice_compliant && !notice.manual_override?.override_applied && (
          <div className="border-t border-[#2d3748] pt-4">
            <h3 className="text-sm font-semibold text-white mb-3">Manual Compliance Override</h3>
            <p className="text-xs text-gray-400 mb-3">
              Use this only when you have verified compliance through other means or when subjective rules apply.
            </p>
            <div className="space-y-3">
              <Textarea
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Explain why this notice should be marked compliant despite warnings..."
                className="bg-[#1a2128] border-[#2d3748] text-white min-h-20"
              />
              <Button
                onClick={handleApplyOverride}
                disabled={applyOverrideMutation.isPending || !overrideReason.trim()}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white"
              >
                {applyOverrideMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                <Edit3 className="w-4 h-4 mr-2" />
                Apply Override
              </Button>
            </div>
          </div>
        )}

        {notice.manual_override?.override_applied && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
            <p className="text-sm font-medium text-amber-400 mb-2">Manual Override Applied</p>
            <div className="text-xs text-gray-300 space-y-1">
              <p><span className="text-gray-500">Reason:</span> {notice.manual_override.override_reason}</p>
              <p><span className="text-gray-500">By:</span> {notice.manual_override.override_by_user_id}</p>
              <p><span className="text-gray-500">Date:</span> {new Date(notice.manual_override.override_date).toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>
    </MobileDialog>
  );
}
