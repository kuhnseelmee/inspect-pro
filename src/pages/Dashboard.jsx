import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { isContractor, canScheduleInspections } from '../components/utils/permissions';
import { getAuthUserFullName, getAuthUserRole } from '@/utils/authUser';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Building2, 
  FileCheck2, 
  ClipboardList, 
  TrendingUp,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
  Download,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import DocumentInsights from '../components/dashboard/DocumentInsights';

export default function Dashboard() {
  const { user } = useAuth();
  const [importing, setImporting] = useState(false);
  const userName = getAuthUserFullName(user);
  const userRole = getAuthUserRole(user);

  useEffect(() => {
    // Redirect contractors to their portal
    if (user && isContractor(user)) {
      window.location.href = createPageUrl('ContractorPortal');
    }
  }, [user]);

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: [],
  });

  const { data: inspections = [] } = useQuery({
    queryKey: ['inspections'],
    queryFn: () => dataClient.entities.Inspection.list('-scheduled_date'),
    initialData: [],
  });

  const { data: templates = [] } = useQuery({
    queryKey: ['templates'],
    queryFn: () => dataClient.entities.InspectionTemplate.list(),
    initialData: [],
  });

  const { data: entryNotices = [] } = useQuery({
    queryKey: ['entry-notices-dashboard'],
    queryFn: () => dataClient.entities.EntryNotice.list('-entry_datetime_utc', 50),
    initialData: [],
  });

  const upcomingInspections = inspections.filter(i => 
    i.status === 'scheduled' || i.status === 'in_progress'
  );

  const completedInspections = inspections.filter(i => 
    i.status === 'completed' || i.status === 'reviewed' || i.status === 'approved'
  );

  const upcomingEntries = entryNotices.filter(n => 
    ['validated', 'active'].includes(n.status) && 
    new Date(n.entry_datetime_utc) > new Date()
  );

  const nonCompliantNotices = entryNotices.filter(n => 
    n.notice_compliant === false && n.status !== 'cancelled'
  );

  const stats = [
    {
      title: 'Total Properties',
      value: properties.length,
      icon: Building2,
      color: 'emerald',
      trend: '+12% from last month'
    },
    {
      title: 'Active Inspections',
      value: upcomingInspections.length,
      icon: Clock,
      color: 'blue',
      trend: `${completedInspections.length} completed`
    },
    {
      title: 'Templates',
      value: templates.length,
      icon: ClipboardList,
      color: 'purple',
      trend: 'Ready to use'
    },
    {
      title: 'This Month',
      value: inspections.filter(i => {
        const date = new Date(i.scheduled_date);
        const now = new Date();
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }).length,
      icon: TrendingUp,
      color: 'amber',
      trend: 'Inspections scheduled'
    }
  ];

  const colorClasses = {
    emerald: 'bg-emerald-500/10 text-emerald-500',
    blue: 'bg-blue-500/10 text-blue-500',
    purple: 'bg-purple-500/10 text-purple-500',
    amber: 'bg-amber-500/10 text-amber-500'
  };

  const handleImportProperties = async () => {
    setImporting(true);
    try {
      const { data: result } = await dataClient.functions.invoke('populateProperties');
      toast.success(`Successfully imported ${result.imported} properties!`);
      // Refresh properties list
      window.location.reload();
    } catch (error) {
      toast.error('Failed to import properties: ' + error.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Welcome back{userName ? `, ${userName.split(' ')[0]}` : ''}
            </h1>
            <p className="text-gray-400">Here's what's happening with your inspections today</p>
          </div>
          <div className="flex gap-2">
            {properties.length === 0 && userRole === 'admin' && (
              <Button 
                onClick={handleImportProperties} 
                disabled={importing}
                variant="outline"
                className="border-emerald-500/30 text-emerald-500"
              >
                <Download className="w-4 h-4 mr-2" />
                {importing ? 'Importing...' : 'Import Properties'}
              </Button>
            )}
            {canScheduleInspections(user) && (
              <Link to={createPageUrl('Inspections')}>
                <Button className="bg-emerald-500 hover:bg-emerald-600 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Schedule Inspection
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Document Intelligence */}
        <DocumentInsights />

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">{stat.title}</p>
                    <h3 className="text-3xl font-bold text-white">{stat.value}</h3>
                  </div>
                  <div className={`p-3 rounded-xl ${colorClasses[stat.color]}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-500">{stat.trend}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Upcoming Inspections */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-500" />
                Upcoming Inspections
              </CardTitle>
              <Link to={createPageUrl('Inspections')}>
                <Button variant="ghost" size="sm" className="text-emerald-500 hover:text-emerald-400">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {upcomingInspections.length === 0 ? (
              <div className="p-8 text-center">
                <FileCheck2 className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">No upcoming inspections</p>
                <Link to={createPageUrl('Inspections')}>
                  <Button variant="outline" className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10">
                    Schedule Your First Inspection
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#2d3748]">
                {upcomingInspections.slice(0, 5).map((inspection) => {
                  const property = properties.find(p => p.id === inspection.property_id);
                  const statusConfig = {
                    scheduled: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                    in_progress: { icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-500/10' }
                  };
                  const config = statusConfig[inspection.status] || statusConfig.scheduled;

                  return (
                    <Link 
                      key={inspection.id} 
                      to={createPageUrl(`InspectionPerform?id=${inspection.id}`)}
                      className="block p-4 hover:bg-[#1a2128] transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-lg ${config.bg} mt-1`}>
                          <config.icon className={`w-4 h-4 ${config.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-1">
                            <h4 className="font-semibold text-white truncate">
                              {property?.address || 'Unknown Property'}
                            </h4>
                            <span className="text-xs text-gray-500 whitespace-nowrap">
                              {format(new Date(inspection.scheduled_date), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-400 capitalize">
                              {inspection.inspection_type} inspection
                            </span>
                            <span className="text-gray-600">•</span>
                            <span className={`capitalize ${config.color}`}>
                              {inspection.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Alerts */}
        {nonCompliantNotices.length > 0 && (
          <Card className="bg-red-500/10 border-red-500/30">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-red-400 mb-1">
                    {nonCompliantNotices.length} Non-Compliant Entry Notice{nonCompliantNotices.length > 1 ? 's' : ''}
                  </h3>
                  <p className="text-xs text-gray-300 mb-3">
                    These entry notices have compliance issues that need review
                  </p>
                  <Link to={createPageUrl('EntryNotices')}>
                    <Button size="sm" className="bg-red-500 hover:bg-red-600 text-white">
                      Review Now
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {upcomingEntries.length > 0 && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-xl text-white flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-teal-500" />
                Upcoming Property Entries ({upcomingEntries.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-[#2d3748]">
                {upcomingEntries.slice(0, 3).map((notice) => {
                  const property = properties.find(p => p.id === notice.property_id);
                  return (
                    <Link
                      key={notice.id}
                      to={createPageUrl(`PropertyDashboard?id=${notice.property_id}`)}
                      className="block p-4 hover:bg-[#1a2128] transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-lg ${notice.notice_compliant ? 'bg-teal-500/10' : 'bg-red-500/10'} mt-1`}>
                          {notice.notice_compliant ? (
                            <CheckCircle2 className="w-4 h-4 text-teal-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-1">
                            <h4 className="font-semibold text-white truncate">
                              {property?.name || property?.full_address}
                            </h4>
                            <span className="text-xs text-gray-500 whitespace-nowrap">
                              {format(new Date(notice.entry_datetime_utc), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-400">
                              {notice.form_type === 'FORM_9_RESIDENTIAL' ? 'Form 9' : 'Form R9'}
                            </span>
                            <span className="text-gray-600">•</span>
                            <span className={notice.notice_compliant ? 'text-teal-500' : 'text-red-500'}>
                              {notice.notice_compliant ? 'Compliant' : 'Non-compliant'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to={createPageUrl('Properties')}>
            <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40 transition-all cursor-pointer h-full">
              <CardContent className="p-6">
                <Building2 className="w-8 h-8 text-emerald-500 mb-3" />
                <h3 className="text-lg font-semibold text-white mb-1">Manage Properties</h3>
                <p className="text-sm text-gray-400">Add and organize your properties</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('Templates')}>
            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20 hover:border-blue-500/40 transition-all cursor-pointer h-full">
              <CardContent className="p-6">
                <ClipboardList className="w-8 h-8 text-blue-500 mb-3" />
                <h3 className="text-lg font-semibold text-white mb-1">Inspection Templates</h3>
                <p className="text-sm text-gray-400">Create and edit inspection checklists</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('EntryNotices')}>
            <Card className="bg-gradient-to-br from-teal-500/10 to-teal-500/5 border-teal-500/20 hover:border-teal-500/40 transition-all cursor-pointer h-full">
              <CardContent className="p-6">
                <FileCheck2 className="w-8 h-8 text-teal-500 mb-3" />
                <h3 className="text-lg font-semibold text-white mb-1">Entry Notices</h3>
                <p className="text-sm text-gray-400">Manage legal entry documentation</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
