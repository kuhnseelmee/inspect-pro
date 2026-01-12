import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { createPageUrl } from '../utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  ArrowLeft,
  Calendar,
  DollarSign,
  Users,
  Building2,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Edit,
  FileCheck,
  Home,
  Zap,
  Shield,
  Phone,
  Mail
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { hasPermission } from '../components/utils/permissions';
import DocumentList from '../components/documents/DocumentList';
import LeaseFormDialog from '../components/leases/LeaseFormDialog';

export default function LeaseDetails() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showEditDialog, setShowEditDialog] = useState(false);
  
  const urlParams = new URLSearchParams(window.location.search);
  const leaseId = urlParams.get('id');

  const { data: lease, isLoading } = useQuery({
    queryKey: ['lease', leaseId],
    queryFn: async () => {
      const leases = await dataClient.entities.Lease.filter({ id: leaseId });
      return leases[0];
    },
    enabled: !!leaseId
  });

  const { data: property } = useQuery({
    queryKey: ['property', lease?.property_id],
    queryFn: async () => {
      const props = await dataClient.entities.Property.filter({ id: lease.property_id });
      return props[0];
    },
    enabled: !!lease?.property_id
  });

  const { data: tenants = [] } = useQuery({
    queryKey: ['tenants', lease?.tenant_ids],
    queryFn: async () => {
      if (!lease?.tenant_ids || lease.tenant_ids.length === 0) return [];
      const allTenants = await dataClient.entities.Tenant.list();
      return allTenants.filter(t => lease.tenant_ids.includes(t.id));
    },
    enabled: !!lease?.tenant_ids
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const { data: allTenants = [] } = useQuery({
    queryKey: ['all-tenants'],
    queryFn: () => dataClient.entities.Tenant.list(),
    initialData: []
  });

  const canManage = hasPermission(user, 'properties', 'edit');

  if (!leaseId) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">No lease ID provided</p>
              <Button onClick={() => navigate(createPageUrl('LeaseManagement'))}>
                Go to Lease Management
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-48 bg-[#151b23] rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!lease) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">Lease not found</p>
              <Button onClick={() => navigate(createPageUrl('LeaseManagement'))}>
                Go to Lease Management
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getLeaseStatus = () => {
    const today = new Date();
    const endDate = new Date(lease.lease_end_date);
    const daysUntilExpiry = differenceInDays(endDate, today);

    if (lease.status === 'terminated') {
      return { status: 'terminated', label: 'Terminated', color: 'bg-gray-500/10 text-gray-500', icon: AlertTriangle };
    }
    if (lease.status === 'expired' || daysUntilExpiry < 0) {
      return { status: 'expired', label: 'Expired', color: 'bg-red-500/10 text-red-500', icon: AlertTriangle };
    }
    if (daysUntilExpiry <= 30) {
      return { status: 'expiring', label: `Expiring in ${daysUntilExpiry} days`, color: 'bg-orange-500/10 text-orange-500', icon: Clock };
    }
    return { status: 'active', label: 'Active', color: 'bg-green-500/10 text-green-500', icon: CheckCircle2 };
  };

  const leaseStatus = getLeaseStatus();
  const StatusIcon = leaseStatus.icon;

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(createPageUrl('LeaseManagement'))}
              className="border-[#2d3748] text-gray-300"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                  <FileText className="w-8 h-8 text-emerald-500" />
                  {lease.lease_number || 'Lease Details'}
                </h1>
                {lease.source_type === 'form_18a' && (
                  <Badge className="bg-purple-500/20 text-purple-400">
                    <FileCheck className="w-3 h-3 mr-1" />
                    Created from Form 18a
                  </Badge>
                )}
              </div>
              <p className="text-gray-400 mt-1">
                {property?.name || property?.address || 'Loading property...'}
              </p>
            </div>
          </div>
          {canManage && (
            <Button
              onClick={() => setShowEditDialog(true)}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Lease
            </Button>
          )}
        </div>

        {/* Status Card */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <StatusIcon className={`w-8 h-8 ${leaseStatus.color.split(' ')[1]}`} />
                <div>
                  <p className="text-sm text-gray-400">Status</p>
                  <p className="text-2xl font-bold text-white">{leaseStatus.label}</p>
                </div>
              </div>
              <Badge className={`${leaseStatus.color} text-lg px-4 py-2`}>
                {lease.lease_type.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Key Information */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Property & Tenants */}
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <Home className="w-5 h-5 text-blue-500" />
                Property & Tenants
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">Property</p>
                <Link to={createPageUrl(`PropertyDashboard?id=${property?.id}`)}>
                  <div className="flex items-center gap-2 text-emerald-500 hover:text-emerald-400">
                    <Building2 className="w-4 h-4" />
                    <span className="font-medium">{property?.name || property?.address}</span>
                  </div>
                </Link>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-2">Tenants ({tenants.length})</p>
                <div className="space-y-2">
                  {tenants.map(tenant => (
                    <div key={tenant.id} className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                      <p className="font-medium text-white">{tenant.full_name}</p>
                      <p className="text-sm text-gray-400">{tenant.email}</p>
                      {tenant.phone && (
                        <p className="text-sm text-gray-400">{tenant.phone}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Financial Details */}
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-500" />
                Financial Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Rent Amount</p>
                  <p className="text-xl font-bold text-white">${lease.rent_amount?.toLocaleString()}</p>
                  <p className="text-sm text-gray-400">{lease.rent_frequency}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Payment Day</p>
                  <p className="text-xl font-bold text-white">Day {lease.payment_day}</p>
                </div>
              </div>
              {lease.bond_amount && (
                <div>
                  <p className="text-sm text-gray-400 mb-1">Bond Amount</p>
                  <p className="text-xl font-bold text-white">${lease.bond_amount?.toLocaleString()}</p>
                  {lease.bond_lodgement_number && (
                    <p className="text-sm text-gray-400">Ref: {lease.bond_lodgement_number}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Lease Dates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-500" />
              Lease Dates
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-400 mb-1">Start Date</p>
                <p className="text-lg font-semibold text-white">
                  {format(new Date(lease.lease_start_date), 'MMM d, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">End Date</p>
                <p className="text-lg font-semibold text-white">
                  {format(new Date(lease.lease_end_date), 'MMM d, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Duration</p>
                <p className="text-lg font-semibold text-white">
                  {differenceInDays(new Date(lease.lease_end_date), new Date(lease.lease_start_date))} days
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services & Utilities */}
        <div className="grid md:grid-cols-2 gap-6">
          {(lease.services_included || lease.service_charges) && (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-emerald-500" />
                  Services & Charges
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {lease.services_included && (
                  <div>
                    <p className="text-sm text-gray-400 mb-2">Included in Rent</p>
                    <div className="flex flex-wrap gap-2">
                      {lease.services_included.electricity && <Badge className="bg-emerald-500/20 text-emerald-400">⚡ Electricity</Badge>}
                      {lease.services_included.gas && <Badge className="bg-emerald-500/20 text-emerald-400">🔥 Gas</Badge>}
                      {lease.services_included.water && <Badge className="bg-emerald-500/20 text-emerald-400">💧 Water</Badge>}
                      {lease.services_included.internet && <Badge className="bg-emerald-500/20 text-emerald-400">📡 Internet</Badge>}
                      {lease.services_included.gardening && <Badge className="bg-emerald-500/20 text-emerald-400">🌳 Gardening</Badge>}
                      {lease.services_included.pool_maintenance && <Badge className="bg-emerald-500/20 text-emerald-400">🏊 Pool</Badge>}
                    </div>
                    {lease.services_included.other && (
                      <p className="text-sm text-gray-300 mt-2">{lease.services_included.other}</p>
                    )}
                  </div>
                )}
                {lease.service_charges && (
                  <div>
                    <p className="text-sm text-gray-400 mb-2">Additional Charges</p>
                    <div className="space-y-1 text-sm">
                      {lease.service_charges.body_corporate_fee && (
                        <div className="flex justify-between text-gray-300">
                          <span>Body Corporate:</span>
                          <span>${lease.service_charges.body_corporate_fee}</span>
                        </div>
                      )}
                      {lease.service_charges.water_usage && (
                        <div className="flex justify-between text-gray-300">
                          <span>Water Usage:</span>
                          <span>${lease.service_charges.water_usage}</span>
                        </div>
                      )}
                      {lease.service_charges.gas_usage && (
                        <div className="flex justify-between text-gray-300">
                          <span>Gas Usage:</span>
                          <span>${lease.service_charges.gas_usage}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {lease.pets?.allowed && (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-white flex items-center gap-2">
                  <span>🐾</span>
                  Pets
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                {lease.pets.approved_pets?.map((pet, index) => (
                  <div key={index} className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                    <p className="font-medium text-white">{pet.name || 'Unnamed'}</p>
                    <p className="text-sm text-gray-400">{pet.type} {pet.breed && `- ${pet.breed}`}</p>
                    {pet.registration_number && (
                      <p className="text-xs text-gray-500">Reg: {pet.registration_number}</p>
                    )}
                  </div>
                ))}
                {lease.pets.pet_bond && (
                  <div className="pt-2 border-t border-[#2d3748]">
                    <p className="text-sm text-gray-400">Pet Bond: <span className="text-white">${lease.pets.pet_bond}</span></p>
                  </div>
                )}
                {lease.pets.conditions && (
                  <p className="text-sm text-gray-400">{lease.pets.conditions}</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Emergency & Body Corporate */}
        <div className="grid md:grid-cols-2 gap-6">
          {lease.emergency_repairs?.contact_name && (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-white flex items-center gap-2">
                  <span>🚨</span>
                  Emergency Repairs
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3 text-sm">
                <div>
                  <p className="text-gray-400">Contact Name</p>
                  <p className="text-white font-medium">{lease.emergency_repairs.contact_name}</p>
                </div>
                {lease.emergency_repairs.contact_phone && (
                  <div className="flex items-center gap-2 text-gray-300">
                    <Phone className="w-4 h-4" />
                    {lease.emergency_repairs.contact_phone}
                  </div>
                )}
                {lease.emergency_repairs.after_hours_phone && (
                  <div className="flex items-center gap-2 text-gray-300">
                    <Phone className="w-4 h-4" />
                    <span className="text-xs text-gray-500">After Hours:</span>
                    {lease.emergency_repairs.after_hours_phone}
                  </div>
                )}
                {lease.emergency_repairs.contact_email && (
                  <div className="flex items-center gap-2 text-gray-300">
                    <Mail className="w-4 h-4" />
                    {lease.emergency_repairs.contact_email}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {lease.body_corporate?.applicable && (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-500" />
                  Body Corporate
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3 text-sm">
                {lease.body_corporate.manager_name && (
                  <div>
                    <p className="text-gray-400">Manager</p>
                    <p className="text-white font-medium">{lease.body_corporate.manager_name}</p>
                  </div>
                )}
                {lease.body_corporate.contact_phone && (
                  <div className="flex items-center gap-2 text-gray-300">
                    <Phone className="w-4 h-4" />
                    {lease.body_corporate.contact_phone}
                  </div>
                )}
                {lease.body_corporate.by_laws_provided && (
                  <div className="flex items-center gap-2 text-green-500">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-sm">By-laws provided to tenant</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Special Conditions */}
        {lease.special_conditions && lease.special_conditions.length > 0 && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white">Special Conditions</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ul className="space-y-2">
                {lease.special_conditions.map((condition, index) => (
                  <li key={index} className="flex items-start gap-2 text-gray-300">
                    <span className="text-emerald-500 mt-1">•</span>
                    <span>{condition}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Notes */}
        {lease.notes && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white">Internal Notes</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-gray-300 whitespace-pre-wrap">{lease.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Lease Documents */}
        <DocumentList
          relatedEntityType="Lease"
          relatedEntityId={lease.id}
          user={user}
          title="Lease Documents"
        />
      </div>

      {showEditDialog && (
        <LeaseFormDialog
          isOpen={showEditDialog}
          onClose={() => setShowEditDialog(false)}
          lease={lease}
          properties={properties}
          tenants={allTenants}
        />
      )}
    </div>
  );
}