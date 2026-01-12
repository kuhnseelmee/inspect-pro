import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Loader2, Plus, X, FileText, DollarSign, Users, Zap, Shield, FileCheck } from 'lucide-react';
import { MobileDateTimePicker } from '@/components/mobile/MobileDateTimePicker';
import { Badge } from '@/components/ui/badge';

export default function LeaseFormDialog({ isOpen, onClose, lease, properties, tenants }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    lease_number: '',
    property_id: '',
    tenant_ids: [],
    source_type: 'manual',
    lease_type: 'fixed_term',
    status: 'draft',
    lease_start_date: '',
    lease_end_date: '',
    rent_amount: '',
    rent_frequency: 'monthly',
    payment_day: 1,
    bond_amount: '',
    bond_lodgement_number: '',
    services_included: {
      electricity: false,
      gas: false,
      water: false,
      internet: false,
      gardening: false,
      pool_maintenance: false,
      other: ''
    },
    service_charges: {
      body_corporate_fee: null,
      water_usage: null,
      gas_usage: null,
      other_charges: []
    },
    body_corporate: {
      applicable: false,
      manager_name: '',
      contact_address: '',
      contact_phone: '',
      by_laws_provided: false,
      by_laws_date_provided: ''
    },
    pets: {
      allowed: false,
      requires_lessor_consent: true,
      consent_obtained: false,
      approved_pets: [],
      pet_bond: null,
      conditions: ''
    },
    emergency_repairs: {
      contact_name: '',
      contact_phone: '',
      contact_email: '',
      after_hours_phone: '',
      procedure_notes: ''
    },
    lessor_details: {
      name: '',
      trading_name: '',
      abn: '',
      address: '',
      phone: '',
      email: ''
    },
    agent_details: {
      agency_name: '',
      agent_name: '',
      license_number: '',
      address: '',
      phone: '',
      email: ''
    },
    signatures: {
      tenants: [],
      lessor: {
        signed: false,
        capacity: ''
      },
      all_signed: false
    },
    automatic_renewal: false,
    renewal_notice_days: 60,
    special_conditions: [],
    maintenance_responsibility: {
      tenant: [],
      landlord: []
    },
    notes: ''
  });

  const [newCondition, setNewCondition] = useState('');
  const [newPet, setNewPet] = useState({ type: '', breed: '', name: '', registration_number: '' });
  const [newTenantResponsibility, setNewTenantResponsibility] = useState('');
  const [newLandlordResponsibility, setNewLandlordResponsibility] = useState('');

  useEffect(() => {
    if (lease) {
      setFormData({
        lease_number: lease.lease_number || '',
        property_id: lease.property_id || '',
        tenant_ids: lease.tenant_ids || [],
        source_type: lease.source_type || 'manual',
        source_form_18a_id: lease.source_form_18a_id || '',
        lease_type: lease.lease_type || 'fixed_term',
        status: lease.status || 'draft',
        lease_start_date: lease.lease_start_date || '',
        lease_end_date: lease.lease_end_date || '',
        rent_amount: lease.rent_amount || '',
        rent_frequency: lease.rent_frequency || 'monthly',
        payment_day: lease.payment_day || 1,
        bond_amount: lease.bond_amount || '',
        bond_lodgement_number: lease.bond_lodgement_number || '',
        services_included: lease.services_included || {
          electricity: false,
          gas: false,
          water: false,
          internet: false,
          gardening: false,
          pool_maintenance: false,
          other: ''
        },
        service_charges: lease.service_charges || {
          body_corporate_fee: null,
          water_usage: null,
          gas_usage: null,
          other_charges: []
        },
        body_corporate: lease.body_corporate || {
          applicable: false,
          manager_name: '',
          contact_address: '',
          contact_phone: '',
          by_laws_provided: false,
          by_laws_date_provided: ''
        },
        pets: lease.pets || {
          allowed: false,
          requires_lessor_consent: true,
          consent_obtained: false,
          approved_pets: [],
          pet_bond: null,
          conditions: ''
        },
        emergency_repairs: lease.emergency_repairs || {
          contact_name: '',
          contact_phone: '',
          contact_email: '',
          after_hours_phone: '',
          procedure_notes: ''
        },
        lessor_details: lease.lessor_details || {
          name: '',
          trading_name: '',
          abn: '',
          address: '',
          phone: '',
          email: ''
        },
        agent_details: lease.agent_details || {
          agency_name: '',
          agent_name: '',
          license_number: '',
          address: '',
          phone: '',
          email: ''
        },
        signatures: lease.signatures || {
          tenants: [],
          lessor: {
            signed: false,
            capacity: ''
          },
          all_signed: false
        },
        automatic_renewal: lease.automatic_renewal || false,
        renewal_notice_days: lease.renewal_notice_days || 60,
        special_conditions: lease.special_conditions || [],
        maintenance_responsibility: lease.maintenance_responsibility || {
          tenant: [],
          landlord: []
        },
        notes: lease.notes || ''
      });
    }
  }, [lease, isOpen]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        ...data,
        rent_amount: parseFloat(data.rent_amount) || 0,
        bond_amount: parseFloat(data.bond_amount) || 0,
        payment_day: parseInt(data.payment_day) || 1,
        renewal_notice_days: parseInt(data.renewal_notice_days) || 60,
        service_charges: {
          ...data.service_charges,
          body_corporate_fee: data.service_charges.body_corporate_fee ? parseFloat(data.service_charges.body_corporate_fee) : null,
          water_usage: data.service_charges.water_usage ? parseFloat(data.service_charges.water_usage) : null,
          gas_usage: data.service_charges.gas_usage ? parseFloat(data.service_charges.gas_usage) : null
        },
        pets: {
          ...data.pets,
          pet_bond: data.pets.pet_bond ? parseFloat(data.pets.pet_bond) : null
        }
      };

      if (lease) {
        return await dataClient.entities.Lease.update(lease.id, payload);
      } else {
        return await dataClient.entities.Lease.create(payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      toast.success(lease ? 'Lease updated' : 'Lease created');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.property_id) {
      toast.error('Please select a property');
      return;
    }
    if (!formData.tenant_ids || formData.tenant_ids.length === 0) {
      toast.error('Please add at least one tenant');
      return;
    }
    
    saveMutation.mutate(formData);
  };

  const addTenant = (tenantId) => {
    if (tenantId && !formData.tenant_ids.includes(tenantId)) {
      setFormData({
        ...formData,
        tenant_ids: [...formData.tenant_ids, tenantId]
      });
    }
  };

  const removeTenant = (tenantId) => {
    setFormData({
      ...formData,
      tenant_ids: formData.tenant_ids.filter(id => id !== tenantId)
    });
  };

  const addCondition = () => {
    if (newCondition.trim()) {
      setFormData({
        ...formData,
        special_conditions: [...(formData.special_conditions || []), newCondition.trim()]
      });
      setNewCondition('');
    }
  };

  const removeCondition = (index) => {
    setFormData({
      ...formData,
      special_conditions: formData.special_conditions.filter((_, i) => i !== index)
    });
  };

  const addPet = () => {
    if (newPet.type.trim()) {
      setFormData({
        ...formData,
        pets: {
          ...formData.pets,
          approved_pets: [...(formData.pets.approved_pets || []), newPet]
        }
      });
      setNewPet({ type: '', breed: '', name: '', registration_number: '' });
    }
  };

  const removePet = (index) => {
    setFormData({
      ...formData,
      pets: {
        ...formData.pets,
        approved_pets: formData.pets.approved_pets.filter((_, i) => i !== index)
      }
    });
  };

  const addTenantResponsibility = () => {
    if (newTenantResponsibility.trim()) {
      setFormData({
        ...formData,
        maintenance_responsibility: {
          ...formData.maintenance_responsibility,
          tenant: [...(formData.maintenance_responsibility.tenant || []), newTenantResponsibility.trim()]
        }
      });
      setNewTenantResponsibility('');
    }
  };

  const addLandlordResponsibility = () => {
    if (newLandlordResponsibility.trim()) {
      setFormData({
        ...formData,
        maintenance_responsibility: {
          ...formData.maintenance_responsibility,
          landlord: [...(formData.maintenance_responsibility.landlord || []), newLandlordResponsibility.trim()]
        }
      });
      setNewLandlordResponsibility('');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              {lease ? 'Edit Lease' : 'Create New Lease'}
              {lease?.source_type === 'form_18a' && (
                <Badge className="bg-purple-500/20 text-purple-400 ml-2">
                  <FileCheck className="w-3 h-3 mr-1" />
                  Form 18a
                </Badge>
              )}
            </DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-[#1a2128] border border-[#2d3748]">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="contacts">Contacts</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
            </TabsList>

            {/* Basic Information Tab */}
            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">Lease Number</Label>
                  <Input
                    value={formData.lease_number}
                    onChange={(e) => setFormData({ ...formData, lease_number: e.target.value })}
                    placeholder="LSE-2024-001"
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">Property *</Label>
                  <Select
                    value={formData.property_id}
                    onValueChange={(value) => setFormData({ ...formData, property_id: value })}
                    required
                  >
                    <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                      <SelectValue placeholder="Select property" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                      {properties.map(prop => (
                        <SelectItem key={prop.id} value={prop.id} className="text-white">
                          {prop.name || prop.address}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Tenants */}
              <div>
                <Label className="text-gray-300">Tenants *</Label>
                <div className="space-y-2 mt-1">
                  {formData.tenant_ids?.map(tenantId => {
                    const tenant = tenants.find(t => t.id === tenantId);
                    return (
                      <div key={tenantId} className="flex items-center justify-between p-2 bg-[#1a2128] rounded border border-[#2d3748]">
                        <span className="text-sm text-white">{tenant?.full_name || tenant?.email}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTenant(tenantId)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                  <Select onValueChange={addTenant}>
                    <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                      <SelectValue placeholder="Add tenant" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                      {tenants.filter(t => !formData.tenant_ids?.includes(t.id)).map(tenant => (
                        <SelectItem key={tenant.id} value={tenant.id} className="text-white">
                          {tenant.full_name || tenant.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">Lease Type</Label>
                  <Select
                    value={formData.lease_type}
                    onValueChange={(value) => setFormData({ ...formData, lease_type: value })}
                  >
                    <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                      <SelectItem value="fixed_term" className="text-white">Fixed Term</SelectItem>
                      <SelectItem value="periodic" className="text-white">Periodic</SelectItem>
                      <SelectItem value="month_to_month" className="text-white">Month to Month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-gray-300">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                      <SelectItem value="draft" className="text-white">Draft</SelectItem>
                      <SelectItem value="active" className="text-white">Active</SelectItem>
                      <SelectItem value="expiring" className="text-white">Expiring</SelectItem>
                      <SelectItem value="expired" className="text-white">Expired</SelectItem>
                      <SelectItem value="terminated" className="text-white">Terminated</SelectItem>
                      <SelectItem value="renewed" className="text-white">Renewed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">Start Date *</Label>
                  <Input
                    type="date"
                    value={formData.lease_start_date}
                    onChange={(e) => setFormData({ ...formData, lease_start_date: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                    required
                  />
                </div>

                <div>
                  <Label className="text-gray-300">End Date *</Label>
                  <Input
                    type="date"
                    value={formData.lease_end_date}
                    onChange={(e) => setFormData({ ...formData, lease_end_date: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-gray-300">Rent Amount *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.rent_amount}
                    onChange={(e) => setFormData({ ...formData, rent_amount: e.target.value })}
                    required
                    placeholder="0.00"
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">Frequency *</Label>
                  <Select
                    value={formData.rent_frequency}
                    onValueChange={(value) => setFormData({ ...formData, rent_frequency: value })}
                  >
                    <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                      <SelectItem value="weekly" className="text-white">Weekly</SelectItem>
                      <SelectItem value="fortnightly" className="text-white">Fortnightly</SelectItem>
                      <SelectItem value="monthly" className="text-white">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-gray-300">Payment Day</Label>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    value={formData.payment_day}
                    onChange={(e) => setFormData({ ...formData, payment_day: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">Bond Amount</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.bond_amount}
                    onChange={(e) => setFormData({ ...formData, bond_amount: e.target.value })}
                    placeholder="0.00"
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">Bond Lodgement Number</Label>
                  <Input
                    value={formData.bond_lodgement_number}
                    onChange={(e) => setFormData({ ...formData, bond_lodgement_number: e.target.value })}
                    placeholder="RTA bond reference"
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  />
                </div>
              </div>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services" className="space-y-4 mt-4">
              <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <div className="flex items-center gap-2 text-emerald-500">
                  <Zap className="w-4 h-4" />
                  <h3 className="font-semibold">Services Included in Rent</h3>
                </div>
                
                <div className="grid md:grid-cols-2 gap-3">
                  {[
                    { key: 'electricity', label: '⚡ Electricity' },
                    { key: 'gas', label: '🔥 Gas' },
                    { key: 'water', label: '💧 Water' },
                    { key: 'internet', label: '📡 Internet' },
                    { key: 'gardening', label: '🌳 Gardening' },
                    { key: 'pool_maintenance', label: '🏊 Pool Maintenance' }
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between p-2 bg-[#151b23] rounded">
                      <Label className="text-gray-300 text-sm">{label}</Label>
                      <Switch
                        checked={formData.services_included[key]}
                        onCheckedChange={(checked) => setFormData({
                          ...formData,
                          services_included: { ...formData.services_included, [key]: checked }
                        })}
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <Label className="text-gray-300">Other Services</Label>
                  <Input
                    value={formData.services_included.other}
                    onChange={(e) => setFormData({
                      ...formData,
                      services_included: { ...formData.services_included, other: e.target.value }
                    })}
                    placeholder="e.g., Cable TV, Lawn mowing"
                    className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                  />
                </div>
              </div>

              <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <div className="flex items-center gap-2 text-amber-500">
                  <DollarSign className="w-4 h-4" />
                  <h3 className="font-semibold">Service Charges (Not Included in Rent)</h3>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-gray-300">Body Corporate Fee</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.service_charges.body_corporate_fee || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        service_charges: { ...formData.service_charges, body_corporate_fee: e.target.value }
                      })}
                      placeholder="0.00"
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Water Usage</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.service_charges.water_usage || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        service_charges: { ...formData.service_charges, water_usage: e.target.value }
                      })}
                      placeholder="0.00"
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Gas Usage</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.service_charges.gas_usage || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        service_charges: { ...formData.service_charges, gas_usage: e.target.value }
                      })}
                      placeholder="0.00"
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-500">
                    <Shield className="w-4 h-4" />
                    <h3 className="font-semibold">Body Corporate</h3>
                  </div>
                  <Switch
                    checked={formData.body_corporate.applicable}
                    onCheckedChange={(checked) => setFormData({
                      ...formData,
                      body_corporate: { ...formData.body_corporate, applicable: checked }
                    })}
                  />
                </div>

                {formData.body_corporate.applicable && (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-300">Manager Name</Label>
                        <Input
                          value={formData.body_corporate.manager_name}
                          onChange={(e) => setFormData({
                            ...formData,
                            body_corporate: { ...formData.body_corporate, manager_name: e.target.value }
                          })}
                          className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-gray-300">Contact Phone</Label>
                        <Input
                          value={formData.body_corporate.contact_phone}
                          onChange={(e) => setFormData({
                            ...formData,
                            body_corporate: { ...formData.body_corporate, contact_phone: e.target.value }
                          })}
                          className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300">Contact Address</Label>
                      <Input
                        value={formData.body_corporate.contact_address}
                        onChange={(e) => setFormData({
                          ...formData,
                          body_corporate: { ...formData.body_corporate, contact_address: e.target.value }
                        })}
                        className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 bg-[#151b23] rounded">
                      <Label className="text-gray-300 text-sm">By-laws Provided to Tenant</Label>
                      <Switch
                        checked={formData.body_corporate.by_laws_provided}
                        onCheckedChange={(checked) => setFormData({
                          ...formData,
                          body_corporate: { ...formData.body_corporate, by_laws_provided: checked }
                        })}
                      />
                    </div>

                    {formData.body_corporate.by_laws_provided && (
                      <div>
                        <Label className="text-gray-300">Date Provided</Label>
                        <Input
                          type="date"
                          value={formData.body_corporate.by_laws_date_provided}
                          onChange={(e) => setFormData({
                            ...formData,
                            body_corporate: { ...formData.body_corporate, by_laws_date_provided: e.target.value }
                          })}
                          className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-purple-500">
                    <span className="text-lg">🐾</span>
                    <h3 className="font-semibold">Pets</h3>
                  </div>
                  <Switch
                    checked={formData.pets.allowed}
                    onCheckedChange={(checked) => setFormData({
                      ...formData,
                      pets: { ...formData.pets, allowed: checked }
                    })}
                  />
                </div>

                {formData.pets.allowed && (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-300">Pet Bond</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={formData.pets.pet_bond || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            pets: { ...formData.pets, pet_bond: e.target.value }
                          })}
                          placeholder="0.00"
                          className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                        />
                      </div>

                      <div className="flex items-center justify-between p-2 bg-[#151b23] rounded mt-6">
                        <Label className="text-gray-300 text-sm">Requires Lessor Consent</Label>
                        <Switch
                          checked={formData.pets.requires_lessor_consent}
                          onCheckedChange={(checked) => setFormData({
                            ...formData,
                            pets: { ...formData.pets, requires_lessor_consent: checked }
                          })}
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300">Pet Conditions</Label>
                      <Textarea
                        value={formData.pets.conditions}
                        onChange={(e) => setFormData({
                          ...formData,
                          pets: { ...formData.pets, conditions: e.target.value }
                        })}
                        placeholder="Special conditions for keeping pets..."
                        className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label className="text-gray-300">Approved Pets</Label>
                      {formData.pets.approved_pets?.map((pet, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-[#151b23] rounded border border-[#2d3748] mb-2">
                          <span className="text-sm text-white">
                            {pet.name} - {pet.type} {pet.breed && `(${pet.breed})`}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removePet(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <Input
                          value={newPet.type}
                          onChange={(e) => setNewPet({ ...newPet, type: e.target.value })}
                          placeholder="Pet type (e.g., Dog)"
                          className="bg-[#151b23] border-[#2d3748] text-white"
                        />
                        <Input
                          value={newPet.breed}
                          onChange={(e) => setNewPet({ ...newPet, breed: e.target.value })}
                          placeholder="Breed"
                          className="bg-[#151b23] border-[#2d3748] text-white"
                        />
                        <Input
                          value={newPet.name}
                          onChange={(e) => setNewPet({ ...newPet, name: e.target.value })}
                          placeholder="Name"
                          className="bg-[#151b23] border-[#2d3748] text-white"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={addPet}
                          className="border-purple-500/30 text-purple-400"
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Add Pet
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Contacts Tab */}
            <TabsContent value="contacts" className="space-y-4 mt-4">
              <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <div className="flex items-center gap-2 text-red-500">
                  <span className="text-lg">🚨</span>
                  <h3 className="font-semibold">Emergency Repairs Contact</h3>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-300">Contact Name</Label>
                    <Input
                      value={formData.emergency_repairs.contact_name}
                      onChange={(e) => setFormData({
                        ...formData,
                        emergency_repairs: { ...formData.emergency_repairs, contact_name: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Contact Phone</Label>
                    <Input
                      value={formData.emergency_repairs.contact_phone}
                      onChange={(e) => setFormData({
                        ...formData,
                        emergency_repairs: { ...formData.emergency_repairs, contact_phone: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">After Hours Phone</Label>
                    <Input
                      value={formData.emergency_repairs.after_hours_phone}
                      onChange={(e) => setFormData({
                        ...formData,
                        emergency_repairs: { ...formData.emergency_repairs, after_hours_phone: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Email</Label>
                    <Input
                      type="email"
                      value={formData.emergency_repairs.contact_email}
                      onChange={(e) => setFormData({
                        ...formData,
                        emergency_repairs: { ...formData.emergency_repairs, contact_email: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-gray-300">Emergency Procedure Notes</Label>
                  <Textarea
                    value={formData.emergency_repairs.procedure_notes}
                    onChange={(e) => setFormData({
                      ...formData,
                      emergency_repairs: { ...formData.emergency_repairs, procedure_notes: e.target.value }
                    })}
                    placeholder="Instructions for emergency repairs..."
                    className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    rows={3}
                  />
                </div>
              </div>

              <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <h3 className="font-semibold text-white">Lessor / Landlord Details</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-300">Name</Label>
                    <Input
                      value={formData.lessor_details.name}
                      onChange={(e) => setFormData({
                        ...formData,
                        lessor_details: { ...formData.lessor_details, name: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Trading Name</Label>
                    <Input
                      value={formData.lessor_details.trading_name}
                      onChange={(e) => setFormData({
                        ...formData,
                        lessor_details: { ...formData.lessor_details, trading_name: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">ABN</Label>
                    <Input
                      value={formData.lessor_details.abn}
                      onChange={(e) => setFormData({
                        ...formData,
                        lessor_details: { ...formData.lessor_details, abn: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Phone</Label>
                    <Input
                      value={formData.lessor_details.phone}
                      onChange={(e) => setFormData({
                        ...formData,
                        lessor_details: { ...formData.lessor_details, phone: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Email</Label>
                    <Input
                      type="email"
                      value={formData.lessor_details.email}
                      onChange={(e) => setFormData({
                        ...formData,
                        lessor_details: { ...formData.lessor_details, email: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label className="text-gray-300">Address</Label>
                    <Input
                      value={formData.lessor_details.address}
                      onChange={(e) => setFormData({
                        ...formData,
                        lessor_details: { ...formData.lessor_details, address: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <h3 className="font-semibold text-white">Agent / Property Manager Details</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-300">Agency Name</Label>
                    <Input
                      value={formData.agent_details.agency_name}
                      onChange={(e) => setFormData({
                        ...formData,
                        agent_details: { ...formData.agent_details, agency_name: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Agent Name</Label>
                    <Input
                      value={formData.agent_details.agent_name}
                      onChange={(e) => setFormData({
                        ...formData,
                        agent_details: { ...formData.agent_details, agent_name: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">License Number</Label>
                    <Input
                      value={formData.agent_details.license_number}
                      onChange={(e) => setFormData({
                        ...formData,
                        agent_details: { ...formData.agent_details, license_number: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Phone</Label>
                    <Input
                      value={formData.agent_details.phone}
                      onChange={(e) => setFormData({
                        ...formData,
                        agent_details: { ...formData.agent_details, phone: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Email</Label>
                    <Input
                      type="email"
                      value={formData.agent_details.email}
                      onChange={(e) => setFormData({
                        ...formData,
                        agent_details: { ...formData.agent_details, email: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label className="text-gray-300">Address</Label>
                    <Input
                      value={formData.agent_details.address}
                      onChange={(e) => setFormData({
                        ...formData,
                        agent_details: { ...formData.agent_details, address: e.target.value }
                      })}
                      className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Details Tab */}
            <TabsContent value="details" className="space-y-4 mt-4">
              <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <h3 className="font-semibold text-white">Maintenance Responsibilities</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-300">Tenant Responsible For</Label>
                    {formData.maintenance_responsibility.tenant?.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-[#151b23] rounded border border-[#2d3748] mb-2">
                        <span className="text-sm text-white">{item}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFormData({
                            ...formData,
                            maintenance_responsibility: {
                              ...formData.maintenance_responsibility,
                              tenant: formData.maintenance_responsibility.tenant.filter((_, i) => i !== index)
                            }
                          })}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex gap-2 mt-2">
                      <Input
                        value={newTenantResponsibility}
                        onChange={(e) => setNewTenantResponsibility(e.target.value)}
                        placeholder="e.g., Lawn mowing"
                        className="bg-[#151b23] border-[#2d3748] text-white"
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTenantResponsibility())}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addTenantResponsibility}
                        className="border-[#2d3748]"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label className="text-gray-300">Landlord Responsible For</Label>
                    {formData.maintenance_responsibility.landlord?.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-[#151b23] rounded border border-[#2d3748] mb-2">
                        <span className="text-sm text-white">{item}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFormData({
                            ...formData,
                            maintenance_responsibility: {
                              ...formData.maintenance_responsibility,
                              landlord: formData.maintenance_responsibility.landlord.filter((_, i) => i !== index)
                            }
                          })}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex gap-2 mt-2">
                      <Input
                        value={newLandlordResponsibility}
                        onChange={(e) => setNewLandlordResponsibility(e.target.value)}
                        placeholder="e.g., Structural repairs"
                        className="bg-[#151b23] border-[#2d3748] text-white"
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLandlordResponsibility())}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addLandlordResponsibility}
                        className="border-[#2d3748]"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-gray-300">Special Conditions</Label>
                <div className="space-y-2 mt-1">
                  {formData.special_conditions?.map((condition, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex-1 p-2 bg-[#1a2128] rounded border border-[#2d3748] text-sm text-white">
                        {condition}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCondition(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <Input
                      value={newCondition}
                      onChange={(e) => setNewCondition(e.target.value)}
                      placeholder="Add a special condition..."
                      className="bg-[#1a2128] border-[#2d3748] text-white"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCondition();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addCondition}
                      className="border-[#2d3748]"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                  <Label className="text-gray-300">Automatic Renewal</Label>
                  <Switch
                    checked={formData.automatic_renewal}
                    onCheckedChange={(checked) => setFormData({
                      ...formData,
                      automatic_renewal: checked
                    })}
                  />
                </div>

                {formData.automatic_renewal && (
                  <div>
                    <Label className="text-gray-300">Renewal Notice Days</Label>
                    <Input
                      type="number"
                      value={formData.renewal_notice_days}
                      onChange={(e) => setFormData({
                        ...formData,
                        renewal_notice_days: e.target.value
                      })}
                      className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                    />
                  </div>
                )}
              </div>

              <div>
                <Label className="text-gray-300">Internal Notes</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Add any internal notes about this lease..."
                  className="bg-[#1a2128] border-[#2d3748] text-white min-h-24 mt-1"
                />
              </div>
            </TabsContent>
          </Tabs>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2d3748]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-[#2d3748] text-gray-300"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {lease ? 'Update Lease' : 'Create Lease'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}