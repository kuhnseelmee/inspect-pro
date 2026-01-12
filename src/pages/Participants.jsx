import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Search,
  Plus,
  Edit,
  Eye,
  Phone,
  Mail,
  MapPin,
  UserCheck,
  UserX,
  FileText,
  AlertCircle,
  Upload,
  LayoutGrid,
  List,
  Table2,
  ArrowUpDown,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import ParticipantFormDialog from '@/components/participants/ParticipantFormDialog';
import ParticipantDetailsDialog from '@/components/participants/ParticipantDetailsDialog';
import ParticipantCSVUpload from '@/components/participants/ParticipantCSVUpload';
import EntityEnrichmentDialog from '@/components/enrichment/EntityEnrichmentDialog';

export default function Participants() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [careLevelFilter, setCareLevelFilter] = useState('all');
  const [formDialog, setFormDialog] = useState({ open: false, participant: null });
  const [detailsDialog, setDetailsDialog] = useState(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'grid', 'list', 'table'
  const [sortBy, setSortBy] = useState('name'); // 'name', 'created', 'status'
  const [enrichmentDialog, setEnrichmentDialog] = useState(null);

  const {
    data: participants = [],
    isLoading,
    error: participantsError,
    refetch: refetchParticipants,
  } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataClient.entities.Participant.list('-created_date'),
    staleTime: 60000,
    retry: false,
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: [],
    staleTime: 300000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const filteredParticipants = participants
    .filter(p => {
      const matchesSearch = 
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.ndis_number?.includes(searchTerm) ||
        p.email?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesCareLevel = careLevelFilter === 'all' || p.care_level === careLevelFilter;
      
      return matchesSearch && matchesStatus && matchesCareLevel;
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
        const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();
        return nameA.localeCompare(nameB);
      } else if (sortBy === 'created') {
        return new Date(b.created_date) - new Date(a.created_date);
      } else if (sortBy === 'status') {
        return a.status.localeCompare(b.status);
      }
      return 0;
    });

  const stats = {
    total: participants.length,
    active: participants.filter(p => p.status === 'active').length,
    inactive: participants.filter(p => p.status === 'inactive').length,
    high_care: participants.filter(p => p.care_level === 'high' || p.care_level === 'intensive').length
  };

  const statusColors = {
    active: 'bg-emerald-500/20 text-emerald-400',
    inactive: 'bg-gray-500/20 text-gray-400',
    discharged: 'bg-red-500/20 text-red-400',
    on_hold: 'bg-amber-500/20 text-amber-400'
  };

  const careLevelColors = {
    low: 'bg-blue-500/20 text-blue-400',
    medium: 'bg-cyan-500/20 text-cyan-400',
    high: 'bg-orange-500/20 text-orange-400',
    intensive: 'bg-red-500/20 text-red-400'
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Participants</h1>
            <p className="text-gray-400">NDIS participant management and care coordination</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => setUploadDialogOpen(true)}
              variant="outline"
              className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
            >
              <Upload className="w-4 h-4 mr-2" />
              Bulk Import
            </Button>
            <Button 
              onClick={() => setFormDialog({ open: true, participant: null })}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Participant
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Total</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <UserCheck className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Active</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.active}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <UserX className="w-4 h-4 text-gray-500" />
                <span className="text-xs text-gray-400">Inactive</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.inactive}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-orange-500" />
                <span className="text-xs text-gray-400">High Care</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.high_care}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters & View Options */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  onClick={() => setViewMode('grid')}
                  className={viewMode === 'grid' ? 'bg-emerald-500 hover:bg-emerald-600' : 'border-[#2d3748] text-gray-400'}
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  onClick={() => setViewMode('list')}
                  className={viewMode === 'list' ? 'bg-emerald-500 hover:bg-emerald-600' : 'border-[#2d3748] text-gray-400'}
                >
                  <List className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant={viewMode === 'table' ? 'default' : 'outline'}
                  onClick={() => setViewMode('table')}
                  className={viewMode === 'table' ? 'bg-emerald-500 hover:bg-emerald-600' : 'border-[#2d3748] text-gray-400'}
                >
                  <Table2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white text-sm"
                >
                  <option value="name">Sort by Name</option>
                  <option value="created">Sort by Created Date</option>
                  <option value="status">Sort by Status</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search by name, NDIS number, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="discharged">Discharged</option>
                <option value="on_hold">On Hold</option>
              </select>

              <select
                value={careLevelFilter}
                onChange={(e) => setCareLevelFilter(e.target.value)}
                className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
              >
                <option value="all">All Care Levels</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="intensive">Intensive</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Participants List */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">
              Participants ({filteredParticipants.length})
            </CardTitle>
          </CardHeader>
           <CardContent className="p-0">
             {participantsError ? (
               <div className="p-8 space-y-3">
                 <div className="flex items-start justify-between gap-4">
                   <div>
                     <h3 className="text-lg font-semibold text-white">Failed to load participants</h3>
                     <p className="text-sm text-gray-400 break-all">{participantsError.message}</p>
                   </div>
                   <Button
                     variant="outline"
                     className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                     onClick={() => refetchParticipants()}
                   >
                     <RefreshCw className="w-4 h-4 mr-2" />
                     Retry
                   </Button>
                 </div>
               </div>
             ) : isLoading ? (
               <div className="p-8 text-center">
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
               </div>
             ) : filteredParticipants.length === 0 ? (
              <div className="p-8 text-center">
                <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">No participants found</p>
                <Button
                  onClick={() => setFormDialog({ open: true, participant: null })}
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-500"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Participant
                </Button>
              </div>
            ) : (
              <>
                {/* Grid View */}
                {viewMode === 'grid' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                    {filteredParticipants.map((participant) => {
                      const property = properties.find(p => p.id === participant.property_id);
                      return (
                        <Card key={participant.id} className="bg-[#1a2128] border-[#2d3748] hover:border-emerald-500/30 transition-colors">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                                <span className="text-lg font-bold text-purple-400">
                                  {participant.first_name?.[0]}{participant.last_name?.[0]}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-white truncate">
                                  {participant.first_name} {participant.last_name}
                                </h3>
                                {participant.preferred_name && (
                                  <p className="text-xs text-gray-400">"{participant.preferred_name}"</p>
                                )}
                              </div>
                            </div>

                            <div className="flex gap-2 mb-3">
                              <Badge className={`${statusColors[participant.status]} text-xs`}>
                                {participant.status}
                              </Badge>
                              <Badge className={`${careLevelColors[participant.care_level]} text-xs`}>
                                {participant.care_level}
                              </Badge>
                            </div>

                            <div className="space-y-2 text-sm mb-4">
                              {participant.ndis_number && (
                                <div className="flex items-center gap-2 text-gray-400">
                                  <FileText className="w-3 h-3" />
                                  <span className="truncate">{participant.ndis_number}</span>
                                </div>
                              )}
                              {participant.email && (
                                <div className="flex items-center gap-2 text-gray-400">
                                  <Mail className="w-3 h-3" />
                                  <span className="truncate">{participant.email}</span>
                                </div>
                              )}
                              {participant.mobile_phone && (
                                <div className="flex items-center gap-2 text-gray-400">
                                  <Phone className="w-3 h-3" />
                                  <span>{participant.mobile_phone}</span>
                                </div>
                              )}
                            </div>

                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDetailsDialog(participant)}
                                className="text-blue-500 hover:text-blue-400"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setFormDialog({ open: true, participant })}
                                className="text-purple-500 hover:text-purple-400"
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEnrichmentDialog({
                                  entityType: 'Participant',
                                  entityId: participant.id,
                                  entityName: `${participant.first_name} ${participant.last_name}`
                                })}
                                className="text-emerald-500 hover:text-emerald-400"
                              >
                                <Sparkles className="w-4 h-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}

                {/* List View */}
                {viewMode === 'list' && (
                  <div>
                    {filteredParticipants.map((participant) => {
                      const property = properties.find(p => p.id === participant.property_id);
                      
                      return (
                        <div 
                          key={participant.id}
                          className="border-b border-[#2d3748] last:border-0 p-4 hover:bg-[#1a2128] transition-colors"
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                              <span className="text-lg font-bold text-purple-400">
                                {participant.first_name?.[0]}{participant.last_name?.[0]}
                              </span>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-4 mb-2">
                                <div>
                                  <h3 className="font-semibold text-white text-lg">
                                    {participant.first_name} {participant.last_name}
                                    {participant.preferred_name && (
                                      <span className="text-sm text-gray-400 ml-2">
                                        "{participant.preferred_name}"
                                      </span>
                                    )}
                                  </h3>
                                  {participant.ndis_number && (
                                    <p className="text-sm text-gray-400 flex items-center gap-1 mt-1">
                                      <FileText className="w-3 h-3" />
                                      NDIS: {participant.ndis_number}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <Badge className={statusColors[participant.status]}>
                                    {participant.status}
                                  </Badge>
                                  <Badge className={careLevelColors[participant.care_level]}>
                                    {participant.care_level} care
                                  </Badge>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-400 mb-3">
                                {participant.email && (
                                  <div className="flex items-center gap-2">
                                    <Mail className="w-3 h-3" />
                                    <span className="truncate">{participant.email}</span>
                                  </div>
                                )}
                                {participant.mobile_phone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="w-3 h-3" />
                                    <span>{participant.mobile_phone}</span>
                                  </div>
                                )}
                                {property && (
                                  <div className="flex items-center gap-2">
                                    <MapPin className="w-3 h-3" />
                                    <span className="truncate">{property.name || property.address}</span>
                                  </div>
                                )}
                              </div>

                              {participant.funding_type && (
                                <Badge variant="outline" className="border-[#2d3748] text-gray-400 mb-3">
                                  {participant.funding_type}
                                </Badge>
                              )}

                              <div className="flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setDetailsDialog(participant)}
                                  className="text-blue-500 hover:text-blue-400"
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View Details
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setFormDialog({ open: true, participant })}
                                  className="text-purple-500 hover:text-purple-400"
                                >
                                  <Edit className="w-4 h-4 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEnrichmentDialog({
                                    entityType: 'Participant',
                                    entityId: participant.id,
                                    entityName: `${participant.first_name} ${participant.last_name}`
                                  })}
                                  className="text-emerald-500 hover:text-emerald-400"
                                >
                                  <Sparkles className="w-4 h-4 mr-1" />
                                  Enrich
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Table View */}
                {viewMode === 'table' && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-[#1a2128] border-b-2 border-[#2d3748]">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">NDIS Number</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Contact</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Care Level</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2d3748]">
                        {filteredParticipants.map((participant) => (
                          <tr key={participant.id} className="hover:bg-[#1a2128] transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                                  <span className="text-sm font-bold text-purple-400">
                                    {participant.first_name?.[0]}{participant.last_name?.[0]}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-medium text-white">
                                    {participant.first_name} {participant.last_name}
                                  </p>
                                  {participant.preferred_name && (
                                    <p className="text-xs text-gray-500">"{participant.preferred_name}"</p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-400 font-mono">
                              {participant.ndis_number || '-'}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-400">
                              <div className="space-y-1">
                                {participant.email && (
                                  <div className="flex items-center gap-1">
                                    <Mail className="w-3 h-3" />
                                    <span className="truncate max-w-[200px]">{participant.email}</span>
                                  </div>
                                )}
                                {participant.mobile_phone && (
                                  <div className="flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    <span>{participant.mobile_phone}</span>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Badge className={statusColors[participant.status]}>
                                {participant.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              <Badge className={careLevelColors[participant.care_level]}>
                                {participant.care_level}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setDetailsDialog(participant)}
                                  className="text-blue-500 hover:text-blue-400"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setFormDialog({ open: true, participant })}
                                  className="text-purple-500 hover:text-purple-400"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEnrichmentDialog({
                                    entityType: 'Participant',
                                    entityId: participant.id,
                                    entityName: `${participant.first_name} ${participant.last_name}`
                                  })}
                                  className="text-emerald-500 hover:text-emerald-400"
                                >
                                  <Sparkles className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {formDialog.open && (
        <ParticipantFormDialog
          isOpen={formDialog.open}
          participant={formDialog.participant}
          onClose={() => setFormDialog({ open: false, participant: null })}
        />
      )}

      {detailsDialog && (
        <ParticipantDetailsDialog
          participant={detailsDialog}
          isOpen={!!detailsDialog}
          onClose={() => setDetailsDialog(null)}
        />
      )}

      <ParticipantCSVUpload
        isOpen={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
      />

      {enrichmentDialog && (
        <EntityEnrichmentDialog
          isOpen={!!enrichmentDialog}
          onClose={() => setEnrichmentDialog(null)}
          entityType={enrichmentDialog.entityType}
          entityId={enrichmentDialog.entityId}
          entityName={enrichmentDialog.entityName}
        />
      )}
    </div>
  );
}