import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Search,
  Plus,
  Calendar,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Wrench,
  Phone
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function PropertyLogs() {
  const urlParams = new URLSearchParams(window.location.search);
  const propertyId = urlParams.get('property_id');
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('provider');

  const { data: property } = useQuery({
    queryKey: ['property', propertyId],
    queryFn: async () => {
      const properties = await dataClient.entities.Property.list();
      return properties.find(p => p.id === propertyId);
    },
    enabled: !!propertyId
  });

  const { data: providerLogs = [], isLoading: loadingProvider } = useQuery({
    queryKey: ['provider-logs', propertyId],
    queryFn: () => dataClient.entities.ProviderMaintenanceLog.filter({ property_id: propertyId }),
    enabled: !!propertyId,
    initialData: []
  });

  const { data: lessorLogs = [], isLoading: loadingLessor } = useQuery({
    queryKey: ['lessor-logs', propertyId],
    queryFn: () => dataClient.entities.LessorRepairRegister.filter({ property_id: propertyId }),
    enabled: !!propertyId,
    initialData: []
  });

  const { data: evidenceLogs = [], isLoading: loadingEvidence } = useQuery({
    queryKey: ['evidence-logs', propertyId],
    queryFn: () => dataClient.entities.InspectionLinkedEvidence.filter({ property_id: propertyId }),
    enabled: !!propertyId,
    initialData: []
  });

  const filteredProviderLogs = providerLogs.filter(log =>
    log.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.performed_by?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLessorLogs = lessorLogs.filter(log =>
    log.description_of_issue?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.reported_to?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEvidenceLogs = evidenceLogs.filter(log =>
    log.area_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.item_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusConfig = {
    pending: { color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Clock },
    completed: { color: 'text-green-500', bg: 'bg-green-500/10', icon: CheckCircle2 },
    cancelled: { color: 'text-gray-500', bg: 'bg-gray-500/10', icon: AlertCircle },
    reported: { color: 'text-blue-500', bg: 'bg-blue-500/10', icon: AlertCircle },
    acknowledged: { color: 'text-cyan-500', bg: 'bg-cyan-500/10', icon: Clock },
    in_progress: { color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Wrench },
    rejected: { color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertCircle }
  };

  if (!propertyId) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No Property Selected</h2>
            <p className="text-gray-400">Please select a property to view logs</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Property Logs</h1>
            <p className="text-gray-400">{property?.address || 'Loading...'}</p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Wrench className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Provider Actions</span>
              </div>
              <p className="text-2xl font-bold text-white">{providerLogs.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Phone className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Lessor Reports</span>
              </div>
              <p className="text-2xl font-bold text-white">{lessorLogs.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <ImageIcon className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Evidence Items</span>
              </div>
              <p className="text-2xl font-bold text-white">{evidenceLogs.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-xs text-gray-400">Total Logs</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {providerLogs.length + lessorLogs.length + evidenceLogs.length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[#151b23] border-[#2d3748] text-white"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <TabsList className="bg-[#151b23] border border-[#2d3748]">
              <TabsTrigger value="provider">Provider Maintenance</TabsTrigger>
              <TabsTrigger value="lessor">Lessor Repairs</TabsTrigger>
              <TabsTrigger value="evidence">Inspection Evidence</TabsTrigger>
            </TabsList>


          </div>

          {/* Provider Maintenance Tab */}
          <TabsContent value="provider">
            {loadingProvider ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-[#1a2128] rounded w-3/4 mb-2" />
                      <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredProviderLogs.length === 0 ? (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardContent className="p-12 text-center">
                  <Wrench className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No maintenance logs</h3>
                  <p className="text-gray-400">Start tracking provider maintenance actions</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredProviderLogs.map(log => {
                  const config = statusConfig[log.status] || statusConfig.completed;
                  const StatusIcon = config.icon;

                  return (
                    <Card key={log.id} className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row gap-4">
                          <div className={`p-3 rounded-xl ${config.bg} shrink-0`}>
                            <StatusIcon className={`w-6 h-6 ${config.color}`} />
                          </div>

                          <div className="flex-1 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Badge className={`${config.bg} ${config.color} text-xs`}>
                                    {log.action_type.replace('_', ' ').toUpperCase()}
                                  </Badge>
                                  <Badge className={`${config.bg} ${config.color} text-xs`}>
                                    {log.status}
                                  </Badge>
                                </div>
                                <h3 className="font-semibold text-white">{log.description}</h3>
                              </div>
                              {log.cost && (
                                <div className="flex items-center gap-1 text-emerald-500">
                                  <DollarSign className="w-4 h-4" />
                                  <span className="font-semibold">${log.cost.toLocaleString()}</span>
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>{format(new Date(log.date_of_action), 'MMM d, yyyy')}</span>
                              </div>
                              {log.performed_by && (
                                <div className="flex items-center gap-1">
                                  <span className="text-gray-600">By:</span>
                                  <span>{log.performed_by}</span>
                                </div>
                              )}
                            </div>

                            {log.notes && (
                              <p className="text-sm text-gray-400 bg-[#1a2128] p-3 rounded-lg">
                                {log.notes}
                              </p>
                            )}

                            {log.photos_after_maintenance?.length > 0 && (
                              <div className="flex gap-2 flex-wrap">
                                {log.photos_after_maintenance.map((photo, idx) => (
                                  <img
                                    key={idx}
                                    src={photo}
                                    alt={`Evidence ${idx + 1}`}
                                    className="w-24 h-24 object-cover rounded-lg cursor-pointer hover:opacity-80"
                                    onClick={() => window.open(photo, '_blank')}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Lessor Repair Tab */}
          <TabsContent value="lessor">
            {loadingLessor ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-[#1a2128] rounded w-3/4 mb-2" />
                      <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredLessorLogs.length === 0 ? (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardContent className="p-12 text-center">
                  <Phone className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No lessor reports</h3>
                  <p className="text-gray-400">Track repairs reported to agent or lessor</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredLessorLogs.map(log => {
                  const config = statusConfig[log.status] || statusConfig.reported;
                  const StatusIcon = config.icon;

                  return (
                    <Card key={log.id} className="bg-[#151b23] border-[#2d3748] hover:border-blue-500/30 transition-all">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row gap-4">
                          <div className={`p-3 rounded-xl ${config.bg} shrink-0`}>
                            <StatusIcon className={`w-6 h-6 ${config.color}`} />
                          </div>

                          <div className="flex-1 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Badge className={`${config.bg} ${config.color} text-xs`}>
                                    {log.status}
                                  </Badge>
                                  {log.method_of_report && (
                                    <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                                      {log.method_of_report}
                                    </Badge>
                                  )}
                                </div>
                                <h3 className="font-semibold text-white">{log.description_of_issue}</h3>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>Reported: {format(new Date(log.date_reported), 'MMM d, yyyy')}</span>
                              </div>
                              {log.reported_to && (
                                <div className="flex items-center gap-1">
                                  <Phone className="w-4 h-4" />
                                  <span>{log.reported_to}</span>
                                </div>
                              )}
                              {log.agent_reference_number && (
                                <div className="flex items-center gap-1">
                                  <span className="text-gray-600">Ref:</span>
                                  <span>{log.agent_reference_number}</span>
                                </div>
                              )}
                            </div>

                            {log.response_received_date && (
                              <div className="text-sm text-gray-400 bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/20">
                                <span className="text-emerald-500 font-medium">Response Received: </span>
                                {format(new Date(log.response_received_date), 'MMM d, yyyy')}
                              </div>
                            )}

                            {log.lessor_action_taken && (
                              <p className="text-sm text-gray-400 bg-[#1a2128] p-3 rounded-lg">
                                <span className="text-white font-medium">Action Taken: </span>
                                {log.lessor_action_taken}
                              </p>
                            )}

                            {log.notes && (
                              <p className="text-sm text-gray-400 bg-[#1a2128] p-3 rounded-lg">
                                {log.notes}
                              </p>
                            )}

                            {log.photos_of_issue?.length > 0 && (
                              <div className="flex gap-2 flex-wrap">
                                {log.photos_of_issue.map((photo, idx) => (
                                  <img
                                    key={idx}
                                    src={photo}
                                    alt={`Issue ${idx + 1}`}
                                    className="w-24 h-24 object-cover rounded-lg cursor-pointer hover:opacity-80"
                                    onClick={() => window.open(photo, '_blank')}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Inspection Evidence Tab */}
          <TabsContent value="evidence">
            {loadingEvidence ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-[#1a2128] rounded w-3/4 mb-2" />
                      <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredEvidenceLogs.length === 0 ? (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardContent className="p-12 text-center">
                  <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No inspection evidence</h3>
                  <p className="text-gray-400">Evidence photos are automatically logged during inspections</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEvidenceLogs.map(log => (
                  <Card key={log.id} className="bg-[#151b23] border-[#2d3748] hover:border-purple-500/30 transition-all">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <Badge className="bg-purple-500/20 text-purple-400 text-xs mb-2">
                              {log.area_name}
                            </Badge>
                            <h3 className="font-semibold text-white text-sm">{log.item_name}</h3>
                          </div>
                          <div className="text-xs text-gray-500">
                            {format(new Date(log.timestamp), 'MMM d, yyyy')}
                          </div>
                        </div>

                        {log.photo_url && (
                          <img
                            src={log.photo_url}
                            alt={`${log.area_name} - ${log.item_name}`}
                            className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80"
                            onClick={() => window.open(log.photo_url, '_blank')}
                          />
                        )}

                        {log.notes && (
                          <p className="text-xs text-gray-400 bg-[#1a2128] p-2 rounded">
                            {log.notes}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}