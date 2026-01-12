import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { isAdmin } from '@/components/utils/permissions';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  Search,
  Download,
  Eye,
  UserCheck,
  UserX,
  Phone,
  Mail,
  Briefcase,
  Shield,
  CheckCircle2,
  Loader2,
  Edit,
  Plus
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import StaffDetailsDialog from '../components/staff/StaffDetailsDialog';
import StaffImportPreviewDialog from '../components/staff/StaffImportPreviewDialog';
import StaffEditDialog from '../components/staff/StaffEditDialog';
import CreateStaffDialog from '../components/staff/CreateStaffDialog';

export default function StaffManagement() {
  const { user, loading } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const {
    data: staff = [],
    isLoading,
    error: staffError,
    refetch: refetchStaff,
  } = useQuery({
    queryKey: ['staff'],
    queryFn: () => dataClient.entities.Staff.list('-created_date'),
    enabled: !loading && isAdmin(user),
    retry: false,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => dataClient.entities.Staff.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success('Staff member updated');
    },
  });

  const handleImportComplete = () => {
    queryClient.invalidateQueries({ queryKey: ['staff'] });
  };

  const toggleInspectorRole = async (staffMember) => {
    updateMutation.mutate({
      id: staffMember.id,
      data: { is_inspector: !staffMember.is_inspector }
    });
  };

  const filteredStaff = staff
    .filter(member => {
      const matchesSearch = 
        member.staff_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.position?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const nameA = a.staff_name?.toLowerCase() || '';
      const nameB = b.staff_name?.toLowerCase() || '';
      return nameA.localeCompare(nameB);
    });

  const statusConfig = {
    active: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    inactive: { icon: UserX, color: 'text-gray-500', bg: 'bg-gray-500/10' },
    terminated: { icon: UserX, color: 'text-red-500', bg: 'bg-red-500/10' },
    on_leave: { icon: UserCheck, color: 'text-amber-500', bg: 'bg-amber-500/10' }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Admin Access Required</h3>
              <p className="text-gray-400">Only administrators can manage staff members.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Staff Management</h1>
            <p className="text-gray-400">Manage staff members and inspector assignments</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => setIsCreateOpen(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Staff
            </Button>
            <Button 
              onClick={() => setIsImportDialogOpen(true)}
              variant="outline"
              className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
            >
              <Download className="w-4 h-4 mr-2" />
              Import
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              placeholder="Search by name, email, or position..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#151b23] border-[#2d3748] text-white placeholder:text-gray-500 focus:border-emerald-500"
            />
          </div>
          <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full md:w-auto">
            <TabsList className="bg-[#151b23] border border-[#2d3748] w-full md:w-auto">
              <TabsTrigger value="all" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-500">All</TabsTrigger>
              <TabsTrigger value="active" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-500">Active</TabsTrigger>
              <TabsTrigger value="on_leave" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-500">On Leave</TabsTrigger>
              <TabsTrigger value="inactive" className="data-[state=active]:bg-gray-500/20 data-[state=active]:text-gray-500">Inactive</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Staff List */}
        {staffError ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">Failed to load staff</h3>
                  <p className="text-sm text-gray-400 break-all">{staffError.message}</p>
                </div>
                <Button
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                  onClick={() => refetchStaff()}
                >
                  Retry
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                <CardContent className="p-6 space-y-3">
                  <div className="h-4 bg-[#1a2128] rounded w-3/4" />
                  <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredStaff.length === 0 ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                {searchTerm || statusFilter !== 'all' ? 'No staff members found' : 'No staff members yet'}
              </h3>
              <p className="text-gray-400 mb-6">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Import staff members from your external system'
                }
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <Button 
                  onClick={() => setIsImportDialogOpen(true)}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Import Staff
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredStaff.map((member) => {
              const config = statusConfig[member.status] || statusConfig.active;
              const StatusIcon = config.icon;

              return (
                <Card 
                  key={member.id} 
                  className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all"
                >
                  <CardContent className="p-4 md:p-6">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      {/* Avatar & Status */}
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl ${config.bg} shrink-0`}>
                          <StatusIcon className={`w-6 h-6 ${config.color}`} />
                        </div>

                        {/* Main Info */}
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-white text-lg">
                              {member.staff_name}
                            </h3>
                            {member.is_inspector && (
                              <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">
                                <Shield className="w-3 h-3 mr-1" />
                                Inspector
                              </Badge>
                            )}
                            <Badge className={`${config.bg} ${config.color} text-xs`}>
                              {member.status.replace('_', ' ')}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-400">
                            {member.position && (
                              <div className="flex items-center gap-1">
                                <Briefcase className="w-4 h-4" />
                                <span>{member.position}</span>
                              </div>
                            )}
                            {member.email && (
                              <div className="flex items-center gap-1">
                                <Mail className="w-4 h-4" />
                                <span className="truncate">{member.email}</span>
                              </div>
                            )}
                            {member.mobile_phone && (
                              <div className="flex items-center gap-1">
                                <Phone className="w-4 h-4" />
                                <span>{member.mobile_phone}</span>
                              </div>
                            )}
                            {member.emp_basis && (
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600">Type:</span>
                                <span className="capitalize">{member.emp_basis.replace('_', ' ')}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 shrink-0 md:ml-auto">
                        <Button
                          onClick={() => {
                            setSelectedStaff(member);
                            setIsEditOpen(true);
                          }}
                          variant="outline"
                          size="sm"
                          className="border-[#2d3748] text-gray-300 hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/30"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => {
                            setSelectedStaff(member);
                            setIsDetailsOpen(true);
                          }}
                          variant="outline"
                          size="sm"
                          className="border-[#2d3748] text-gray-300 hover:bg-blue-500/10 hover:text-blue-500 hover:border-blue-500/30"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <StaffDetailsDialog
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedStaff(null);
        }}
        staff={selectedStaff}
      />

      <StaffEditDialog
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedStaff(null);
        }}
        staff={selectedStaff}
      />

      <CreateStaffDialog
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      <StaffImportPreviewDialog
        isOpen={isImportDialogOpen}
        onClose={() => setIsImportDialogOpen(false)}
        onImportComplete={handleImportComplete}
      />
    </div>
  );
}