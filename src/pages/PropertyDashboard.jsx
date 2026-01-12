import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  ArrowLeft,
  MapPin,
  Calendar,
  FileCheck2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Eye,
  Plus,
  Home,
  Building2,
  Wrench,
  FileText
} from 'lucide-react';
import { format, isAfter, isBefore } from 'date-fns';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import DocumentList from '../components/documents/DocumentList';
import EntryNoticeList from '../components/legal/EntryNoticeList';
import EntryNoticeUploadDialog from '../components/legal/EntryNoticeUploadDialog';

export default function PropertyDashboard() {
  const urlParams = new URLSearchParams(window.location.search);
  const propertyId = urlParams.get('id');
  const { user } = useAuth();
  const [entryNoticeUploadOpen, setEntryNoticeUploadOpen] = useState(false);

  const { data: property, isLoading: loadingProperty } = useQuery({
    queryKey: ['property', propertyId],
    queryFn: async () => {
      const properties = await dataClient.entities.Property.list();
      return properties.find(p => p.id === propertyId);
    },
    enabled: !!propertyId,
  });

  const { data: inspections = [], isLoading: loadingInspections } = useQuery({
    queryKey: ['property-inspections', propertyId],
    queryFn: async () => {
      const allInspections = await dataClient.entities.Inspection.list('-scheduled_date');
      return allInspections.filter(i => i.property_id === propertyId);
    },
    enabled: !!propertyId,
  });

  const { data: workOrders = [] } = useQuery({
    queryKey: ['property-workorders', propertyId],
    queryFn: async () => {
      const allWorkOrders = await dataClient.entities.WorkOrder.list('-created_date');
      return allWorkOrders.filter(w => w.property_id === propertyId);
    },
    enabled: !!propertyId,
  });

  const { data: activeLease } = useQuery({
    queryKey: ['property-lease', propertyId],
    queryFn: async () => {
      const allLeases = await dataClient.entities.Lease.list();
      return allLeases.find(l => l.property_id === propertyId && l.status === 'active');
    },
    enabled: !!propertyId,
  });

  const { data: tenancyAgreements = [] } = useQuery({
    queryKey: ['property-tenancy-agreements', propertyId],
    queryFn: async () => {
      const all = await dataClient.entities.GeneralTenancyAgreement.list();
      return all.filter(a => a.property_id === propertyId);
    },
    enabled: !!propertyId,
  });

  if (loadingProperty || loadingInspections) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="text-center">
          <Building2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Property Not Found</h2>
          <p className="text-gray-400 mb-6">The property you're looking for doesn't exist.</p>
          <Link to={createPageUrl('Properties')}>
            <Button className="bg-emerald-500 hover:bg-emerald-600">
              Back to Properties
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const now = new Date();
  const completedInspections = inspections.filter(i => i.status === 'completed' || i.status === 'reviewed' || i.status === 'approved');
  const upcomingInspections = inspections.filter(i => 
    (i.status === 'scheduled' || i.status === 'in_progress') && 
    isAfter(new Date(i.scheduled_date), now)
  );
  const latestInspection = completedInspections[0];

  const openWorkOrders = workOrders.filter(w => 
    w.status !== 'completed' && w.status !== 'cancelled'
  );
  const criticalWorkOrders = openWorkOrders.filter(w => w.priority === 'critical' || w.priority === 'high');

  const leaseDaysUntilExpiry = activeLease?.lease_end_date 
    ? Math.floor((new Date(activeLease.lease_end_date) - new Date()) / (1000 * 60 * 60 * 24))
    : null;
  const isLeaseExpiringSoon = leaseDaysUntilExpiry !== null && leaseDaysUntilExpiry <= 60 && leaseDaysUntilExpiry > 0;

  // Calculate inspection stats
  const inspectionStats = completedInspections.reduce((acc, inspection) => {
    inspection.areas_data?.forEach(area => {
      area.items?.forEach(item => {
        if (item.condition === 'ok') acc.ok++;
        else if (item.condition === 'minor_issue') acc.minor++;
        else if (item.condition === 'major_issue') acc.major++;
      });
    });
    return acc;
  }, { ok: 0, minor: 0, major: 0 });

  const hasLocation = property.geocode?.lat && property.geocode?.lng;

  const statusColors = {
    scheduled: 'bg-blue-500/10 text-blue-500',
    in_progress: 'bg-amber-500/10 text-amber-500',
    completed: 'bg-green-500/10 text-green-500',
    reviewed: 'bg-emerald-500/10 text-emerald-500',
    approved: 'bg-purple-500/10 text-purple-500'
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('Properties')}>
              <Button variant="ghost" className="text-gray-400 hover:text-white">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white">{property.name || 'Property Dashboard'}</h1>
              <p className="text-gray-400 flex items-center gap-2 mt-1">
                <MapPin className="w-4 h-4" />
                {property.full_address || property.address}
              </p>
            </div>
          </div>
          {user?.role === 'admin' && (
            <div className="flex gap-2">
              <Link to={createPageUrl(`PropertyLogs?property_id=${propertyId}`)}>
                <Button variant="outline" className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10">
                  <FileText className="w-4 h-4 mr-2" />
                  View Logs
                </Button>
              </Link>
              <Link to={createPageUrl(`InspectionPerform?propertyId=${propertyId}`)}>
                <Button className="bg-emerald-500 hover:bg-emerald-600">
                  <Plus className="w-4 h-4 mr-2" />
                  New Inspection
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Lease Alert */}
        {isLeaseExpiringSoon && (
          <Card className="bg-amber-500/10 border-amber-500/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-400">Lease Expiring Soon</p>
                  <p className="text-xs text-gray-300 mt-1">
                    {leaseDaysUntilExpiry} days until expiry • Action required
                  </p>
                </div>
                <Link to={createPageUrl(`LeaseManagement`)}>
                  <Button size="sm" variant="outline" className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
                    View
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Total Inspections</p>
                  <p className="text-3xl font-bold text-white">{completedInspections.length}</p>
                </div>
                <div className="p-3 bg-emerald-500/10 rounded-lg">
                  <FileCheck2 className="w-6 h-6 text-emerald-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Upcoming</p>
                  <p className="text-3xl font-bold text-white">{upcomingInspections.length}</p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <Clock className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Open Work Orders</p>
                  <p className="text-3xl font-bold text-white">{openWorkOrders.length}</p>
                </div>
                <div className="p-3 bg-amber-500/10 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Critical Issues</p>
                  <p className="text-3xl font-bold text-white">{criticalWorkOrders.length}</p>
                </div>
                <div className="p-3 bg-red-500/10 rounded-lg">
                  <XCircle className="w-6 h-6 text-red-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Latest Inspection Summary */}
            {latestInspection && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="border-b border-[#2d3748]">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-white">Latest Inspection</CardTitle>
                    <Link to={createPageUrl(`InspectionReport?id=${latestInspection.id}`)}>
                      <Button variant="outline" size="sm" className="border-emerald-500/30 text-emerald-500">
                        <Eye className="w-3 h-3 mr-1" />
                        View Report
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-emerald-500/10 text-emerald-500">
                      {latestInspection.inspection_type}
                    </Badge>
                    <Badge className={statusColors[latestInspection.status]}>
                      {latestInspection.status.replace('_', ' ')}
                    </Badge>
                    <span className="text-sm text-gray-400">
                      {format(new Date(latestInspection.completed_date || latestInspection.scheduled_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                      <CheckCircle2 className="w-5 h-5 text-green-500 mb-1" />
                      <p className="text-lg font-bold text-white">
                        {latestInspection.areas_data?.reduce((sum, area) => 
                          sum + (area.items?.filter(i => i.condition === 'ok').length || 0), 0) || 0}
                      </p>
                      <p className="text-xs text-gray-400">OK</p>
                    </div>
                    <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/30">
                      <AlertCircle className="w-5 h-5 text-amber-500 mb-1" />
                      <p className="text-lg font-bold text-white">
                        {latestInspection.areas_data?.reduce((sum, area) => 
                          sum + (area.items?.filter(i => i.condition === 'minor_issue').length || 0), 0) || 0}
                      </p>
                      <p className="text-xs text-gray-400">Minor</p>
                    </div>
                    <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/30">
                      <XCircle className="w-5 h-5 text-red-500 mb-1" />
                      <p className="text-lg font-bold text-white">
                        {latestInspection.areas_data?.reduce((sum, area) => 
                          sum + (area.items?.filter(i => i.condition === 'major_issue').length || 0), 0) || 0}
                      </p>
                      <p className="text-xs text-gray-400">Major</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Work Orders */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-amber-500" />
                    Work Orders
                  </CardTitle>
                  {user?.role === 'admin' && (
                    <Link to={createPageUrl(`WorkOrders?property_id=${propertyId}`)}>
                      <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600">
                        <Plus className="w-3 h-3 mr-1" />
                        New
                      </Button>
                    </Link>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {workOrders.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Wrench className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No work orders for this property</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {workOrders.slice(0, 5).map((wo) => (
                      <Link key={wo.id} to={createPageUrl(`WorkOrderDetails?id=${wo.id}`)}>
                        <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-emerald-500/30 transition-all">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Badge className={
                                wo.priority === 'critical' ? 'bg-red-500/20 text-red-500' :
                                wo.priority === 'high' ? 'bg-amber-500/20 text-amber-500' :
                                wo.priority === 'medium' ? 'bg-blue-500/20 text-blue-500' :
                                'bg-gray-500/20 text-gray-500'
                              }>
                                {wo.priority}
                              </Badge>
                              <Badge className={
                                wo.status === 'completed' ? 'bg-green-500/20 text-green-500' :
                                wo.status === 'in_progress' ? 'bg-amber-500/20 text-amber-500' :
                                wo.status === 'approved' ? 'bg-emerald-500/20 text-emerald-500' :
                                'bg-gray-500/20 text-gray-500'
                              }>
                                {wo.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <span className="text-xs text-gray-500">
                              {format(new Date(wo.created_date), 'MMM d')}
                            </span>
                          </div>
                          <h4 className="text-sm font-semibold text-white mb-1">{wo.title}</h4>
                          {wo.description && (
                            <p className="text-xs text-gray-400 line-clamp-2">{wo.description}</p>
                          )}
                        </div>
                      </Link>
                    ))}
                    {workOrders.length > 5 && (
                      <Link to={createPageUrl(`WorkOrders?property_id=${propertyId}`)}>
                        <Button variant="outline" size="sm" className="w-full border-[#2d3748] text-gray-300">
                          View All ({workOrders.length})
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tabs for Documents and Entry Notices */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-white">Documents & Legal Notices</CardTitle>
                  {user?.role === 'admin' && (
                    <Button
                      size="sm"
                      onClick={() => setEntryNoticeUploadOpen(true)}
                      className="bg-emerald-500 hover:bg-emerald-600"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Entry Notice
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <Tabs defaultValue="documents" className="w-full">
                  <TabsList className="bg-[#1a2128] border border-[#2d3748] w-full">
                    <TabsTrigger value="documents" className="flex-1 data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-500">
                      Documents
                    </TabsTrigger>
                    <TabsTrigger value="entry-notices" className="flex-1 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-500">
                      Entry Notices
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="documents" className="mt-4">
                    <DocumentList
                      relatedEntityType="Property"
                      relatedEntityId={propertyId}
                      user={user}
                      title=""
                    />
                  </TabsContent>

                  <TabsContent value="entry-notices" className="mt-4">
                    <EntryNoticeList propertyId={propertyId} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Inspection Timeline */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-lg text-white">Inspection Timeline</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <Tabs defaultValue="past" className="w-full">
                  <TabsList className="bg-[#1a2128] border border-[#2d3748] w-full">
                    <TabsTrigger value="past" className="flex-1 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-500">
                      Past ({completedInspections.length})
                    </TabsTrigger>
                    <TabsTrigger value="upcoming" className="flex-1 data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-500">
                      Upcoming ({upcomingInspections.length})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="past" className="mt-4 space-y-3">
                    {completedInspections.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <FileCheck2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No completed inspections yet</p>
                      </div>
                    ) : (
                      completedInspections.slice(0, 5).map((inspection) => (
                        <div
                          key={inspection.id}
                          className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-emerald-500/30 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">
                                  {inspection.inspection_type}
                                </Badge>
                                <span className="text-sm text-gray-400">
                                  {format(new Date(inspection.completed_date || inspection.scheduled_date), 'MMM d, yyyy')}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500">
                                Inspector: {inspection.inspector_email || 'N/A'}
                              </p>
                            </div>
                            <Link to={createPageUrl(`InspectionReport?id=${inspection.id}`)}>
                              <Button variant="ghost" size="sm" className="text-emerald-500">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="upcoming" className="mt-4 space-y-3">
                    {upcomingInspections.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No upcoming inspections scheduled</p>
                      </div>
                    ) : (
                      upcomingInspections.map((inspection) => (
                        <div
                          key={inspection.id}
                          className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-blue-500/30 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge className="bg-blue-500/10 text-blue-500 text-xs">
                                  {inspection.inspection_type}
                                </Badge>
                                <Badge className={statusColors[inspection.status] + ' text-xs'}>
                                  {inspection.status.replace('_', ' ')}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-400 mb-1">
                                {format(new Date(inspection.scheduled_date), 'MMMM d, yyyy • h:mm a')}
                              </p>
                              <p className="text-xs text-gray-500">
                                Inspector: {inspection.inspector_email || 'Not assigned'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Map */}
            {hasLocation && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="border-b border-[#2d3748]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-emerald-500" />
                    Location
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-64 rounded-b-lg overflow-hidden">
                    <MapContainer
                      center={[property.geocode.lat, property.geocode.lng]}
                      zoom={15}
                      style={{ height: '100%', width: '100%' }}
                      zoomControl={false}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      />
                      <Marker position={[property.geocode.lat, property.geocode.lng]}>
                        <Popup>
                          <div className="text-sm">
                            <p className="font-semibold">{property.name}</p>
                            <p className="text-gray-600">{property.full_address || property.address}</p>
                          </div>
                        </Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Lease & Agreement Info */}
            {(activeLease || tenancyAgreements.length > 0) && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="border-b border-[#2d3748]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <FileCheck2 className="w-5 h-5 text-blue-500" />
                    Lease Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  {activeLease ? (
                    <>
                      <div>
                        <p className="text-xs text-gray-500 mb-2">Status</p>
                        <Badge className={
                          activeLease.status === 'active' ? 'bg-green-500/20 text-green-500' :
                          activeLease.status === 'expiring' ? 'bg-amber-500/20 text-amber-500' :
                          'bg-gray-500/20 text-gray-500'
                        }>
                          {activeLease.status}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Rent Amount</p>
                        <p className="text-lg font-bold text-white">
                          ${activeLease.rent_amount} 
                          <span className="text-sm text-gray-400 font-normal ml-1">/ {activeLease.rent_frequency}</span>
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Start Date</p>
                          <p className="text-sm text-white">
                            {format(new Date(activeLease.lease_start_date), 'MMM d, yyyy')}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">End Date</p>
                          <p className="text-sm text-white">
                            {activeLease.lease_end_date ? format(new Date(activeLease.lease_end_date), 'MMM d, yyyy') : 'Ongoing'}
                          </p>
                        </div>
                      </div>
                      {leaseDaysUntilExpiry !== null && (
                        <div className={`p-3 rounded-lg ${isLeaseExpiringSoon ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-blue-500/10 border border-blue-500/30'}`}>
                          <p className={`text-sm font-medium ${isLeaseExpiringSoon ? 'text-amber-400' : 'text-blue-400'}`}>
                            {leaseDaysUntilExpiry > 0 ? `${leaseDaysUntilExpiry} days until expiry` : 'Lease has expired'}
                          </p>
                        </div>
                      )}
                      <Link to={createPageUrl(`LeaseDetails?id=${activeLease.id}`)}>
                        <Button size="sm" className="w-full bg-blue-500 hover:bg-blue-600">
                          View Full Lease Details
                        </Button>
                      </Link>
                    </>
                  ) : tenancyAgreements.length > 0 ? (
                    <>
                      <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                        <p className="text-sm font-medium text-amber-400 mb-1">
                          {tenancyAgreements.length} Pending Agreement(s)
                        </p>
                        <p className="text-xs text-gray-400">
                          Form 18a extracted, awaiting conversion to active lease
                        </p>
                      </div>
                      <Link to={createPageUrl('TenancyAgreements')}>
                        <Button size="sm" variant="outline" className="w-full border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
                          Review Agreements
                        </Button>
                      </Link>
                    </>
                  ) : null}
                </CardContent>
              </Card>
            )}

            {/* Property Details */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-lg text-white">Property Details</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Type</p>
                  <Badge className="bg-emerald-500/10 text-emerald-500">
                    {property.property_type?.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <Badge className={
                    property.status === 'active' ? 'bg-green-500/20 text-green-500' :
                    property.status === 'vacant' ? 'bg-amber-500/20 text-amber-500' :
                    'bg-gray-500/20 text-gray-500'
                  }>
                    {property.status}
                  </Badge>
                </div>
                {property.capacity && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Capacity</p>
                    <p className="text-sm text-white">
                      {property.current_occupancy || 0} / {property.capacity}
                    </p>
                  </div>
                )}
                {property.manager_email && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Property Manager</p>
                    <p className="text-sm text-white">{property.manager_email}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Overall Health */}
            {inspectionStats.ok + inspectionStats.minor + inspectionStats.major > 0 && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="border-b border-[#2d3748]">
                  <CardTitle className="text-lg text-white">Overall Health</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Items OK</span>
                      <span className="text-sm font-semibold text-green-500">{inspectionStats.ok}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Minor Issues</span>
                      <span className="text-sm font-semibold text-amber-500">{inspectionStats.minor}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Major Issues</span>
                      <span className="text-sm font-semibold text-red-500">{inspectionStats.major}</span>
                    </div>
                    <div className="pt-3 border-t border-[#2d3748]">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">Health Score</span>
                        <span className="text-lg font-bold text-emerald-500">
                          {Math.round((inspectionStats.ok / (inspectionStats.ok + inspectionStats.minor + inspectionStats.major)) * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <EntryNoticeUploadDialog
        isOpen={entryNoticeUploadOpen}
        onClose={() => setEntryNoticeUploadOpen(false)}
        preselectedPropertyId={propertyId}
      />
    </div>
  );
}