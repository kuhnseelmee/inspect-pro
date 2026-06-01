import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { isAdmin, isInspector } from '@/components/utils/permissions';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Bed,
  Bath,
  Eye,
  Pencil,
  MoreVertical,
  DollarSign,
  Calendar,
  FileCheck2,
  AlertTriangle,
  Users,
  Shield,
  Car,
  Warehouse,
  Zap,
  RefreshCw
} from 'lucide-react';
import PropertyFormDialog from '@/components/properties/PropertyFormDialog';

export default function Properties() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const queryClient = useQueryClient();

  const handleRefresh = async () => {
    if (!isMobile) return;
    setIsRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['properties'] });
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const {
    data: properties = [],
    isLoading,
    error: propertiesError,
    refetch: refetchProperties,
  } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list('-created_date'),
    enabled: isAdmin(user) || isInspector(user),
  });

  const { data: leases = [] } = useQuery({
    queryKey: ['leases'],
    queryFn: () => dataClient.entities.Lease.list(),
    initialData: [],
    enabled: isAdmin(user) || isInspector(user),
  });

  const { data: tenancyAgreements = [] } = useQuery({
    queryKey: ['tenancy-agreements'],
    queryFn: () => dataClient.entities.GeneralTenancyAgreement.list(),
    initialData: [],
    enabled: isAdmin(user) || isInspector(user),
  });

  const getPropertyLeaseInfo = (propertyId) => {
    const activeLease = leases.find(l =>
      l.property_id === propertyId && l.status === 'active'
    );
    const pendingAgreement = tenancyAgreements.find(a =>
      a.property_id === propertyId && (a.status === 'validated' || a.status === 'extracted')
    );

    if (activeLease) {
      const daysUntilExpiry = activeLease.lease_end_date
        ? Math.floor((new Date(activeLease.lease_end_date) - new Date()) / (1000 * 60 * 60 * 24))
        : null;
      return {
        type: 'active_lease',
        lease: activeLease,
        daysUntilExpiry,
        isExpiringSoon: daysUntilExpiry !== null && daysUntilExpiry <= 60 && daysUntilExpiry > 0
      };
    }

    if (pendingAgreement) {
      return {
        type: 'pending_agreement',
        agreement: pendingAgreement
      };
    }

    return { type: 'none' };
  };

  const filteredProperties = properties.filter(property => {
    const fullAddress = property.full_address || property.address || '';
    const propertyName = property.name || '';
    return (
      fullAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
      propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  const propertyTypeColors = {
    house: 'bg-emerald-500/10 text-emerald-500',
    unit: 'bg-blue-500/10 text-blue-500',
    apartment: 'bg-purple-500/10 text-purple-500',
    SDA: 'bg-cyan-500/10 text-cyan-500',
    SIL: 'bg-pink-500/10 text-pink-500',
    respite_care: 'bg-amber-500/10 text-amber-500',
    day_care: 'bg-yellow-500/10 text-yellow-500',
    independent_living: 'bg-green-500/10 text-green-500',
    office: 'bg-gray-500/10 text-gray-500',
    other: 'bg-slate-500/10 text-slate-500'
  };

  if (!isAdmin(user) && !isInspector(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Building2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Access Restricted</h3>
              <p className="text-gray-400">Only administrators and inspectors can view and manage properties.</p>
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
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Properties</h1>
            <p className="text-gray-400">Manage your property portfolio</p>
          </div>
          {(isAdmin(user) || isInspector(user)) && (
            <Button
              onClick={() => {
                setSelectedProperty(null);
                setIsDialogOpen(true);
              }}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Property
            </Button>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search properties by address, tenant, or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[#151b23] border-[#2d3748] text-white placeholder:text-gray-500 focus:border-emerald-500"
          />
        </div>

        {/* Properties Grid */}
        {propertiesError ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-8 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">Failed to load properties</h3>
                  <p className="text-sm text-gray-400 break-all">{propertiesError.message}</p>
                </div>
                <Button
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                  onClick={() => refetchProperties()}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                <div className="h-48 bg-[#1a2128]" />
                <CardContent className="p-4 space-y-3">
                  <div className="h-4 bg-[#1a2128] rounded w-3/4" />
                  <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredProperties.length === 0 ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Building2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                {searchTerm ? 'No properties found' : 'No properties yet'}
              </h3>
              <p className="text-gray-400 mb-6">
                {searchTerm
                  ? 'Try adjusting your search terms'
                  : 'Get started by adding your first property'
                }
              </p>
              {!searchTerm && (isAdmin(user) || isInspector(user)) && (
                <Button
                  onClick={() => setIsDialogOpen(true)}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Property
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProperties.map((property) => {
              const leaseInfo = getPropertyLeaseInfo(property.id);

              return (
                <Card
                  key={property.id}
                  className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all group overflow-hidden"
                >
                  <div className="relative h-48 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 overflow-hidden">
                    <div className="absolute inset-0 bg-[#1a2128]/40 backdrop-blur-sm" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Building2 className="w-16 h-16 text-emerald-500/40" />
                    </div>
                    <div className="absolute top-3 right-3 flex gap-2">
                      {property.status === 'active' && (
                        <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">
                          Active
                        </Badge>
                      )}
                      {leaseInfo.isExpiringSoon && (
                        <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Expiring
                        </Badge>
                      )}
                    </div>
                  </div>

                  <CardContent className="p-4 space-y-3">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={`${propertyTypeColors[property.property_type]} text-xs`}>
                          {property.property_type?.replace('_', ' ')}
                        </Badge>
                        {property.code && (
                          <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                            {property.code}
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-semibold text-white text-lg mb-1 line-clamp-1">
                        {property.name || property.full_address || property.address}
                      </h3>
                      <p className="text-sm text-gray-400 line-clamp-1">
                        {property.full_address || property.address}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {property.room_details?.bedrooms > 0 && (
                        <div className="flex items-center gap-1 text-gray-400">
                          <Bed className="w-3 h-3" />
                          <span>{property.room_details.bedrooms} bed</span>
                        </div>
                      )}
                      {property.room_details?.bathrooms > 0 && (
                        <div className="flex items-center gap-1 text-gray-400">
                          <Bath className="w-3 h-3" />
                          <span>{property.room_details.bathrooms} bath</span>
                        </div>
                      )}
                      {property.room_details?.garage_spaces > 0 && (
                        <div className="flex items-center gap-1 text-gray-400">
                          <Car className="w-3 h-3" />
                          <span>{property.room_details.garage_spaces} car</span>
                        </div>
                      )}
                      {property.build_details?.floor_area_m2 && (
                        <div className="flex items-center gap-1 text-gray-400">
                          <Warehouse className="w-3 h-3" />
                          <span>{property.build_details.floor_area_m2}m²</span>
                        </div>
                      )}
                    </div>

                    {/* Accessibility & Safety Indicators */}
                    <div className="flex flex-wrap gap-1">
                      {property.accessibility_features?.wheelchair_access && (
                        <Badge className="bg-cyan-500/20 text-cyan-400 text-xs">
                          ♿ Accessible
                        </Badge>
                      )}
                      {property.safety_equipment?.defibrillator && (
                        <Badge className="bg-red-500/20 text-red-400 text-xs">
                          ❤️ AED
                        </Badge>
                      )}
                      {property.safety_equipment?.emergency_call_system && (
                        <Badge className="bg-amber-500/20 text-amber-400 text-xs">
                          🚨 Emergency
                        </Badge>
                      )}
                      {property.capacity && (
                        <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                          <Users className="w-3 h-3 mr-1" />
                          {property.current_occupancy || 0}/{property.capacity}
                        </Badge>
                      )}
                    </div>

                    {/* Lease Information */}
                    {leaseInfo.type === 'active_lease' && (
                      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 space-y-2">
                        <div className="flex items-center gap-2 text-blue-400 text-xs font-medium">
                          <FileCheck2 className="w-3 h-3" />
                          Active Lease
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-400">Rent:</span>
                            <span className="text-white font-medium flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              {leaseInfo.lease.rent_amount} / {leaseInfo.lease.rent_frequency}
                            </span>
                          </div>
                          {leaseInfo.lease.lease_end_date && (
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-400">Expires:</span>
                              <span className={`font-medium ${leaseInfo.isExpiringSoon ? 'text-amber-400' : 'text-gray-300'}`}>
                                {leaseInfo.daysUntilExpiry > 0 ? `${leaseInfo.daysUntilExpiry}d` : 'Expired'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {leaseInfo.type === 'pending_agreement' && (
                      <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-amber-400 text-xs font-medium">
                          <Calendar className="w-3 h-3" />
                          Pending Agreement (Form 18a)
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          Status: {leaseInfo.agreement.status}
                        </p>
                      </div>
                    )}

                    {leaseInfo.type === 'none' && property.status === 'vacant' && (
                      <div className="bg-gray-500/10 border border-gray-500/30 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-gray-400 text-xs">
                          <FileCheck2 className="w-3 h-3" />
                          No Active Lease
                        </div>
                      </div>
                    )}

                    {property.tenant_name && leaseInfo.type !== 'active_lease' && (
                      <div className="text-sm">
                        <span className="text-gray-500">Tenant: </span>
                        <span className="text-gray-300">{property.tenant_name}</span>
                      </div>
                    )}

                    {property.tags && property.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {property.tags.slice(0, 3).map((tag, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Link to={createPageUrl(`PropertyDashboard?id=${property.id}`)} className="flex-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full border-[#2d3748] text-gray-300 hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/30"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Dashboard
                        </Button>
                      </Link>
                      {(isAdmin(user) || isInspector(user)) && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedProperty(property);
                            setIsDialogOpen(true);
                          }}
                          className="border-[#2d3748] text-gray-300 hover:bg-blue-500/10 hover:text-blue-500 hover:border-blue-500/30"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <PropertyFormDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setSelectedProperty(null);
        }}
        property={selectedProperty}
      />
    </div>
  );
}