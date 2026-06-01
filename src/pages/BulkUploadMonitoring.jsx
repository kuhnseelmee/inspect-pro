import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin } from '@/components/utils/permissions';
import BulkUploadJobMonitor from '@/components/admin/BulkUploadJobMonitor';
import { Activity } from 'lucide-react';

export default function BulkUploadMonitoring() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-6">
        <div className="text-center">
          <Activity className="w-12 h-12 text-gray-600 mx-auto mb-3 animate-pulse" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-6">
        <div className="text-center">
          <Activity className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">Admin access required</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Bulk Upload Monitoring</h1>
          <p className="text-gray-400">Track and monitor bulk upload job progress</p>
        </div>

        <BulkUploadJobMonitor />
      </div>
    </div>
  );
}