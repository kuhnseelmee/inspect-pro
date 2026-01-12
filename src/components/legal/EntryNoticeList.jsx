import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import MobileSelect from '@/components/mobile/MobileSelect';
import EntryNoticeCard from './EntryNoticeCard';
import EntryNoticeUploadDialog from './EntryNoticeUploadDialog';
import { Search, Filter, Upload, Loader2, FileText } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

export default function EntryNoticeList({ propertyId = null }) {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [complianceFilter, setComplianceFilter] = useState('all');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const { data: notices = [], isLoading } = useQuery({
    queryKey: ['entry-notices', propertyId],
    queryFn: async () => {
      if (propertyId) {
        return await dataClient.entities.EntryNotice.filter({ property_id: propertyId }, '-entry_datetime_utc');
      }
      return await dataClient.entities.EntryNotice.list('-entry_datetime_utc', 50);
    }
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    enabled: !propertyId
  });

  const filteredNotices = notices.filter(notice => {
    const property = properties.find(p => p.id === notice.property_id);
    const matchesSearch = !searchTerm || 
      property?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property?.full_address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notice.grounds_or_reasons?.some(g => g.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || notice.status === statusFilter;
    
    const matchesCompliance = complianceFilter === 'all' || 
      (complianceFilter === 'compliant' && notice.notice_compliant === true) ||
      (complianceFilter === 'non_compliant' && notice.notice_compliant === false) ||
      (complianceFilter === 'pending' && notice.notice_compliant === null);

    return matchesSearch && matchesStatus && matchesCompliance;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            placeholder="Search by property or grounds..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
          />
        </div>

        <MobileSelect
          label=""
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'pending_review', label: 'Pending Review' },
            { value: 'validated', label: 'Validated' },
            { value: 'active', label: 'Active' },
            { value: 'completed', label: 'Completed' }
          ]}
        />

        <MobileSelect
          label=""
          value={complianceFilter}
          onChange={setComplianceFilter}
          options={[
            { value: 'all', label: 'All Compliance' },
            { value: 'compliant', label: 'Compliant' },
            { value: 'non_compliant', label: 'Non-compliant' },
            { value: 'pending', label: 'Pending Review' }
          ]}
        />

        {!propertyId && (
          <Button
            onClick={() => setUploadDialogOpen(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Notice
          </Button>
        )}
      </div>

      {filteredNotices.length === 0 ? (
        <div className="text-center py-12 bg-[#151b23] rounded-lg border border-[#2d3748]">
          <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No entry notices found</p>
          {!propertyId && (
            <Button
              onClick={() => setUploadDialogOpen(true)}
              className="mt-4 bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload First Notice
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredNotices.map((notice) => {
            const property = properties.find(p => p.id === notice.property_id);
            return (
              <EntryNoticeCard
                key={notice.id}
                notice={notice}
                property={property}
                user={user}
              />
            );
          })}
        </div>
      )}

      <EntryNoticeUploadDialog
        isOpen={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        preselectedPropertyId={propertyId}
      />
    </div>
  );
}
