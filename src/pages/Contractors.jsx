import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { canManageStaff } from '../components/utils/permissions';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Users,
  Search,
  Star,
  Wrench,
  Clock,
  AlertCircle,
  CheckCircle2,
  Shield,
  FileText,
  Eye,
  TrendingUp,
  Plus,
  Edit
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import ContractorFormDialog from '../components/contractors/ContractorFormDialog';
import ContractorDetailsDialog from '../components/contractors/ContractorDetailsDialog';

export default function Contractors() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedContractor, setSelectedContractor] = useState(null);
  const [editingContractor, setEditingContractor] = useState(null);

  const { data: contractors = [], isLoading } = useQuery({
    queryKey: ['contractors'],
    queryFn: () => dataClient.entities.Staff.filter({ emp_basis: 'contractor' }),
    initialData: []
  });

  const { data: workOrders = [] } = useQuery({
    queryKey: ['workOrders'],
    queryFn: () => dataClient.entities.WorkOrder.list('-created_date'),
    initialData: []
  });

  const { data: quotes = [] } = useQuery({
    queryKey: ['quotes'],
    queryFn: () => dataClient.entities.Quote.list('-created_date'),
    initialData: []
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['all-performance-reviews'],
    queryFn: () => dataClient.entities.PerformanceReview.list('-review_date'),
    initialData: []
  });

  const { data: contracts = [] } = useQuery({
    queryKey: ['all-contracts'],
    queryFn: () => dataClient.entities.Contract.list('-start_date'),
    initialData: []
  });

  // Calculate metrics for each contractor
  const getContractorMetrics = (contractorId) => {
    const contractorWorkOrders = workOrders.filter(wo => wo.assigned_contractor_id === contractorId);
    const contractorQuotes = quotes.filter(q => q.contractor_id === contractorId);
    const contractorReviews = reviews.filter(r => r.staff_id === contractorId);
    const contractorContracts = contracts.filter(c => c.staff_id === contractorId);

    // Calculate average response time for quotes
    const responseTimes = contractorQuotes
      .filter(q => q.submitted_date && q.created_date)
      .map(q => differenceInDays(new Date(q.submitted_date), new Date(q.created_date)));
    
    const avgResponseTime = responseTimes.length > 0
      ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
      : null;

    // Calculate average rating
    const avgRating = contractorReviews.length > 0
      ? (contractorReviews.reduce((sum, r) => sum + r.overall_rating, 0) / contractorReviews.length).toFixed(1)
      : null;

    // Active work orders
    const activeWorkOrders = contractorWorkOrders.filter(wo => 
      ['approved', 'scheduled', 'in_progress'].includes(wo.status)
    ).length;

    // Completed work orders
    const completedWorkOrders = contractorWorkOrders.filter(wo => wo.status === 'completed').length;

    // Active contracts
    const activeContracts = contractorContracts.filter(c => c.status === 'active');

    // Quote acceptance rate
    const acceptedQuotes = contractorQuotes.filter(q => q.status === 'accepted').length;
    const totalQuotes = contractorQuotes.filter(q => q.status !== 'requested').length;
    const acceptanceRate = totalQuotes > 0 ? Math.round((acceptedQuotes / totalQuotes) * 100) : null;

    return {
      activeWorkOrders,
      completedWorkOrders,
      avgResponseTime,
      avgRating,
      totalReviews: contractorReviews.length,
      activeContracts: activeContracts.length,
      acceptanceRate,
      totalQuotes
    };
  };

  const filteredContractors = contractors.filter(contractor => {
    const matchesSearch = 
      contractor.staff_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contractor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contractor.contractor_specializations?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || contractor.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Get expiring certifications across all contractors
  const getExpiringCertifications = () => {
    const expiring = [];
    contractors.forEach(contractor => {
      contractor.certifications?.forEach(cert => {
        if (cert.expiry_date) {
          const daysUntil = differenceInDays(new Date(cert.expiry_date), new Date());
          if (daysUntil >= 0 && daysUntil <= 90) {
            expiring.push({
              contractor: contractor.staff_name,
              contractorId: contractor.id,
              certification: cert.certification_name,
              expiryDate: cert.expiry_date,
              daysUntil
            });
          }
        }
      });
    });
    return expiring.sort((a, b) => a.daysUntil - b.daysUntil);
  };

  const expiringCerts = getExpiringCertifications();

  if (user?.user_metadata?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Access Denied</h2>
            <p className="text-gray-400">Admin access required to view contractors</p>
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
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Contractors</h1>
            <p className="text-gray-400">Manage contractor relationships and performance</p>
          </div>
          <Button
            onClick={() => {
              setEditingContractor(null);
              setIsFormOpen(true);
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Contractor
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Total Contractors</span>
              </div>
              <p className="text-2xl font-bold text-white">{contractors.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-xs text-gray-400">Active</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {contractors.filter(c => c.status === 'active').length}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Wrench className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Active Jobs</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {workOrders.filter(wo => 
                  ['approved', 'scheduled', 'in_progress'].includes(wo.status) &&
                  wo.assigned_contractor_id
                ).length}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-orange-500" />
                <span className="text-xs text-gray-400">Certs Expiring</span>
              </div>
              <p className="text-2xl font-bold text-white">{expiringCerts.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Expiring Certifications Alert */}
        {expiringCerts.length > 0 && (
          <Card className="bg-[#151b23] border-orange-500/30">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                Certification Expiry Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {expiringCerts.slice(0, 5).map((cert, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-[#1a2128] rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-white">{cert.contractor}</p>
                      <p className="text-xs text-gray-400">{cert.certification}</p>
                    </div>
                    <Badge className={
                      cert.daysUntil <= 30 
                        ? 'bg-red-500/20 text-red-500' 
                        : 'bg-orange-500/20 text-orange-500'
                    }>
                      {cert.daysUntil === 0 ? 'Today' : `${cert.daysUntil} days`}
                    </Badge>
                  </div>
                ))}
                {expiringCerts.length > 5 && (
                  <p className="text-xs text-gray-500 text-center pt-2">
                    +{expiringCerts.length - 5} more expiring soon
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              placeholder="Search contractors by name, email, or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#151b23] border-[#2d3748] text-white"
            />
          </div>
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            <TabsList className="bg-[#151b23] border border-[#2d3748]">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="inactive">Inactive</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Contractors List */}
        {isLoading ? (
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
        ) : filteredContractors.length === 0 ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No contractors found</h3>
              <p className="text-gray-400">Try adjusting your search or filters</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredContractors.map(contractor => {
              const metrics = getContractorMetrics(contractor.id);
              
              return (
                <Card key={contractor.id} className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      {/* Main Info */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-semibold text-white">{contractor.staff_name}</h3>
                              <Badge className={
                                contractor.status === 'active' 
                                  ? 'bg-green-500/20 text-green-500' 
                                  : 'bg-gray-500/20 text-gray-500'
                              }>
                                {contractor.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-400">{contractor.email}</p>
                            {contractor.contractor_specializations?.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {contractor.contractor_specializations.slice(0, 3).map((spec, idx) => (
                                  <Badge key={idx} className="bg-blue-500/10 text-blue-400 text-xs">
                                    {spec}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Metrics Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                          <div className="p-3 bg-[#1a2128] rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <Wrench className="w-3 h-3 text-blue-500" />
                              <span className="text-xs text-gray-500">Active Jobs</span>
                            </div>
                            <p className="text-lg font-semibold text-white">{metrics.activeWorkOrders}</p>
                          </div>

                          <div className="p-3 bg-[#1a2128] rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <CheckCircle2 className="w-3 h-3 text-green-500" />
                              <span className="text-xs text-gray-500">Completed</span>
                            </div>
                            <p className="text-lg font-semibold text-white">{metrics.completedWorkOrders}</p>
                          </div>

                          <div className="p-3 bg-[#1a2128] rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <Clock className="w-3 h-3 text-amber-500" />
                              <span className="text-xs text-gray-500">Avg Response</span>
                            </div>
                            <p className="text-lg font-semibold text-white">
                              {metrics.avgResponseTime !== null ? `${metrics.avgResponseTime}d` : 'N/A'}
                            </p>
                          </div>

                          <div className="p-3 bg-[#1a2128] rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <Star className="w-3 h-3 text-amber-500" />
                              <span className="text-xs text-gray-500">Rating</span>
                            </div>
                            <p className="text-lg font-semibold text-white">
                              {metrics.avgRating || 'N/A'}
                              {metrics.avgRating && (
                                <span className="text-xs text-gray-500 ml-1">({metrics.totalReviews})</span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Additional Metrics */}
                        <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-400">
                          {metrics.acceptanceRate !== null && (
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-4 h-4 text-emerald-500" />
                              <span>Quote Acceptance: {metrics.acceptanceRate}%</span>
                            </div>
                          )}
                          {metrics.activeContracts > 0 && (
                            <div className="flex items-center gap-1">
                              <FileText className="w-4 h-4 text-blue-500" />
                              <span>{metrics.activeContracts} Active Contract{metrics.activeContracts > 1 ? 's' : ''}</span>
                            </div>
                          )}
                          {contractor.certifications?.length > 0 && (
                            <div className="flex items-center gap-1">
                              <Shield className="w-4 h-4 text-purple-500" />
                              <span>{contractor.certifications.length} Certification{contractor.certifications.length > 1 ? 's' : ''}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex md:flex-col gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedContractor(contractor);
                            setIsDetailsOpen(true);
                          }}
                          className="flex-1 md:flex-initial border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingContractor(contractor);
                            setIsFormOpen(true);
                          }}
                          className="flex-1 md:flex-initial border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <ContractorFormDialog
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingContractor(null);
          }}
          contractor={editingContractor}
        />

        <ContractorDetailsDialog
          isOpen={isDetailsOpen}
          onClose={() => {
            setIsDetailsOpen(false);
            setSelectedContractor(null);
          }}
          contractor={selectedContractor}
          metrics={selectedContractor ? getContractorMetrics(selectedContractor.id) : null}
        />
      </div>
    </div>
  );
}