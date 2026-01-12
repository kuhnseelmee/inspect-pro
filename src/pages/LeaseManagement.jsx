import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Calendar,
  DollarSign,
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  Building2,
  Eye,
  FileCheck
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { hasPermission } from '../components/utils/permissions';
import LeaseFormDialog from '../components/leases/LeaseFormDialog';

export default function LeaseManagement() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterProperty, setFilterProperty] = useState('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingLease, setEditingLease] = useState(null);

  const canManage = hasPermission(user, 'properties', 'edit');

  const { data: leases = [], isLoading: leasesLoading } = useQuery({
    queryKey: ['leases'],
    queryFn: () => dataClient.entities.Lease.list('-lease_start_date'),
    initialData: []
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const { data: tenants = [] } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => dataClient.entities.Tenant.list(),
    initialData: []
  });

  // Calculate lease status and days until expiry
  const getLeaseStatus = (lease) => {
    const today = new Date();
    const endDate = new Date(lease.lease_end_date);
    const daysUntilExpiry = differenceInDays(endDate, today);

    if (lease.status === 'terminated') {
      return { status: 'terminated', label: 'Terminated', color: 'bg-gray-500/10 text-gray-500', daysLeft: null };
    }
    if (lease.status === 'expired' || daysUntilExpiry < 0) {
      return { status: 'expired', label: 'Expired', color: 'bg-red-500/10 text-red-500', daysLeft: daysUntilExpiry };
    }
    if (daysUntilExpiry <= 30) {
      return { status: 'expiring', label: `${daysUntilExpiry}d left`, color: 'bg-orange-500/10 text-orange-500', daysLeft: daysUntilExpiry };
    }
    if (daysUntilExpiry <= 90) {
      return { status: 'active', label: `${daysUntilExpiry}d left`, color: 'bg-amber-500/10 text-amber-500', daysLeft: daysUntilExpiry };
    }
    return { status: 'active', label: 'Active', color: 'bg-green-500/10 text-green-500', daysLeft: daysUntilExpiry };
  };

  // Filter leases
  const filteredLeases = leases.filter(lease => {
    const property = properties.find(p => p.id === lease.property_id);
    const leaseStatus = getLeaseStatus(lease);
    
    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const matchesNumber = lease.lease_number?.toLowerCase().includes(search);
      const matchesProperty = property?.name?.toLowerCase().includes(search) || 
                             property?.address?.toLowerCase().includes(search);
      const matchesTenant = lease.tenant_ids?.some(tid => {
        const tenant = tenants.find(t => t.id === tid);
        return tenant?.full_name?.toLowerCase().includes(search) ||
               tenant?.email?.toLowerCase().includes(search);
      });
      
      if (!matchesNumber && !matchesProperty && !matchesTenant) return false;
    }
    
    // Status filter
    if (filterStatus !== 'all') {
      if (filterStatus === 'expiring' && leaseStatus.status !== 'expiring') return false;
      if (filterStatus === 'expired' && leaseStatus.status !== 'expired') return false;
      if (filterStatus === 'active' && (leaseStatus.status !== 'active' && leaseStatus.status !== 'expiring')) return false;
      if (filterStatus === 'terminated' && leaseStatus.status !== 'terminated') return false;
    }
    
    // Property filter
    if (filterProperty !== 'all' && lease.property_id !== filterProperty) return false;
    
    return true;
  });

  // Statistics
  const stats = {
    total: leases.length,
    active: leases.filter(l => getLeaseStatus(l).status === 'active' || getLeaseStatus(l).status === 'expiring').length,
    expiring: leases.filter(l => getLeaseStatus(l).status === 'expiring').length,
    expired: leases.filter(l => getLeaseStatus(l).status === 'expired').length
  };

  if (!hasPermission(user, 'properties', 'view')) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
              <p className="text-gray-400">You don't have permission to view leases.</p>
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <FileText className="w-8 h-8 text-emerald-500" />
              Lease Management
            </h1>
            <p className="text-gray-400">Track and manage property leases</p>
          </div>
          {canManage && (
            <Button
              onClick={() => {
                setEditingLease(null);
                setShowCreateDialog(true);
              }}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Lease
            </Button>
          )}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Leases</p>
                  <p className="text-2xl font-bold text-white">{stats.total}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Active</p>
                  <p className="text-2xl font-bold text-green-500">{stats.active}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Expiring Soon</p>
                  <p className="text-2xl font-bold text-orange-500">{stats.expiring}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Expired</p>
                  <p className="text-2xl font-bold text-red-500">{stats.expired}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by lease number, property, or tenant..."
                  className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-40 bg-[#1a2128] border-[#2d3748] text-white">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="expiring">Expiring Soon</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                      <SelectItem value="terminated">Terminated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Select value={filterProperty} onValueChange={setFilterProperty}>
                  <SelectTrigger className="w-48 bg-[#1a2128] border-[#2d3748] text-white">
                    <SelectValue placeholder="Property" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Properties</SelectItem>
                    {properties.map(prop => (
                      <SelectItem key={prop.id} value={prop.id}>
                        {prop.name || prop.address}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leases List */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">
              Leases ({filteredLeases.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {leasesLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-24 bg-[#1a2128] rounded-lg animate-pulse" />
                ))}
              </div>
            ) : filteredLeases.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">No leases found</p>
                <p className="text-sm">
                  {searchTerm || filterStatus !== 'all' || filterProperty !== 'all'
                    ? 'Try adjusting your filters'
                    : 'Create your first lease to get started'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLeases.map(lease => {
                  const property = properties.find(p => p.id === lease.property_id);
                  const leaseStatus = getLeaseStatus(lease);
                  const tenantNames = lease.tenant_ids?.map(tid => {
                    const tenant = tenants.find(t => t.id === tid);
                    return tenant?.full_name || tenant?.email || 'Unknown';
                  }).join(', ');

                  return (
                    <div
                      key={lease.id}
                      className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-emerald-500/30 transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-white">
                              {lease.lease_number || `Lease #${lease.id.slice(0, 8)}`}
                            </h3>
                            <Badge className={leaseStatus.color}>
                              {leaseStatus.label}
                            </Badge>
                            {lease.source_type === 'form_18a' && (
                              <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                                <FileCheck className="w-3 h-3 mr-1" />
                                Form 18a
                              </Badge>
                            )}
                          </div>

                          <div className="grid md:grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-400">
                              <Building2 className="w-4 h-4" />
                              <span>{property?.name || property?.address || 'Unknown Property'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-400">
                              <Users className="w-4 h-4" />
                              <span className="truncate">{tenantNames || 'No tenants'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-400">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {format(new Date(lease.lease_start_date), 'MMM d, yyyy')} - {format(new Date(lease.lease_end_date), 'MMM d, yyyy')}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-400">
                              <DollarSign className="w-4 h-4" />
                              <span>
                                ${lease.rent_amount?.toLocaleString()} / {lease.rent_frequency}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Link to={createPageUrl(`LeaseDetails?id=${lease.id}`)}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showCreateDialog && (
        <LeaseFormDialog
          isOpen={showCreateDialog}
          onClose={() => {
            setShowCreateDialog(false);
            setEditingLease(null);
          }}
          lease={editingLease}
          properties={properties}
          tenants={tenants}
        />
      )}
    </div>
  );
}