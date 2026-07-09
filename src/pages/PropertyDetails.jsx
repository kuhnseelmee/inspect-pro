import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import DocumentList from '@/components/documents/DocumentList';
import { 
  Building2, 
  MapPin,
  Bed,
  Bath,
  User,
  Mail,
  Phone,
  Calendar,
  ArrowLeft,
  FileCheck2,
  Wrench,
  AlertCircle
} from 'lucide-react';

export default function PropertyDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const propertyId = urlParams.get('id');
  const { user } = useAuth();

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', propertyId],
    queryFn: async () => {
      const properties = await dataClient.entities.Property.list();
      return properties.find(p => p.id === propertyId);
    },
    enabled: !!propertyId,
  });

  const { data: inspections = [] } = useQuery({
    queryKey: ['inspections-for-property', propertyId],
    queryFn: async () => {
      const allInspections = await dataClient.entities.Inspection.list('-scheduled_date');
      return allInspections.filter(i => i.property_id === propertyId);
    },
    enabled: !!propertyId,
  });

  const { data: workOrders = [] } = useQuery({
    queryKey: ['workorders-for-property', propertyId],
    queryFn: async () => {
      const allWorkOrders = await dataClient.entities.WorkOrder.list('-created_date');
      return allWorkOrders.filter(w => w.property_id === propertyId);
    },
    enabled: !!propertyId,
  });

  const { data: primaryContact } = useQuery({
    queryKey: ['primary-contact', property?.contact_person_id],
    queryFn: async () => {
      const contacts = await dataClient.entities.Contact.list();
      return contacts.find(c => c.id === property?.contact_person_id);
    },
    enabled: !!property?.contact_person_id,
  });

  if (isLoading || !property) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748] animate-pulse">
            <CardContent className="p-8 space-y-4">
              <div className="h-8 bg-[#1a2128] rounded w-3/4" />
              <div className="h-4 bg-[#1a2128] rounded w-1/2" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const propertyTypeColors = {
    house: 'bg-emerald-500/10 text-emerald-500',
    apartment: 'bg-blue-500/10 text-blue-500',
    townhouse: 'bg-purple-500/10 text-purple-500',
    commercial: 'bg-amber-500/10 text-amber-500',
    shared_accommodation: 'bg-pink-500/10 text-pink-500'
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <Link to={createPageUrl('Properties')}>
          <Button variant="ghost" className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Properties
          </Button>
        </Link>

        {/* Property Header */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <div className="relative h-48 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 overflow-hidden">
            <div className="absolute inset-0 bg-[#1a2128]/40 backdrop-blur-sm" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Building2 className="w-24 h-24 text-emerald-500/40" />
            </div>
          </div>

          <CardContent className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <Badge className={`${propertyTypeColors[property.property_type]}`}>
                    {property.property_type?.replace('_', ' ')}
                  </Badge>
                  {property.status === 'active' && (
                    <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">
                      Active
                    </Badge>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  {property.address}
                </h1>
                <div className="flex items-center gap-6 text-gray-400">
                  {property.bedrooms > 0 && (
                    <div className="flex items-center gap-2">
                      <Bed className="w-5 h-5" />
                      <span>{property.bedrooms} Bedrooms</span>
                    </div>
                  )}
                  {property.bathrooms > 0 && (
                    <div className="flex items-center gap-2">
                      <Bath className="w-5 h-5" />
                      <span>{property.bathrooms} Bathrooms</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {property.tags && property.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {property.tags.map((tag, idx) => (
                  <Badge key={idx} variant="outline" className="border-[#2d3748] text-gray-400">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {property.features && property.features.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-400 mb-2">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {property.features.map((feature, idx) => (
                    <Badge key={idx} className="bg-blue-500/10 text-blue-500">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Primary Contact */}
        {primaryContact && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-lg text-white flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-500" />
                Primary Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
              <div>
                <p className="text-sm text-gray-400">Name</p>
                <p className="text-white font-medium">{primaryContact.full_name || `${primaryContact.first_name} ${primaryContact.last_name}`}</p>
                <p className="text-xs text-gray-500 mt-1">{primaryContact.contact_type?.replace('_', ' ')}</p>
              </div>
              {primaryContact.primary_phone && (
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm text-gray-400">Phone</p>
                    <p className="text-white">{primaryContact.primary_phone}</p>
                  </div>
                </div>
              )}
              {primaryContact.primary_email && (
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm text-gray-400">Email</p>
                    <p className="text-white">{primaryContact.primary_email}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Contact Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tenant Info */}
          {property.tenant_name && (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-lg text-white">Tenant Information</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm text-gray-400">Name</p>
                    <p className="text-white">{property.tenant_name}</p>
                  </div>
                </div>
                {property.tenant_email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="text-sm text-gray-400">Email</p>
                      <p className="text-white">{property.tenant_email}</p>
                    </div>
                  </div>
                )}
                {property.tenant_phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="text-sm text-gray-400">Phone</p>
                      <p className="text-white">{property.tenant_phone}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Owner Info */}
          {property.owner_name && (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-lg text-white">Owner Information</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-sm text-gray-400">Name</p>
                    <p className="text-white">{property.owner_name}</p>
                  </div>
                </div>
                {property.owner_email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-400">Email</p>
                      <p className="text-white">{property.owner_email}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Property Notes */}
        {property.notes && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-lg text-white">Notes</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-gray-300 whitespace-pre-wrap">{property.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Property Documents */}
        <DocumentList
          relatedEntityType="Property"
          relatedEntityId={propertyId}
          user={user}
          title="Property Documents"
        />

        {/* Work Orders */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-lg text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-500" />
              Work Orders
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {workOrders.length === 0 ? (
              <div className="text-center py-8">
                <Wrench className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No work orders for this property yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {workOrders.map((wo) => (
                  <Link key={wo.id} to={createPageUrl(`WorkOrderDetails?id=${wo.id}`)}>
                    <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-amber-500/30 transition-all">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={
                              wo.priority === 'critical' ? 'bg-red-500/20 text-red-500' :
                              wo.priority === 'high' ? 'bg-amber-500/20 text-amber-500' :
                              wo.priority === 'medium' ? 'bg-blue-500/20 text-blue-500' :
                              'bg-gray-500/20 text-gray-500'
                            }>
                              {wo.priority}
                            </Badge>
                            <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">
                              {wo.status?.replace('_', ' ')}
                            </Badge>
                          </div>
                          <h4 className="font-semibold text-white mb-1">{wo.title}</h4>
                          <p className="text-sm text-gray-400">{wo.category?.replace('_', ' ')}</p>
                        </div>
                        {wo.priority === 'critical' && (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inspection History */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-lg text-white flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-500" />
              Inspection History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {inspections.length === 0 ? (
              <div className="text-center py-8">
                <FileCheck2 className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No inspections recorded for this property yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {inspections.map((inspection) => (
                  <div 
                    key={inspection.id}
                    className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-emerald-500/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">
                            {inspection.inspection_type}
                          </Badge>
                          <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                            {inspection.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-400">
                          {new Date(inspection.scheduled_date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                      {(inspection.status === 'completed' || inspection.status === 'reviewed' || inspection.status === 'approved') && (
                        <Link to={createPageUrl(`InspectionReport?id=${inspection.id}`)}>
                          <Button variant="outline" size="sm" className="border-emerald-500/30 text-emerald-500">
                            View Report
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
