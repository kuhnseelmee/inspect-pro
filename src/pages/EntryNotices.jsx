import React from 'react';
import { FileText, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import EntryNoticeList from '@/components/legal/EntryNoticeList';

export default function EntryNoticesPage() {
  const { data: notices = [] } = useQuery({
    queryKey: ['entry-notices-stats'],
    queryFn: () => dataClient.entities.EntryNotice.list()
  });

  const stats = {
    total: notices.length,
    compliant: notices.filter(n => n.notice_compliant === true).length,
    nonCompliant: notices.filter(n => n.notice_compliant === false).length,
    pending: notices.filter(n => n.status === 'pending_review').length
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Entry Notices</h1>
            <p className="text-gray-400">Manage RTA Form 9 and Form R9 entry notices</p>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#151b23] rounded-lg p-4 border border-[#2d3748]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <FileText className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
                <p className="text-xs text-gray-400">Total Notices</p>
              </div>
            </div>
          </div>

          <div className="bg-[#151b23] rounded-lg p-4 border border-[#2d3748]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.compliant}</p>
                <p className="text-xs text-gray-400">Compliant</p>
              </div>
            </div>
          </div>

          <div className="bg-[#151b23] rounded-lg p-4 border border-[#2d3748]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.nonCompliant}</p>
                <p className="text-xs text-gray-400">Non-compliant</p>
              </div>
            </div>
          </div>

          <div className="bg-[#151b23] rounded-lg p-4 border border-[#2d3748]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.pending}</p>
                <p className="text-xs text-gray-400">Pending Review</p>
              </div>
            </div>
          </div>
        </div>

        {/* Entry Notice List */}
        <EntryNoticeList />
      </div>
    </div>
  );
}