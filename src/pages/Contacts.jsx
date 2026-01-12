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
  Phone,
  Mail,
  MapPin,
  Building2,
  Shield,
  AlertCircle,
  CheckCircle2,
  Edit,
  Eye,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import EntityEnrichmentDialog from '@/components/enrichment/EntityEnrichmentDialog';

export default function Contacts() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active');
  const [enrichmentDialog, setEnrichmentDialog] = useState(null);

  const { data: contacts = [], isLoading, error } = useQuery({
    queryKey: ['contacts-all'],
    queryFn: async () => {
      try {
        return await dataClient.entities.Contact.filter({}, '-created_date', 1000);
      } catch (err) {
        console.error('Failed to load contacts:', err);
        return [];
      }
    },
    initialData: [],
    retry: 3,
    retryDelay: 1000
  });

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.primary_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.organization?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || contact.contact_type === typeFilter;
    const matchesStatus = statusFilter === 'all' || contact.status === statusFilter;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const stats = {
    total: contacts.length,
    emergency: contacts.filter(c => c.contact_type === 'emergency_contact').length,
    coordinators: contacts.filter(c => c.contact_type === 'support_coordinator').length,
    planManagers: contacts.filter(c => c.contact_type === 'plan_manager').length,
    active: contacts.filter(c => c.status === 'active').length
  };

  const typeColors = {
    emergency_contact: 'bg-red-500/20 text-red-400',
    support_coordinator: 'bg-blue-500/20 text-blue-400',
    plan_manager: 'bg-purple-500/20 text-purple-400',
    advocate: 'bg-emerald-500/20 text-emerald-400',
    guardian: 'bg-amber-500/20 text-amber-400',
    authorized_representative: 'bg-pink-500/20 text-pink-400',
    family_member: 'bg-cyan-500/20 text-cyan-400',
    other: 'bg-gray-500/20 text-gray-400'
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Contact Management</h1>
            <p className="text-gray-400">Manage contacts across the NDIS ecosystem</p>
          </div>
          <Button className="bg-emerald-500 hover:bg-emerald-600">
            <Plus className="w-4 h-4 mr-2" />
            Add Contact
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Total</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-xs text-gray-400">Emergency</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.emergency}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Coordinators</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.coordinators}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Plan Managers</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.planManagers}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Active</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.active}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
              >
                <option value="all">All Types</option>
                <option value="emergency_contact">Emergency Contacts</option>
                <option value="support_coordinator">Support Coordinators</option>
                <option value="plan_manager">Plan Managers</option>
                <option value="advocate">Advocates</option>
                <option value="guardian">Guardians</option>
                <option value="family_member">Family Members</option>
                <option value="other">Other</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Contacts List */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Contacts ({filteredContacts.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                No contacts found
              </div>
            ) : (
              <div>
                {filteredContacts.map(contact => (
                  <div key={contact.id} className="border-b border-[#2d3748] last:border-0 p-4 hover:bg-[#1a2128]">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5 text-blue-400" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-white">
                              {contact.full_name || `${contact.first_name} ${contact.last_name}`}
                            </h3>
                            {contact.organization && (
                              <p className="text-sm text-gray-400">{contact.organization}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge className={typeColors[contact.contact_type] || typeColors.other}>
                              {contact.contact_type?.replace(/_/g, ' ')}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-3">
                          {contact.primary_phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              <span>{contact.primary_phone}</span>
                            </div>
                          )}
                          {contact.mobile_phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              <span>{contact.mobile_phone}</span>
                            </div>
                          )}
                          {contact.primary_email && (
                            <div className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              <span>{contact.primary_email}</span>
                            </div>
                          )}
                        </div>

                        {/* Relationships */}
                        {contact.relationships?.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {contact.relationships.slice(0, 3).map((rel, idx) => (
                              <Badge key={idx} variant="outline" className="border-emerald-500/30 text-emerald-400 text-xs">
                                {rel.entity_type}: {rel.relationship_type}
                                {rel.is_emergency_contact && ' (Emergency)'}
                              </Badge>
                            ))}
                            {contact.relationships.length > 3 && (
                              <Badge variant="outline" className="border-[#2d3748] text-gray-400 text-xs">
                                +{contact.relationships.length - 3} more
                              </Badge>
                            )}
                          </div>
                        )}

                        {/* Authorization Flags */}
                        {contact.authorization_details?.can_make_decisions && (
                          <Badge className="bg-amber-500/20 text-amber-400 text-xs">
                            <Shield className="w-3 h-3 mr-1" />
                            Authorized Decision Maker
                          </Badge>
                        )}

                        <div className="flex gap-2 mt-3">
                          <Button size="sm" variant="ghost" className="text-blue-400 hover:text-blue-300">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          <Button size="sm" variant="ghost" className="text-purple-400 hover:text-purple-300">
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-emerald-400 hover:text-emerald-300"
                            onClick={() => setEnrichmentDialog({
                              entityType: 'Contact',
                              entityId: contact.id,
                              entityName: contact.full_name || `${contact.first_name} ${contact.last_name}`
                            })}
                          >
                            <Sparkles className="w-4 h-4 mr-1" />
                            Enrich
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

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