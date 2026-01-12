import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Loader2,
  Sparkles,
  Download,
  User,
  Building2,
  Calendar,
  DollarSign
} from 'lucide-react';
import { toast } from 'sonner';
import FormDataViewDialog from './FormDataViewDialog';

export default function FormSubmissionCard({ submission }) {
  const queryClient = useQueryClient();
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => dataClient.entities.FormSubmission.delete(submission.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['form-submissions'] });
      toast.success('Submission deleted');
    }
  });

  const enrichMutation = useMutation({
    mutationFn: async () => {
      await dataClient.entities.FormSubmission.update(submission.id, {
        submission_status: 'stored',
        enriched: true,
        enriched_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['form-submissions'] });
      toast.success('Data stored successfully');
    }
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'stored': return 'bg-green-500/20 text-green-400';
      case 'extracted': return 'bg-emerald-500/20 text-emerald-400';
      case 'needs_review': return 'bg-amber-500/20 text-amber-400';
      case 'extracting': return 'bg-blue-500/20 text-blue-400';
      case 'failed': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'stored': return <CheckCircle2 className="w-4 h-4" />;
      case 'extracted': return <CheckCircle2 className="w-4 h-4" />;
      case 'needs_review': return <AlertTriangle className="w-4 h-4" />;
      case 'extracting': return <Loader2 className="w-4 h-4 animate-spin" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const confidencePercent = Math.round((submission.confidence_score || 0) * 100);
  const confidenceColor = confidencePercent >= 80 ? 'text-green-400' : 
                         confidencePercent >= 60 ? 'text-amber-400' : 'text-red-400';

  return (
    <>
      <Card className="bg-[#1a2128] border-[#2d3748] hover:border-purple-500/50 transition-colors">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge className={getStatusColor(submission.submission_status)}>
                  {getStatusIcon(submission.submission_status)}
                  <span className="ml-1">{submission.submission_status.replace('_', ' ')}</span>
                </Badge>
                {submission.enriched && (
                  <Badge className="bg-emerald-500/20 text-emerald-400">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Enriched
                  </Badge>
                )}
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">
                {submission.template_name || 'Unknown Template'}
              </h3>
              <p className="text-xs text-gray-400">{submission.file_name || 'Uploaded file'}</p>
            </div>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setViewDialogOpen(true)}
                className="text-blue-400 hover:text-blue-300 h-8 w-8 p-0"
              >
                <Eye className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  if (confirm('Delete this submission?')) {
                    deleteMutation.mutate();
                  }
                }}
                className="text-red-400 hover:text-red-300 h-8 w-8 p-0"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {submission.confidence_score !== undefined && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-400">Confidence</span>
                <span className={`text-xs font-semibold ${confidenceColor}`}>
                  {confidencePercent}%
                </span>
              </div>
              <Progress value={confidencePercent} className="h-2" />
            </div>
          )}

          {submission.validation_errors && submission.validation_errors.length > 0 && (
            <div className="bg-red-500/10 border border-red-500/30 rounded p-2">
              <p className="text-xs text-red-400">
                {submission.validation_errors.length} validation error(s)
              </p>
            </div>
          )}

          {/* Extracted Service Agreement Data */}
          {submission.extracted_data && submission.template_name === 'Service Agreement' && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2d3748]">
              {submission.extracted_data.participant_name && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <User className="w-3 h-3" />
                    <span className="text-xs">Participant</span>
                  </div>
                  <p className="text-xs text-white font-medium truncate">
                    {submission.extracted_data.participant_name}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.service_provider && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <Building2 className="w-3 h-3" />
                    <span className="text-xs">Provider</span>
                  </div>
                  <p className="text-xs text-white font-medium truncate">
                    {submission.extracted_data.service_provider}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.service_start_date && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span className="text-xs">Start</span>
                  </div>
                  <p className="text-xs text-white">
                    {new Date(submission.extracted_data.service_start_date).toLocaleDateString()}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.service_end_date && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span className="text-xs">End</span>
                  </div>
                  <p className="text-xs text-white">
                    {new Date(submission.extracted_data.service_end_date).toLocaleDateString()}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.funding_type && (
                <div className="space-y-0.5">
                  <span className="text-xs text-gray-500">Funding</span>
                  <p className="text-xs text-white font-medium">
                    {submission.extracted_data.funding_type}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.total_budget && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <DollarSign className="w-3 h-3" />
                    <span className="text-xs">Budget</span>
                  </div>
                  <p className="text-xs text-white font-medium">
                    ${parseFloat(submission.extracted_data.total_budget).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Extracted Lease Agreement Data */}
          {submission.extracted_data && submission.template_name === 'Lease Agreement' && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2d3748]">
              {submission.extracted_data.property_address && (
                <div className="space-y-0.5 col-span-2">
                  <div className="flex items-center gap-1 text-gray-500">
                    <Building2 className="w-3 h-3" />
                    <span className="text-xs">Property</span>
                  </div>
                  <p className="text-xs text-white font-medium">
                    {submission.extracted_data.property_address}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.tenant_name && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <User className="w-3 h-3" />
                    <span className="text-xs">Tenant</span>
                  </div>
                  <p className="text-xs text-white font-medium truncate">
                    {submission.extracted_data.tenant_name}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.landlord_name && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <User className="w-3 h-3" />
                    <span className="text-xs">Landlord</span>
                  </div>
                  <p className="text-xs text-white font-medium truncate">
                    {submission.extracted_data.landlord_name}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.lease_start_date && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span className="text-xs">Start</span>
                  </div>
                  <p className="text-xs text-white">
                    {new Date(submission.extracted_data.lease_start_date).toLocaleDateString()}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.lease_end_date && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span className="text-xs">End</span>
                  </div>
                  <p className="text-xs text-white">
                    {new Date(submission.extracted_data.lease_end_date).toLocaleDateString()}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.rent_amount && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <DollarSign className="w-3 h-3" />
                    <span className="text-xs">Rent</span>
                  </div>
                  <p className="text-xs text-white font-medium">
                    ${parseFloat(submission.extracted_data.rent_amount).toLocaleString()}{submission.extracted_data.rent_frequency && `/${submission.extracted_data.rent_frequency}`}
                  </p>
                </div>
              )}
              
              {submission.extracted_data.bond_amount && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-gray-500">
                    <DollarSign className="w-3 h-3" />
                    <span className="text-xs">Bond</span>
                  </div>
                  <p className="text-xs text-white font-medium">
                    ${parseFloat(submission.extracted_data.bond_amount).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[#2d3748]">
            <p className="text-xs text-gray-500">
              {new Date(submission.created_date).toLocaleDateString()}
            </p>
            {submission.submission_status === 'extracted' && !submission.enriched && (
              <Button
                size="sm"
                onClick={() => enrichMutation.mutate()}
                disabled={enrichMutation.isPending}
                className="bg-emerald-500 hover:bg-emerald-600 h-7 text-xs"
              >
                <Sparkles className="w-3 h-3 mr-1" />
                Enrich
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <FormDataViewDialog
        isOpen={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        submission={submission}
      />
    </>
  );
}