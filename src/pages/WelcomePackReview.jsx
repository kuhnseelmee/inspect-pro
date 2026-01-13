import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Users,
  Building2,
  FileCheck2,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Edit,
  Play,
  Eye,
  Database
} from 'lucide-react';
import MigrateContactsButton from '@/components/welcomepack/MigrateContactsButton';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function WelcomePackReview() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedExtract, setSelectedExtract] = useState(null);
  const [editDialog, setEditDialog] = useState(null);
  const [pdfViewDialog, setPdfViewDialog] = useState(null);

  const { data: extracts = [], isLoading } = useQuery({
    queryKey: ['welcome-pack-extracts'],
    queryFn: () => dataClient.entities.WelcomePackExtract.list('-created_date'),
    initialData: [],
    retry: 3,
    retryDelay: 1000
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['documents'],
    queryFn: () => dataClient.entities.Document.list(),
    initialData: []
  });

  const extractMutation = useMutation({
    mutationFn: async (documentId) => {
      const response = await dataClient.functions.invoke('extractWelcomePack', { document_id: documentId });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['welcome-pack-extracts'] });
      toast.success('Extraction complete');
    },
    onError: (error) => {
      toast.error('Extraction failed: ' + error.message);
    }
  });

  const processMutation = useMutation({
    mutationFn: async ({ extractId, overrides }) => {
      const response = await dataClient.functions.invoke('processWelcomePack', { 
        extract_id: extractId,
        overrides 
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['welcome-pack-extracts'] });
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      toast.success('Welcome pack processed successfully');
      setSelectedExtract(null);
    },
    onError: (error) => {
      toast.error('Processing failed: ' + error.message);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async (extractId) => {
      return await dataClient.entities.WelcomePackExtract.update(extractId, {
        status: 'rejected',
        reviewed_by: user?.email,
        reviewed_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['welcome-pack-extracts'] });
      toast.success('Extract rejected');
      setSelectedExtract(null);
    }
  });

  const pendingExtracts = extracts.filter(e => e.status === 'pending_review');
  const processedExtracts = extracts.filter(e => ['approved', 'rejected'].includes(e.status));

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Welcome Pack Review</h1>
            <p className="text-gray-400">Review AI-extracted data from NDIS Welcome Pack documents</p>
          </div>
          <MigrateContactsButton />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Total</span>
              </div>
              <p className="text-2xl font-bold text-white">{extracts.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-gray-400">Pending</span>
              </div>
              <p className="text-2xl font-bold text-white">{pendingExtracts.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Approved</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {extracts.filter(e => e.status === 'approved').length}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="w-4 h-4 text-red-500" />
                <span className="text-xs text-gray-400">Rejected</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {extracts.filter(e => e.status === 'rejected').length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Extracts List */}
        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList className="bg-[#151b23] border border-[#2d3748]">
            <TabsTrigger value="pending" className="data-[state=active]:bg-[#1a2128]">
              Pending Review ({pendingExtracts.length})
            </TabsTrigger>
            <TabsTrigger value="processed" className="data-[state=active]:bg-[#1a2128]">
              Processed ({processedExtracts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            {isLoading ? (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardContent className="p-8 text-center">
                  <Loader2 className="w-8 h-8 text-purple-500 animate-spin mx-auto mb-3" />
                  <p className="text-gray-400">Loading extracts...</p>
                </CardContent>
              </Card>
            ) : pendingExtracts.length === 0 ? (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardContent className="p-8 text-center">
                  <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 mb-4">No pending extracts</p>
                  <p className="text-sm text-gray-500 mb-4">
                    Upload a Welcome Pack document and click "Extract Data" to get started
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.location.href = createPageUrl('Documents')}
                    className="border-purple-500/30 text-purple-400"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Go to Documents
                  </Button>
                </CardContent>
              </Card>
            ) : (
              pendingExtracts.map(extract => (
                <ExtractCard
                  key={extract.id}
                  extract={extract}
                  documents={documents}
                  onReview={() => setSelectedExtract(extract)}
                  onViewPDF={(doc) => setPdfViewDialog(doc)}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="processed" className="space-y-4">
            {processedExtracts.map(extract => (
              <ExtractCard
                key={extract.id}
                extract={extract}
                documents={documents}
                onReview={() => setSelectedExtract(extract)}
                onViewPDF={(doc) => setPdfViewDialog(doc)}
                readonly
              />
            ))}
          </TabsContent>
        </Tabs>

        {/* Review Dialog */}
        {selectedExtract && (
          <ReviewDialog
            extract={selectedExtract}
            document={documents.find(d => d.id === selectedExtract.document_id)}
            onApprove={(overrides) => {
              processMutation.mutate({ extractId: selectedExtract.id, overrides });
            }}
            onReject={() => rejectMutation.mutate(selectedExtract.id)}
            onClose={() => setSelectedExtract(null)}
            isProcessing={processMutation.isPending || rejectMutation.isPending}
            readonly={selectedExtract.status !== 'pending_review'}
          />
        )}

        {/* PDF View Dialog */}
        {pdfViewDialog && (
          <Dialog open={true} onOpenChange={() => setPdfViewDialog(null)}>
            <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-6xl h-[90vh]">
              <DialogHeader>
                <DialogTitle>{pdfViewDialog.title}</DialogTitle>
              </DialogHeader>
              <iframe
                src={pdfViewDialog.file_url}
                className="w-full h-full rounded-lg"
                title="PDF Viewer"
              />
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

function ExtractCard({ extract, documents, onReview, onViewPDF, readonly = false }) {
  const doc = documents.find(d => d.id === extract.document_id);
  const confidence = Math.round((extract.extraction_confidence || 0) * 100);

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <FileText className="w-5 h-5 text-purple-500" />
              <CardTitle className="text-white">{doc?.title || 'Unknown Document'}</CardTitle>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-400">
              <span>Extracted {format(new Date(extract.created_date), 'MMM d, yyyy HH:mm')}</span>
              <span>•</span>
              <Badge className={`${
                extract.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' :
                extract.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                'bg-amber-500/20 text-amber-400'
              }`}>
                {extract.status.replace('_', ' ')}
              </Badge>
              <span>•</span>
              <Badge className={`${
                confidence >= 90 ? 'bg-emerald-500/20 text-emerald-400' :
                confidence >= 70 ? 'bg-amber-500/20 text-amber-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {confidence}% confidence
              </Badge>
            </div>
          </div>
          <div className="flex gap-2">
            {doc && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onViewPDF(doc)}
                className="border-purple-500/30 text-purple-400"
              >
                <Eye className="w-4 h-4 mr-1" />
                View PDF
              </Button>
            )}
            {!readonly && (
              <Button
                size="sm"
                onClick={() => onReview()}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                <Play className="w-4 h-4 mr-1" />
                Review
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-semibold text-gray-300">Participant</span>
            </div>
            <p className="text-white">
              {extract.participant_data?.first_name} {extract.participant_data?.last_name}
            </p>
            {extract.participant_data?.ndis_number && (
              <p className="text-xs text-gray-500">NDIS: {extract.participant_data.ndis_number}</p>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-semibold text-gray-300">Provider</span>
            </div>
            <p className="text-white">{extract.provider_data?.provider_name || 'Not extracted'}</p>
            {extract.provider_data?.abn && (
              <p className="text-xs text-gray-500">ABN: {extract.provider_data.abn}</p>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <FileCheck2 className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-semibold text-gray-300">Contacts</span>
            </div>
            <p className="text-white">{extract.contacts_data?.length || 0} contacts</p>
            <p className="text-xs text-gray-500">
              ${extract.service_agreement_data?.total_annual_cost?.toLocaleString() || 0}/year
            </p>
          </div>
        </div>

        {(extract.validation_warnings?.length > 0 || extract.validation_errors?.length > 0) && (
          <div className="mt-4 space-y-2">
            {extract.validation_errors?.map((error, idx) => (
              <div key={idx} className="flex items-start gap-2 p-2 bg-red-500/10 border border-red-500/30 rounded text-xs">
                <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span className="text-red-400">{error}</span>
              </div>
            ))}
            {extract.validation_warnings?.map((warning, idx) => (
              <div key={idx} className="flex items-start gap-2 p-2 bg-amber-500/10 border border-amber-500/30 rounded text-xs">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-amber-400">{warning}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ReviewDialog({ extract, document, onApprove, onReject, onClose, isProcessing, readonly = false }) {
  const [overrides, setOverrides] = useState({});

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-6xl h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Review Welcome Pack Extraction</span>
            <Badge className={`${
              (extract.extraction_confidence || 0) >= 0.9 ? 'bg-emerald-500/20 text-emerald-400' :
              (extract.extraction_confidence || 0) >= 0.7 ? 'bg-amber-500/20 text-amber-400' :
              'bg-red-500/20 text-red-400'
            }`}>
              {Math.round((extract.extraction_confidence || 0) * 100)}% confidence
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="participant" className="space-y-4">
          <TabsList className="bg-[#1a2128]">
            <TabsTrigger value="participant">Participant</TabsTrigger>
            <TabsTrigger value="provider">Provider</TabsTrigger>
            <TabsTrigger value="contacts">Contacts</TabsTrigger>
            <TabsTrigger value="agreement">Service Agreement</TabsTrigger>
            <TabsTrigger value="consent">Consent</TabsTrigger>
          </TabsList>

          <TabsContent value="participant" className="space-y-4">
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-500" />
                  Participant Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <DataField label="First Name" value={extract.participant_data?.first_name} />
                <DataField label="Last Name" value={extract.participant_data?.last_name} />
                <DataField label="NDIS Number" value={extract.participant_data?.ndis_number} />
                <DataField label="Date of Birth" value={extract.participant_data?.date_of_birth} />
                <DataField label="Phone" value={extract.participant_data?.phone || extract.participant_data?.mobile} />
                <DataField label="Email" value={extract.participant_data?.email} />
                <DataField label="Service Address" value={extract.participant_data?.address} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="provider" className="space-y-4">
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-500" />
                  Service Provider Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <DataField label="Provider Name" value={extract.provider_data?.provider_name} />
                <DataField label="Registered Business Name" value={extract.provider_data?.registered_business_name} />
                <DataField label="ABN" value={extract.provider_data?.abn} />
                <DataField label="Phone" value={extract.provider_data?.contact_phone} />
                <DataField label="Email" value={extract.provider_data?.contact_email} />
                <DataField label="Website" value={extract.provider_data?.website} />
                <DataField label="Office Address" value={extract.provider_data?.office_address} />
                <DataField label="Office Hours" value={extract.provider_data?.office_hours} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contacts" className="space-y-4">
            {extract.contacts_data?.map((contact, idx) => (
              <Card key={idx} className="bg-[#1a2128] border-[#2d3748]">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Phone className="w-5 h-5 text-purple-500" />
                    {contact.name} - {contact.contact_type?.replace('_', ' ')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <DataField label="Name" value={contact.name} />
                  <DataField label="Type" value={contact.contact_type} />
                  <DataField label="Relationship" value={contact.relationship} />
                  <DataField label="Phone" value={contact.phone} />
                  <DataField label="Mobile" value={contact.mobile} />
                  <DataField label="Email" value={contact.email} />
                  <DataField label="Organization" value={contact.organization} />
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="agreement" className="space-y-4">
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-blue-500" />
                  Service Agreement Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <DataField label="Plan Start" value={extract.service_agreement_data?.plan_start_date} />
                <DataField label="Plan End" value={extract.service_agreement_data?.plan_end_date} />
                <DataField label="Service Address" value={extract.service_agreement_data?.service_address} />
                <DataField label="Payment Method" value={extract.service_agreement_data?.payment_method} />
                <DataField label="Minimum Shift Hours" value={extract.service_agreement_data?.minimum_shift_hours} />
                <DataField label="Total Weekly Cost" value={`$${extract.service_agreement_data?.total_weekly_cost?.toLocaleString()}`} />
                <DataField label="Total Annual Cost" value={`$${extract.service_agreement_data?.total_annual_cost?.toLocaleString()}`} />
                
                {extract.service_agreement_data?.support_items?.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">Support Items ({extract.service_agreement_data.support_items.length})</h4>
                    <div className="space-y-2">
                      {extract.service_agreement_data.support_items.map((item, idx) => (
                        <div key={idx} className="p-3 bg-[#0a0e14] rounded border border-[#2d3748]">
                          <p className="text-sm text-white font-medium">{item.support_name}</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-1 text-xs text-gray-500">
                            <span>Line: {item.ndis_line_item}</span>
                            <span>${item.price_per_hour}/hr</span>
                            <span>{item.hours_per_week} hrs/wk</span>
                            <span>${item.annual_cost?.toLocaleString()}/yr</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="consent" className="space-y-4">
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  Consent Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <DataField label="Collect Information" value={extract.consent_data?.consent_to_collect_info ? 'Yes' : 'No'} />
                <DataField label="Share Information" value={extract.consent_data?.consent_to_share_info ? 'Yes' : 'No'} />
                <DataField label="Photo/Video Use" value={extract.consent_data?.consent_to_photo_video ? 'Yes' : 'No'} />
                <DataField label="Consent Signed Date" value={extract.consent_data?.consent_signed_date} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {!readonly && (
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2d3748]">
            <Button
              variant="outline"
              onClick={onReject}
              disabled={isProcessing}
              className="border-red-500/30 text-red-400"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <XCircle className="w-4 h-4 mr-1" />}
              Reject
            </Button>
            <Button
              onClick={() => onApprove(overrides)}
              disabled={isProcessing}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-1" />}
              Approve & Create Entities
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DataField({ label, value }) {
  return (
    <div className="grid grid-cols-3 gap-4 py-2 border-b border-[#2d3748] last:border-0">
      <span className="text-sm text-gray-400">{label}</span>
      <span className="col-span-2 text-sm text-white">{value || <span className="text-gray-600">Not provided</span>}</span>
    </div>
  );
}