import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import MobileDialog from '@/components/mobile/MobileDialog';
import { Loader2, CheckCircle2, AlertTriangle, FileText, Home, DollarSign, Calendar, Users } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

export default function Form18aReviewDialog({ isOpen, onClose, agreement }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedPropertyId, setSelectedPropertyId] = React.useState(
    agreement?.property_id || null
  );

  React.useEffect(() => {
    if (agreement?.property_id) {
      setSelectedPropertyId(agreement.property_id);
    }
  }, [agreement]);

  const approveMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error('User not available');
      }
      // First validate and link property
      await dataClient.entities.GeneralTenancyAgreement.update(agreement.id, {
        status: 'validated',
        property_id: selectedPropertyId,
        reviewed_by: user.email,
        reviewed_at: new Date().toISOString(),
        linked_to_property_at: selectedPropertyId ? new Date().toISOString() : null
      });

      // Then automatically create lease if property is linked
      if (selectedPropertyId) {
        const result = await dataClient.functions.invoke('createLeaseFromAgreement', {
          agreement_id: agreement.id
        });
        
        if (!result.data.success) {
          throw new Error(result.data.error || 'Lease creation failed');
        }
        
        return result.data;
      }
      
      return null;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tenancy-agreements'] });
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      
      if (data?.lease_id) {
        toast.success('Agreement validated and lease created successfully');
      } else {
        toast.success('Agreement validated');
      }
      
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to validate: ' + error.message);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error('User not available');
      }
      return await dataClient.entities.GeneralTenancyAgreement.update(agreement.id, {
        status: 'rejected',
        reviewed_by: user.email,
        reviewed_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenancy-agreements'] });
      toast.success('Agreement rejected');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to reject: ' + error.message);
    }
  });

  if (!agreement) return null;

  const { extracted_data, extraction_confidence, validation_warnings, validation_errors } = agreement;
  const tenancy = extracted_data?.tenancy || {};

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Review Form 18a Extraction">
      <div className="space-y-6">
        {/* Confidence Score */}
        <div className={`rounded-lg p-4 ${
          extraction_confidence >= 0.8 
            ? 'bg-emerald-500/10 border border-emerald-500/30' 
            : 'bg-amber-500/10 border border-amber-500/30'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-white">Extraction Confidence</span>
            <Badge className={extraction_confidence >= 0.8 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}>
              {(extraction_confidence * 100).toFixed(0)}%
            </Badge>
          </div>
        </div>

        {/* Validation Issues */}
        {validation_errors?.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <div className="flex items-start gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
              <p className="text-sm font-medium text-red-400">Critical Errors</p>
            </div>
            <ul className="text-xs text-gray-300 space-y-1 ml-6">
              {validation_errors.map((error, idx) => (
                <li key={idx}>• {error}</li>
              ))}
            </ul>
          </div>
        )}

        {validation_warnings?.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
            <div className="flex items-start gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
              <p className="text-sm font-medium text-amber-400">Warnings</p>
            </div>
            <ul className="text-xs text-gray-300 space-y-1 ml-6">
              {validation_warnings.map((warning, idx) => (
                <li key={idx}>• {warning}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Key Information Preview */}
        <div className="space-y-4">
          {/* Property Matching */}
          <div className="space-y-3">
            <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748]">
              <div className="flex items-start gap-3">
                <Home className="w-5 h-5 text-blue-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-gray-400 mb-1">Extracted Address</p>
                  <p className="text-sm text-white">{tenancy.premises?.address || 'Not extracted'}</p>
                </div>
              </div>
            </div>

            {agreement.property_match_candidates?.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs text-gray-400">AI-Suggested Matches (select one):</p>
                {agreement.property_match_candidates.slice(0, 5).map((match, idx) => {
                  const isSelected = selectedPropertyId === match.property_id;
                  const confidenceColor = 
                    match.confidence >= 0.9 ? 'border-emerald-500/30' :
                    match.confidence >= 0.7 ? 'border-amber-500/30' : 'border-red-500/30';
                  
                  return (
                    <button
                      key={match.property_id}
                      onClick={() => setSelectedPropertyId(match.property_id)}
                      className={`w-full text-left border rounded-lg p-3 transition-all ${
                        isSelected 
                          ? 'bg-blue-500/20 border-blue-500 ring-2 ring-blue-500/50' 
                          : `bg-[#1a2128] ${confidenceColor} hover:ring-2 hover:ring-blue-500/30`
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold text-gray-400">#{idx + 1}</span>
                            {match.property_code && (
                              <span className="text-xs text-gray-500">{match.property_code}</span>
                            )}
                          </div>
                          <p className="text-sm font-medium text-white mb-1">
                            {match.property_address}
                          </p>
                          <p className="text-xs text-gray-400">
                            {match.match_reason}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className={`text-xs font-bold ${
                            match.confidence >= 0.9 ? 'text-emerald-400' :
                            match.confidence >= 0.7 ? 'text-amber-400' : 'text-red-400'
                          }`}>
                            {(match.confidence * 100).toFixed(0)}%
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-blue-400" />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                <p className="text-xs text-amber-400">
                  No property matches found. You can validate without linking.
                </p>
              </div>
            )}</div>

          {/* Rent */}
          <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748]">
            <div className="flex items-start gap-3">
              <DollarSign className="w-5 h-5 text-emerald-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-gray-400 mb-1">Rent Details</p>
                <p className="text-sm text-white">
                  ${tenancy.rent?.amount || 0} {tenancy.rent?.frequency || 'per week'}
                </p>
                {tenancy.bond?.amount && (
                  <p className="text-xs text-gray-400 mt-1">Bond: ${tenancy.bond.amount}</p>
                )}
              </div>
            </div>
          </div>

          {/* Term */}
          <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748]">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-purple-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-gray-400 mb-1">Lease Term</p>
                <p className="text-sm text-white capitalize">
                  {tenancy.term?.term_type || 'Unknown'} term
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Start: {tenancy.term?.start_date || 'Not specified'}
                  {tenancy.term?.end_date && ` • End: ${tenancy.term.end_date}`}
                </p>
              </div>
            </div>
          </div>

          {/* Parties */}
          <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748]">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-amber-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-gray-400 mb-2">Parties</p>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-gray-500">Lessor:</span>
                    <span className="text-white ml-2">{tenancy.lessor?.name_or_trading_name || 'Not extracted'}</span>
                  </div>
                  {tenancy.tenants?.length > 0 && (
                    <div>
                      <span className="text-gray-500">Tenants:</span>
                      <span className="text-white ml-2">{tenancy.tenants.map(t => t.full_name).join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Reject clicked');
              rejectMutation.mutate();
            }}
            disabled={rejectMutation.isPending || approveMutation.isPending}
            className="flex-1 px-4 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {rejectMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Reject
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Validate clicked', { selectedPropertyId, agreementId: agreement?.id });
              if (!approveMutation.isPending && !rejectMutation.isPending && !(validation_errors?.length > 0)) {
                approveMutation.mutate();
              }
            }}
            disabled={approveMutation.isPending || rejectMutation.isPending || (validation_errors?.length > 0)}
            className="flex-1 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 font-medium"
          >
            {approveMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Lease...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                {selectedPropertyId ? 'Validate & Create Lease' : 'Validate (No Link)'}
              </>
            )}
          </button>
        </div>
      </div>
    </MobileDialog>
  );
}
