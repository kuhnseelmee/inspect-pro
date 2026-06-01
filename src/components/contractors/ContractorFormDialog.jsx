import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, Plus, X, Upload, Shield } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';
import MobileSelect from '@/components/mobile/MobileSelect';
import { MobileDatePicker } from '@/components/mobile/MobileDateTimePicker';

const SPECIALIZATIONS = [
  'plumbing', 'electrical', 'hvac', 'structural', 'painting', 
  'flooring', 'roofing', 'landscaping', 'cleaning', 'appliances',
  'security', 'accessibility', 'general_maintenance'
];

const INSURANCE_TYPES = [
  'public_liability', 'workers_compensation', 'professional_indemnity',
  'income_protection', 'vehicle', 'other'
];

export default function ContractorFormDialog({ isOpen, onClose, contractor = null }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    staff_name: '',
    email: '',
    phone: '',
    mobile_phone: '',
    emp_basis: 'contractor',
    status: 'active',
    contractor_specializations: [],
    years_experience: '',
    business_details: {
      trading_name: '',
      abn: '',
      website: '',
      business_type: 'sole_trader',
      gst_registered: false
    },
    insurance_policies: [],
    business_hours: {
      after_hours_available: false,
      emergency_callout: false
    }
  });

  const [newSpecialization, setNewSpecialization] = useState('');
  const [newInsurance, setNewInsurance] = useState({
    policy_type: 'public_liability',
    provider: '',
    policy_number: '',
    coverage_amount: '',
    expiry_date: '',
    certificate_url: ''
  });

  useEffect(() => {
    if (contractor && isOpen) {
      setFormData({
        staff_name: contractor.staff_name || '',
        email: contractor.email || '',
        phone: contractor.phone || '',
        mobile_phone: contractor.mobile_phone || '',
        emp_basis: 'contractor',
        status: contractor.status || 'active',
        contractor_specializations: contractor.contractor_specializations || [],
        years_experience: contractor.years_experience || '',
        business_details: contractor.business_details || {
          trading_name: '',
          abn: '',
          website: '',
          business_type: 'sole_trader',
          gst_registered: false
        },
        insurance_policies: contractor.insurance_policies || [],
        business_hours: contractor.business_hours || {
          after_hours_available: false,
          emergency_callout: false
        }
      });
    } else if (!isOpen) {
      // Reset form when dialog closes
      setFormData({
        staff_name: '',
        email: '',
        phone: '',
        mobile_phone: '',
        emp_basis: 'contractor',
        status: 'active',
        contractor_specializations: [],
        years_experience: '',
        business_details: {
          trading_name: '',
          abn: '',
          website: '',
          business_type: 'sole_trader',
          gst_registered: false
        },
        insurance_policies: [],
        business_hours: {
          after_hours_available: false,
          emergency_callout: false
        }
      });
    }
  }, [contractor, isOpen]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (contractor) {
        return await dataClient.entities.Staff.update(contractor.id, data);
      } else {
        return await dataClient.entities.Staff.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractors'] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success(contractor ? 'Contractor updated successfully' : 'Contractor added successfully');
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to ${contractor ? 'update' : 'add'} contractor: ` + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  const addSpecialization = () => {
    if (newSpecialization && !formData.contractor_specializations.includes(newSpecialization)) {
      setFormData({
        ...formData,
        contractor_specializations: [...formData.contractor_specializations, newSpecialization]
      });
      setNewSpecialization('');
    }
  };

  const removeSpecialization = (spec) => {
    setFormData({
      ...formData,
      contractor_specializations: formData.contractor_specializations.filter(s => s !== spec)
    });
  };

  const addInsurance = () => {
    if (newInsurance.provider && newInsurance.policy_number) {
      setFormData({
        ...formData,
        insurance_policies: [...formData.insurance_policies, { ...newInsurance, verified: false }]
      });
      setNewInsurance({
        policy_type: 'public_liability',
        provider: '',
        policy_number: '',
        coverage_amount: '',
        expiry_date: '',
        certificate_url: ''
      });
    }
  };

  const removeInsurance = (index) => {
    setFormData({
      ...formData,
      insurance_policies: formData.insurance_policies.filter((_, i) => i !== index)
    });
  };

  const handleFileUpload = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { file_url } = await dataClient.integrations.Core.UploadFile({ file });
      const updatedPolicies = [...formData.insurance_policies];
      updatedPolicies[index].certificate_url = file_url;
      setFormData({ ...formData, insurance_policies: updatedPolicies });
      toast.success('Certificate uploaded');
    } catch (error) {
      toast.error('Failed to upload: ' + error.message);
    }
  };

  return (
    <MobileDialog
      isOpen={isOpen}
      onClose={onClose}
      title={contractor ? 'Edit Contractor' : 'Add New Contractor'}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card className="bg-[#1a2128] border-[#2d3748]">
          <CardHeader>
            <CardTitle className="text-white text-base">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-300 text-sm font-medium block mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.staff_name}
                  onChange={(e) => setFormData({ ...formData, staff_name: e.target.value })}
                  required
                  placeholder="Full name"
                  className="bg-[#151b23] border-[#2d3748] text-white"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium block mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  placeholder="email@example.com"
                  className="bg-[#151b23] border-[#2d3748] text-white"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium block mb-2">Phone</label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Phone number"
                  className="bg-[#151b23] border-[#2d3748] text-white"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium block mb-2">Mobile</label>
                <Input
                  value={formData.mobile_phone}
                  onChange={(e) => setFormData({ ...formData, mobile_phone: e.target.value })}
                  placeholder="Mobile number"
                  className="bg-[#151b23] border-[#2d3748] text-white"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Details */}
        <Card className="bg-[#1a2128] border-[#2d3748]">
          <CardHeader>
            <CardTitle className="text-white text-base">Business Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-300 text-sm font-medium block mb-2">Trading Name</label>
                <Input
                  value={formData.business_details.trading_name}
                  onChange={(e) => setFormData({
                    ...formData,
                    business_details: { ...formData.business_details, trading_name: e.target.value }
                  })}
                  placeholder="Business name"
                  className="bg-[#151b23] border-[#2d3748] text-white"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium block mb-2">ABN</label>
                <Input
                  value={formData.business_details.abn}
                  onChange={(e) => setFormData({
                    ...formData,
                    business_details: { ...formData.business_details, abn: e.target.value }
                  })}
                  placeholder="Australian Business Number"
                  className="bg-[#151b23] border-[#2d3748] text-white"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium block mb-2">Website</label>
                <Input
                  value={formData.business_details.website}
                  onChange={(e) => setFormData({
                    ...formData,
                    business_details: { ...formData.business_details, website: e.target.value }
                  })}
                  placeholder="https://..."
                  className="bg-[#151b23] border-[#2d3748] text-white"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium block mb-2">Years Experience</label>
                <Input
                  type="number"
                  value={formData.years_experience}
                  onChange={(e) => setFormData({ ...formData, years_experience: parseInt(e.target.value) || '' })}
                  placeholder="Years in business"
                  className="bg-[#151b23] border-[#2d3748] text-white"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-gray-300 text-sm">
                <input
                  type="checkbox"
                  checked={formData.business_details.gst_registered}
                  onChange={(e) => setFormData({
                    ...formData,
                    business_details: { ...formData.business_details, gst_registered: e.target.checked }
                  })}
                  className="w-4 h-4 rounded border-[#2d3748] bg-[#151b23]"
                />
                GST Registered
              </label>
              
              <label className="flex items-center gap-2 text-gray-300 text-sm">
                <input
                  type="checkbox"
                  checked={formData.business_hours.after_hours_available}
                  onChange={(e) => setFormData({
                    ...formData,
                    business_hours: { ...formData.business_hours, after_hours_available: e.target.checked }
                  })}
                  className="w-4 h-4 rounded border-[#2d3748] bg-[#151b23]"
                />
                After Hours Available
              </label>

              <label className="flex items-center gap-2 text-gray-300 text-sm">
                <input
                  type="checkbox"
                  checked={formData.business_hours.emergency_callout}
                  onChange={(e) => setFormData({
                    ...formData,
                    business_hours: { ...formData.business_hours, emergency_callout: e.target.checked }
                  })}
                  className="w-4 h-4 rounded border-[#2d3748] bg-[#151b23]"
                />
                Emergency Callout
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Service Specializations */}
        <Card className="bg-[#1a2128] border-[#2d3748]">
          <CardHeader>
            <CardTitle className="text-white text-base">Service Specializations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <MobileSelect
                value={newSpecialization}
                onChange={setNewSpecialization}
                options={SPECIALIZATIONS.map(s => ({ value: s, label: s.replace('_', ' ').toUpperCase() }))}
                placeholder="Select specialization"
                className="flex-1"
              />
              <Button type="button" onClick={addSpecialization} size="icon" className="bg-emerald-500 hover:bg-emerald-600 shrink-0">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.contractor_specializations.map((spec, idx) => (
                <Badge key={idx} className="bg-blue-500/20 text-blue-400 pr-1">
                  {spec.replace('_', ' ').toUpperCase()}
                  <button
                    type="button"
                    onClick={() => removeSpecialization(spec)}
                    className="ml-2 hover:text-red-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Insurance Policies */}
        <Card className="bg-[#1a2128] border-[#2d3748]">
          <CardHeader>
            <CardTitle className="text-white text-base flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" />
              Insurance Policies
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing Policies */}
            {formData.insurance_policies.map((policy, idx) => (
              <div key={idx} className="p-4 bg-[#151b23] rounded-lg border border-[#2d3748]">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <Badge className="bg-purple-500/20 text-purple-400 text-xs mb-2">
                      {policy.policy_type.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <p className="text-sm font-medium text-white">{policy.provider}</p>
                    <p className="text-xs text-gray-400">Policy: {policy.policy_number}</p>
                    {policy.expiry_date && (
                      <p className="text-xs text-gray-400">Expires: {new Date(policy.expiry_date).toLocaleDateString()}</p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeInsurance(idx)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                {policy.certificate_url && (
                  <a href={policy.certificate_url} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-500 hover:underline">
                    View Certificate
                  </a>
                )}
              </div>
            ))}

            {/* Add New Insurance */}
            <div className="p-4 bg-[#151b23] rounded-lg border border-emerald-500/30 space-y-3">
              <p className="text-sm font-medium text-white">Add Insurance Policy</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <MobileSelect
                  label="Policy Type"
                  value={newInsurance.policy_type}
                  onChange={(value) => setNewInsurance({ ...newInsurance, policy_type: value })}
                  options={INSURANCE_TYPES.map(t => ({ value: t, label: t.replace('_', ' ').toUpperCase() }))}
                />
                <div>
                  <label className="text-gray-300 text-sm font-medium block mb-2">Provider</label>
                  <Input
                    value={newInsurance.provider}
                    onChange={(e) => setNewInsurance({ ...newInsurance, provider: e.target.value })}
                    placeholder="Insurance provider"
                    className="bg-[#1a2128] border-[#2d3748] text-white"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm font-medium block mb-2">Policy Number</label>
                  <Input
                    value={newInsurance.policy_number}
                    onChange={(e) => setNewInsurance({ ...newInsurance, policy_number: e.target.value })}
                    placeholder="Policy number"
                    className="bg-[#1a2128] border-[#2d3748] text-white"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm font-medium block mb-2">Coverage Amount (AUD)</label>
                  <Input
                    type="number"
                    value={newInsurance.coverage_amount}
                    onChange={(e) => setNewInsurance({ ...newInsurance, coverage_amount: parseInt(e.target.value) || '' })}
                    placeholder="Coverage amount"
                    className="bg-[#1a2128] border-[#2d3748] text-white"
                  />
                </div>
                <MobileDatePicker
                  label="Expiry Date"
                  value={newInsurance.expiry_date}
                  onChange={(value) => setNewInsurance({ ...newInsurance, expiry_date: value })}
                />
              </div>
              <Button type="button" onClick={addInsurance} className="w-full bg-emerald-500 hover:bg-emerald-600">
                <Plus className="w-4 h-4 mr-2" />
                Add Policy
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saveMutation.isPending}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {contractor ? 'Update Contractor' : 'Add Contractor'}
          </Button>
        </div>
      </form>
    </MobileDialog>
  );
}