import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { X, Building2, MapPin, Wrench, Shield, Users, Zap } from 'lucide-react';
import { toast } from 'sonner';
import MobileDialog from '@/components/mobile/MobileDialog';
import { MobileInput } from '@/components/mobile/MobileInput';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function PropertyFormDialog({ isOpen, onClose, property }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    status: 'active',
    property_type: 'house',
    address_structured: {
      line1: '',
      line2: '',
      suburb: '',
      state: 'QLD',
      postcode: '',
      country: 'AU'
    },
    room_details: {
      bedrooms: 0,
      bathrooms: 0,
      living_rooms: 0,
      kitchen_count: 1,
      office_rooms: 0,
      storage_rooms: 0,
      garage_spaces: 0
    },
    build_details: {
      year_built: null,
      construction_type: 'brick',
      floor_area_m2: null,
      land_area_m2: null,
      storeys: 1,
      roof_type: ''
    },
    accessibility_features: {
      wheelchair_access: false,
      ramp_access: false,
      widened_doorways: false,
      grab_rails_bathroom: false,
      grab_rails_bedroom: false,
      accessible_bathroom: false,
      accessible_kitchen: false,
      visual_fire_alarms: false,
      hearing_loop: false,
      elevator_lift: false,
      level_entry: false,
      accessible_parking: false,
      emergency_call_system: false,
      notes: ''
    },
    safety_equipment: {
      fire_extinguishers: 0,
      smoke_alarms: 0,
      emergency_lighting: false,
      first_aid_kits: 0,
      defibrillator: false,
      oxygen_equipment: false,
      fire_blankets: 0,
      emergency_exits: 0
    },
    utilities: {
      electricity: { provider: '', meter_number: '', nmi: '', smart_meter: false },
      gas: { provider: '', meter_number: '', mirn: '' },
      water: { provider: '', meter_number: '', account_number: '' },
      internet: { type: 'nbn_fttp', provider: '', plan: '' }
    },
    contact_details: {
      phone: '',
      emergency_phone: '',
      email: ''
    },
    capacity: null,
    current_occupancy: null,
    max_participants: null,
    manager_email: '',
    tags: [],
    notes: ''
  });
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    if (property) {
      setFormData({
        code: property.code || '',
        name: property.name || '',
        status: property.status || 'active',
        property_type: property.property_type || 'house',
        address_structured: property.address_structured || {
          line1: '',
          line2: '',
          suburb: '',
          state: 'QLD',
          postcode: '',
          country: 'AU'
        },
        room_details: property.room_details || {
          bedrooms: 0,
          bathrooms: 0,
          living_rooms: 0,
          kitchen_count: 1,
          office_rooms: 0,
          storage_rooms: 0,
          garage_spaces: 0
        },
        build_details: property.build_details || {
          year_built: null,
          construction_type: 'brick',
          floor_area_m2: null,
          land_area_m2: null,
          storeys: 1,
          roof_type: ''
        },
        accessibility_features: property.accessibility_features || {
          wheelchair_access: false,
          ramp_access: false,
          widened_doorways: false,
          grab_rails_bathroom: false,
          grab_rails_bedroom: false,
          accessible_bathroom: false,
          accessible_kitchen: false,
          visual_fire_alarms: false,
          hearing_loop: false,
          elevator_lift: false,
          level_entry: false,
          accessible_parking: false,
          emergency_call_system: false,
          notes: ''
        },
        safety_equipment: property.safety_equipment || {
          fire_extinguishers: 0,
          smoke_alarms: 0,
          emergency_lighting: false,
          first_aid_kits: 0,
          defibrillator: false,
          oxygen_equipment: false,
          fire_blankets: 0,
          emergency_exits: 0
        },
        utilities: property.utilities || {
          electricity: { provider: '', meter_number: '', nmi: '', smart_meter: false },
          gas: { provider: '', meter_number: '', mirn: '' },
          water: { provider: '', meter_number: '', account_number: '' },
          internet: { type: 'nbn_fttp', provider: '', plan: '' }
        },
        contact_details: property.contact_details || {
          phone: '',
          emergency_phone: '',
          email: ''
        },
        capacity: property.capacity || null,
        current_occupancy: property.current_occupancy || null,
        max_participants: property.max_participants || null,
        manager_email: property.manager_email || '',
        tags: property.tags || [],
        notes: property.notes || ''
      });
    }
  }, [property, isOpen]);

  const saveMutation = useMutation({
    mutationFn: (data) => {
      // Generate full_address from structured address
      const addr = data.address_structured;
      const fullAddress = [
        addr.line1,
        addr.line2,
        addr.suburb,
        addr.state,
        addr.postcode
      ].filter(Boolean).join(', ');
      
      const payload = {
        ...data,
        full_address: fullAddress,
        // Backward compatibility
        address: fullAddress
      };

      if (property) {
        return dataClient.entities.Property.update(property.id, payload);
      }
      return dataClient.entities.Property.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      toast.success(property ? 'Property updated' : 'Property created');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Please enter a property name');
      return;
    }
    if (!formData.address_structured.line1.trim()) {
      toast.error('Please enter a street address');
      return;
    }
    
    saveMutation.mutate(formData);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, newTag.trim()] });
      setNewTag('');
    }
  };

  const removeTag = (tag) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  return (
    <MobileDialog 
      isOpen={isOpen} 
      onClose={onClose}
      title={property ? 'Edit Property' : 'Add New Property'}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-[#1a2128] border border-[#2d3748]">
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="utilities">Utilities & Safety</TabsTrigger>
          </TabsList>

          {/* Basic Information Tab */}
          <TabsContent value="basic" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MobileInput
                label="Property Code"
                value={formData.code}
                onChange={(value) => setFormData({ ...formData, code: value })}
                placeholder="e.g., PROP-001"
              />

              <MobileInput
                label="Property Name *"
                value={formData.name}
                onChange={(value) => setFormData({ ...formData, name: value })}
                placeholder="e.g., Main Street Unit 5"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MobileSelect
                label="Property Type *"
                value={formData.property_type}
                onChange={(value) => setFormData({ ...formData, property_type: value })}
                options={[
                  { value: 'house', label: '🏠 House' },
                  { value: 'unit', label: '🏢 Unit' },
                  { value: 'apartment', label: '🏬 Apartment' },
                  { value: 'SDA', label: '♿ SDA' },
                  { value: 'SIL', label: '🏘️ SIL' },
                  { value: 'respite_care', label: '🏥 Respite Care' },
                  { value: 'day_care', label: '🌞 Day Care' },
                  { value: 'independent_living', label: '🏡 Independent Living' },
                  { value: 'office', label: '💼 Office' },
                  { value: 'other', label: 'Other' }
                ]}
                required
              />

              <MobileSelect
                label="Status *"
                value={formData.status}
                onChange={(value) => setFormData({ ...formData, status: value })}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'vacant', label: 'Vacant' },
                  { value: 'maintenance', label: 'Maintenance' },
                  { value: 'decommissioned', label: 'Decommissioned' }
                ]}
                required
              />
            </div>

            <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <div className="flex items-center gap-2 text-emerald-500">
                <MapPin className="w-4 h-4" />
                <h3 className="font-semibold">Address *</h3>
              </div>
              
              <MobileInput
                label="Street Address"
                value={formData.address_structured.line1}
                onChange={(value) => setFormData({
                  ...formData,
                  address_structured: { ...formData.address_structured, line1: value }
                })}
                placeholder="e.g., 123 Main Street"
                required
              />

              <MobileInput
                label="Address Line 2"
                value={formData.address_structured.line2}
                onChange={(value) => setFormData({
                  ...formData,
                  address_structured: { ...formData.address_structured, line2: value }
                })}
                placeholder="Unit, Suite, etc."
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MobileInput
                  label="Suburb"
                  value={formData.address_structured.suburb}
                  onChange={(value) => setFormData({
                    ...formData,
                    address_structured: { ...formData.address_structured, suburb: value }
                  })}
                  placeholder="Suburb"
                />

                <MobileSelect
                  label="State"
                  value={formData.address_structured.state}
                  onChange={(value) => setFormData({
                    ...formData,
                    address_structured: { ...formData.address_structured, state: value }
                  })}
                  options={[
                    { value: 'QLD', label: 'QLD' },
                    { value: 'NSW', label: 'NSW' },
                    { value: 'VIC', label: 'VIC' },
                    { value: 'WA', label: 'WA' },
                    { value: 'SA', label: 'SA' },
                    { value: 'TAS', label: 'TAS' },
                    { value: 'ACT', label: 'ACT' },
                    { value: 'NT', label: 'NT' }
                  ]}
                />

                <MobileInput
                  label="Postcode"
                  value={formData.address_structured.postcode}
                  onChange={(value) => setFormData({
                    ...formData,
                    address_structured: { ...formData.address_structured, postcode: value }
                  })}
                  placeholder="4000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <MobileInput
                label="Capacity"
                type="number"
                value={formData.capacity || ''}
                onChange={(value) => setFormData({ ...formData, capacity: parseInt(value) || null })}
                placeholder="Max occupancy"
              />

              <MobileInput
                label="Current Occupancy"
                type="number"
                value={formData.current_occupancy || ''}
                onChange={(value) => setFormData({ ...formData, current_occupancy: parseInt(value) || null })}
                placeholder="Current"
              />

              <MobileInput
                label="Max Participants"
                type="number"
                value={formData.max_participants || ''}
                onChange={(value) => setFormData({ ...formData, max_participants: parseInt(value) || null })}
                placeholder="NDIS"
              />
            </div>

            <div>
              <Label className="text-gray-300">Tags</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="e.g., NDIS, High Support"
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
                <Button type="button" onClick={addTag} variant="outline" className="border-emerald-500/30 text-emerald-500">
                  Add
                </Button>
              </div>
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map((tag, idx) => (
                    <Badge key={idx} className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">
                      {tag}
                      <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => removeTag(tag)} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Details Tab */}
          <TabsContent value="details" className="space-y-4 mt-4">
            <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <div className="flex items-center gap-2 text-blue-500">
                <Building2 className="w-4 h-4" />
                <h3 className="font-semibold">Room Details</h3>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MobileInput
                  label="Bedrooms"
                  type="number"
                  value={formData.room_details.bedrooms}
                  onChange={(value) => setFormData({
                    ...formData,
                    room_details: { ...formData.room_details, bedrooms: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="Bathrooms"
                  type="number"
                  value={formData.room_details.bathrooms}
                  onChange={(value) => setFormData({
                    ...formData,
                    room_details: { ...formData.room_details, bathrooms: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="Living Rooms"
                  type="number"
                  value={formData.room_details.living_rooms}
                  onChange={(value) => setFormData({
                    ...formData,
                    room_details: { ...formData.room_details, living_rooms: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="Kitchens"
                  type="number"
                  value={formData.room_details.kitchen_count}
                  onChange={(value) => setFormData({
                    ...formData,
                    room_details: { ...formData.room_details, kitchen_count: parseInt(value) || 1 }
                  })}
                />
                <MobileInput
                  label="Office Rooms"
                  type="number"
                  value={formData.room_details.office_rooms}
                  onChange={(value) => setFormData({
                    ...formData,
                    room_details: { ...formData.room_details, office_rooms: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="Storage Rooms"
                  type="number"
                  value={formData.room_details.storage_rooms}
                  onChange={(value) => setFormData({
                    ...formData,
                    room_details: { ...formData.room_details, storage_rooms: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="Garage Spaces"
                  type="number"
                  value={formData.room_details.garage_spaces}
                  onChange={(value) => setFormData({
                    ...formData,
                    room_details: { ...formData.room_details, garage_spaces: parseInt(value) || 0 }
                  })}
                />
              </div>
            </div>

            <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <div className="flex items-center gap-2 text-purple-500">
                <Wrench className="w-4 h-4" />
                <h3 className="font-semibold">Build Details</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MobileInput
                  label="Year Built"
                  type="number"
                  value={formData.build_details.year_built || ''}
                  onChange={(value) => setFormData({
                    ...formData,
                    build_details: { ...formData.build_details, year_built: parseInt(value) || null }
                  })}
                  placeholder="e.g., 2020"
                />
                
                <MobileSelect
                  label="Construction Type"
                  value={formData.build_details.construction_type}
                  onChange={(value) => setFormData({
                    ...formData,
                    build_details: { ...formData.build_details, construction_type: value }
                  })}
                  options={[
                    { value: 'brick', label: 'Brick' },
                    { value: 'timber', label: 'Timber' },
                    { value: 'concrete', label: 'Concrete' },
                    { value: 'steel', label: 'Steel' },
                    { value: 'mixed', label: 'Mixed' },
                    { value: 'other', label: 'Other' }
                  ]}
                />

                <MobileInput
                  label="Floor Area (m²)"
                  type="number"
                  value={formData.build_details.floor_area_m2 || ''}
                  onChange={(value) => setFormData({
                    ...formData,
                    build_details: { ...formData.build_details, floor_area_m2: parseFloat(value) || null }
                  })}
                />

                <MobileInput
                  label="Land Area (m²)"
                  type="number"
                  value={formData.build_details.land_area_m2 || ''}
                  onChange={(value) => setFormData({
                    ...formData,
                    build_details: { ...formData.build_details, land_area_m2: parseFloat(value) || null }
                  })}
                />

                <MobileInput
                  label="Storeys"
                  type="number"
                  value={formData.build_details.storeys}
                  onChange={(value) => setFormData({
                    ...formData,
                    build_details: { ...formData.build_details, storeys: parseInt(value) || 1 }
                  })}
                />

                <MobileInput
                  label="Roof Type"
                  value={formData.build_details.roof_type}
                  onChange={(value) => setFormData({
                    ...formData,
                    build_details: { ...formData.build_details, roof_type: value }
                  })}
                  placeholder="e.g., Tile, Metal"
                />
              </div>
            </div>

            <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <div className="flex items-center gap-2 text-cyan-500">
                <Users className="w-4 h-4" />
                <h3 className="font-semibold">Accessibility Features</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { key: 'wheelchair_access', label: '♿ Wheelchair Access' },
                  { key: 'ramp_access', label: 'Ramp Access' },
                  { key: 'widened_doorways', label: 'Widened Doorways' },
                  { key: 'grab_rails_bathroom', label: 'Grab Rails (Bathroom)' },
                  { key: 'grab_rails_bedroom', label: 'Grab Rails (Bedroom)' },
                  { key: 'accessible_bathroom', label: 'Accessible Bathroom' },
                  { key: 'accessible_kitchen', label: 'Accessible Kitchen' },
                  { key: 'visual_fire_alarms', label: 'Visual Fire Alarms' },
                  { key: 'hearing_loop', label: 'Hearing Loop' },
                  { key: 'elevator_lift', label: 'Elevator/Lift' },
                  { key: 'level_entry', label: 'Level Entry' },
                  { key: 'accessible_parking', label: 'Accessible Parking' },
                  { key: 'emergency_call_system', label: '🚨 Emergency Call System' }
                ].map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between p-2 bg-[#151b23] rounded">
                    <Label className="text-gray-300 text-sm">{label}</Label>
                    <Switch
                      checked={formData.accessibility_features[key]}
                      onCheckedChange={(checked) => setFormData({
                        ...formData,
                        accessibility_features: { ...formData.accessibility_features, [key]: checked }
                      })}
                    />
                  </div>
                ))}
              </div>

              <div>
                <Label className="text-gray-300">Accessibility Notes</Label>
                <Textarea
                  value={formData.accessibility_features.notes}
                  onChange={(e) => setFormData({
                    ...formData,
                    accessibility_features: { ...formData.accessibility_features, notes: e.target.value }
                  })}
                  placeholder="Additional accessibility information..."
                  className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                  rows={3}
                />
              </div>
            </div>

            <div>
              <Label className="text-gray-300">Property Manager Email</Label>
              <Input
                type="email"
                value={formData.manager_email}
                onChange={(e) => setFormData({ ...formData, manager_email: e.target.value })}
                placeholder="manager@example.com"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">General Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional property information..."
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                rows={4}
              />
            </div>
          </TabsContent>

          {/* Utilities & Safety Tab */}
          <TabsContent value="utilities" className="space-y-4 mt-4">
            <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <div className="flex items-center gap-2 text-amber-500">
                <Zap className="w-4 h-4" />
                <h3 className="font-semibold">Utilities</h3>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm text-gray-400">⚡ Electricity</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <MobileInput
                    label="Provider"
                    value={formData.utilities.electricity.provider}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        electricity: { ...formData.utilities.electricity, provider: value }
                      }
                    })}
                  />
                  <MobileInput
                    label="NMI"
                    value={formData.utilities.electricity.nmi}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        electricity: { ...formData.utilities.electricity, nmi: value }
                      }
                    })}
                  />
                  <MobileInput
                    label="Meter Number"
                    value={formData.utilities.electricity.meter_number}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        electricity: { ...formData.utilities.electricity, meter_number: value }
                      }
                    })}
                  />
                  <div className="flex items-center justify-between p-2 bg-[#151b23] rounded">
                    <Label className="text-gray-300 text-sm">Smart Meter</Label>
                    <Switch
                      checked={formData.utilities.electricity.smart_meter}
                      onCheckedChange={(checked) => setFormData({
                        ...formData,
                        utilities: {
                          ...formData.utilities,
                          electricity: { ...formData.utilities.electricity, smart_meter: checked }
                        }
                      })}
                    />
                  </div>
                </div>

                <h4 className="text-sm text-gray-400 mt-4">🔥 Gas</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <MobileInput
                    label="Provider"
                    value={formData.utilities.gas.provider}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        gas: { ...formData.utilities.gas, provider: value }
                      }
                    })}
                  />
                  <MobileInput
                    label="MIRN"
                    value={formData.utilities.gas.mirn}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        gas: { ...formData.utilities.gas, mirn: value }
                      }
                    })}
                  />
                  <MobileInput
                    label="Meter Number"
                    value={formData.utilities.gas.meter_number}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        gas: { ...formData.utilities.gas, meter_number: value }
                      }
                    })}
                  />
                </div>

                <h4 className="text-sm text-gray-400 mt-4">💧 Water</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <MobileInput
                    label="Provider"
                    value={formData.utilities.water.provider}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        water: { ...formData.utilities.water, provider: value }
                      }
                    })}
                  />
                  <MobileInput
                    label="Account Number"
                    value={formData.utilities.water.account_number}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        water: { ...formData.utilities.water, account_number: value }
                      }
                    })}
                  />
                  <MobileInput
                    label="Meter Number"
                    value={formData.utilities.water.meter_number}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        water: { ...formData.utilities.water, meter_number: value }
                      }
                    })}
                  />
                </div>

                <h4 className="text-sm text-gray-400 mt-4">📡 Internet</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <MobileSelect
                    label="Connection Type"
                    value={formData.utilities.internet.type}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        internet: { ...formData.utilities.internet, type: value }
                      }
                    })}
                    options={[
                      { value: 'nbn_fttp', label: 'NBN FTTP' },
                      { value: 'nbn_fttc', label: 'NBN FTTC' },
                      { value: 'nbn_fttn', label: 'NBN FTTN' },
                      { value: 'nbn_hfc', label: 'NBN HFC' },
                      { value: 'adsl', label: 'ADSL' },
                      { value: '4g', label: '4G' },
                      { value: '5g', label: '5G' },
                      { value: 'satellite', label: 'Satellite' },
                      { value: 'other', label: 'Other' }
                    ]}
                  />
                  <MobileInput
                    label="Provider"
                    value={formData.utilities.internet.provider}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        internet: { ...formData.utilities.internet, provider: value }
                      }
                    })}
                  />
                  <MobileInput
                    label="Plan"
                    value={formData.utilities.internet.plan}
                    onChange={(value) => setFormData({
                      ...formData,
                      utilities: {
                        ...formData.utilities,
                        internet: { ...formData.utilities.internet, plan: value }
                      }
                    })}
                  />
                </div>
            </div>
            </div>

            <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <div className="flex items-center gap-2 text-red-500">
                <Shield className="w-4 h-4" />
                <h3 className="font-semibold">Safety Equipment</h3>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MobileInput
                  label="🧯 Fire Extinguishers"
                  type="number"
                  value={formData.safety_equipment.fire_extinguishers}
                  onChange={(value) => setFormData({
                    ...formData,
                    safety_equipment: { ...formData.safety_equipment, fire_extinguishers: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="🔔 Smoke Alarms"
                  type="number"
                  value={formData.safety_equipment.smoke_alarms}
                  onChange={(value) => setFormData({
                    ...formData,
                    safety_equipment: { ...formData.safety_equipment, smoke_alarms: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="🚑 First Aid Kits"
                  type="number"
                  value={formData.safety_equipment.first_aid_kits}
                  onChange={(value) => setFormData({
                    ...formData,
                    safety_equipment: { ...formData.safety_equipment, first_aid_kits: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="🧯 Fire Blankets"
                  type="number"
                  value={formData.safety_equipment.fire_blankets}
                  onChange={(value) => setFormData({
                    ...formData,
                    safety_equipment: { ...formData.safety_equipment, fire_blankets: parseInt(value) || 0 }
                  })}
                />
                <MobileInput
                  label="🚪 Emergency Exits"
                  type="number"
                  value={formData.safety_equipment.emergency_exits}
                  onChange={(value) => setFormData({
                    ...formData,
                    safety_equipment: { ...formData.safety_equipment, emergency_exits: parseInt(value) || 0 }
                  })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center justify-between p-2 bg-[#151b23] rounded">
                  <Label className="text-gray-300 text-sm">💡 Emergency Lighting</Label>
                  <Switch
                    checked={formData.safety_equipment.emergency_lighting}
                    onCheckedChange={(checked) => setFormData({
                      ...formData,
                      safety_equipment: { ...formData.safety_equipment, emergency_lighting: checked }
                    })}
                  />
                </div>
                <div className="flex items-center justify-between p-2 bg-[#151b23] rounded">
                  <Label className="text-gray-300 text-sm">❤️ Defibrillator</Label>
                  <Switch
                    checked={formData.safety_equipment.defibrillator}
                    onCheckedChange={(checked) => setFormData({
                      ...formData,
                      safety_equipment: { ...formData.safety_equipment, defibrillator: checked }
                    })}
                  />
                </div>
                <div className="flex items-center justify-between p-2 bg-[#151b23] rounded">
                  <Label className="text-gray-300 text-sm">🫁 Oxygen Equipment</Label>
                  <Switch
                    checked={formData.safety_equipment.oxygen_equipment}
                    onCheckedChange={(checked) => setFormData({
                      ...formData,
                      safety_equipment: { ...formData.safety_equipment, oxygen_equipment: checked }
                    })}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <h3 className="font-semibold text-white">Contact Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MobileInput
                  label="Phone"
                  value={formData.contact_details.phone}
                  onChange={(value) => setFormData({
                    ...formData,
                    contact_details: { ...formData.contact_details, phone: value }
                  })}
                  placeholder="(07) 1234 5678"
                />
                <MobileInput
                  label="Emergency Phone"
                  value={formData.contact_details.emergency_phone}
                  onChange={(value) => setFormData({
                    ...formData,
                    contact_details: { ...formData.contact_details, emergency_phone: value }
                  })}
                  placeholder="Emergency contact"
                />
                <MobileInput
                  label="Email"
                  type="email"
                  value={formData.contact_details.email}
                  onChange={(value) => setFormData({
                    ...formData,
                    contact_details: { ...formData.contact_details, email: value }
                  })}
                  placeholder="property@example.com"
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Form Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-[#2d3748]">
          <Button type="button" variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300 h-12">
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={saveMutation.isPending}
            className="bg-emerald-500 hover:bg-emerald-600 text-white h-12"
          >
            {saveMutation.isPending ? 'Saving...' : property ? 'Update Property' : 'Create Property'}
          </Button>
        </div>
      </form>
    </MobileDialog>
  );
}