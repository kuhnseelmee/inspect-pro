import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin } from '@/components/utils/permissions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  FileText,
  Upload,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Home,
  Calendar,
  Files
} from 'lucide-react';
import Form18aUploadDialog from '@/components/legal/Form18aUploadDialog';
import Form18aReviewDialog from '@/components/legal/Form18aReviewDialog';
import BulkForm18aUploadDialog from '@/components/legal/BulkForm18aUploadDialog';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function TenancyAgreements() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showBulkUploadDialog, setShowBulkUploadDialog] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState(null);
  const { user } = useAuth();

  const { data: agreements = [], isLoading } = useQuery({
    queryKey: ['tenancy-agreements', statusFilter],
    queryFn: async () => {
      if (statusFilter === 'all') {
        return await dataClient.entities.GeneralTenancyAgreement.list('-created_date');
      }
      return await dataClient.entities.GeneralTenancyAgreement.filter({ status: statusFilter }, '-created_date');
    },
    initialData: []
  });

  const filteredAgreements = agreements.filter(agreement => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    const address = agreement.extracted_data?.tenancy?.premises?.address || '';
    const lessor = agreement.extracted_data?.tenancy?.lessor?.name_or_trading_name || '';
    return address.toLowerCase().includes(searchLower) || lessor.toLowerCase().includes(searchLower);
  });

  const stats = {
    total: agreements.length,
    pending: agreements.filter(a => a.status === 'extracted' || a.status === 'under_review').length,
    validated: agreements.filter(a => a.status === 'validated').length,
    linked: agreements.filter(a => a.status === 'linked_to_lease').length
  };

  const statusConfig = {
    pending_extraction: { label: 'Pending', color: 'bg-gray-500/20 text-gray-400', icon: Clock },
    extracted: { label: 'Needs Review', color: 'bg-amber-500/20 text-amber-400', icon: AlertTriangle },
    under_review: { label: 'Under Review', color: 'bg-blue-500/20 text-blue-400', icon: Eye },
    validated: { label: 'Validated', color: 'bg-emerald-500/20 text-emerald-400', icon: CheckCircle2 },
    linked_to_lease: { label: 'Linked to Lease', color: 'bg-purple-500/20 text-purple-400', icon: CheckCircle2 },
    rejected: { label: 'Rejected', color: 'bg-red-500/20 text-red-400', icon: AlertTriangle }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-white">Form 18a - Tenancy Agreements</h1>
            {isAdmin(user) && (
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowUploadDialog(true)}
                  className="bg-purple-500 hover:bg-purple-600 text-white"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Form 18a
                </Button>
                <Button
                  onClick={() => setShowBulkUploadDialog(true)}
                  variant="outline"
                  className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                >
                  <Files className="w-4 h-4 mr-2" />
                  Bulk Upload
                </Button>
              </div>
            )}
          </div>
          <p className="text-gray-400">Queensland RTA General Tenancy Agreement extraction and management</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total</p>
                  <p className="text-2xl font-bold text-white">{stats.total}</p>
                </div>
                <FileText className="w-8 h-8 text-gray-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Needs Review</p>
                  <p className="text-2xl font-bold text-amber-400">{stats.pending}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Validated</p>
                  <p className="text-2xl font-bold text-emerald-400">{stats.validated}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Linked to Lease</p>
                  <p className="text-2xl font-bold text-purple-400">{stats.linked}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by address or lessor..."
              className="pl-10 bg-[#151b23] border-[#2d3748] text-white"
            />
          </div>
          <MobileSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'extracted', label: 'Needs Review' },
              { value: 'validated', label: 'Validated' },
              { value: 'linked_to_lease', label: 'Linked to Lease' },
              { value: 'rejected', label: 'Rejected' }
            ]}
            className="md:w-48"
          />
        </div>

        {/* Agreements List */}
        <div className="space-y-4">
          {filteredAgreements.length === 0 ? (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardContent className="p-8 text-center">
                <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No tenancy agreements found</p>
                <p className="text-sm text-gray-500 mt-1">Upload a Form 18a PDF to get started</p>
              </CardContent>
            </Card>
          ) : (
            filteredAgreements.map((agreement) => {
              const config = statusConfig[agreement.status] || statusConfig.pending_extraction;
              const StatusIcon = config.icon;
              const tenancy = agreement.extracted_data?.tenancy || {};

              return (
                <Card key={agreement.id} className="bg-[#151b23] border-[#2d3748] hover:border-purple-500/30 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <Badge className={config.color}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {config.label}
                          </Badge>
                          {agreement.extraction_confidence < 0.8 && (
                            <Badge className="bg-amber-500/20 text-amber-400">
                              Low Confidence: {(agreement.extraction_confidence * 100).toFixed(0)}%
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-start gap-2">
                            <Home className="w-4 h-4 text-blue-400 mt-0.5" />
                            <div>
                              <p className="text-sm font-medium text-white">
                                {tenancy.premises?.address || 'Address not extracted'}
                              </p>
                              {agreement.property_id && (
                                <p className="text-xs text-emerald-400">Linked to property</p>
                              )}
                            </div>
                          </div>

                          {tenancy.lessor?.name_or_trading_name && (
                            <div className="flex items-start gap-2">
                              <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                              <p className="text-xs text-gray-400">
                                Lessor: {tenancy.lessor.name_or_trading_name}
                              </p>
                            </div>
                          )}

                          {tenancy.term?.start_date && (
                            <div className="flex items-start gap-2">
                              <Calendar className="w-4 h-4 text-purple-400 mt-0.5" />
                              <p className="text-xs text-gray-400">
                                Start: {tenancy.term.start_date} • {tenancy.term.term_type}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedAgreement(agreement)}
                        className="border-[#2d3748] text-gray-300 hover:text-white hover:bg-[#1a2128]"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Review
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <Form18aUploadDialog isOpen={showUploadDialog} onClose={() => setShowUploadDialog(false)} />
      <BulkForm18aUploadDialog isOpen={showBulkUploadDialog} onClose={() => setShowBulkUploadDialog(false)} />
      <Form18aReviewDialog
        isOpen={!!selectedAgreement}
        onClose={() => setSelectedAgreement(null)}
        agreement={selectedAgreement}
      />
    </div>
  );
}