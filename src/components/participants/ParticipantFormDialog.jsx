import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';
import MobileSelect from '@/components/mobile/MobileSelect';
import { MobileDatePicker } from '@/components/mobile/MobileDateTimePicker';

export default function ParticipantFormDialog({ isOpen, participant, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(participant || {
    first_name: '',
    last_name: '',
    preferred_name: '',
    ndis_number: '',
    email: '',
    mobile_phone: '',
    date_of_birth: '',
    property_id: '',
    care_level: 'medium',
    status: 'active',
    funding_type: 'NDIA Managed'
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (participant) {
        return await dataClient.entities.Participant.update(participant.id, data);
      }
      return await dataClient.entities.Participant.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      toast.success(participant ? 'Participant updated' : 'Participant created');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  return (
    <MobileDialog 
      isOpen={isOpen} 
      onClose={onClose}
      title={participant ? 'Edit Participant' : 'New Participant'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">
              First Name <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              required
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">
              Last Name <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              required
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>
        </div>

        <div>
          <label className="text-gray-300 text-sm font-medium block mb-2">Preferred Name</label>
          <Input
            value={formData.preferred_name}
            onChange={(e) => setFormData({ ...formData, preferred_name: e.target.value })}
            className="bg-[#1a2128] border-[#2d3748] text-white"
          />
        </div>

        <div>
          <label className="text-gray-300 text-sm font-medium block mb-2">NDIS Number</label>
          <Input
            value={formData.ndis_number}
            onChange={(e) => setFormData({ ...formData, ndis_number: e.target.value })}
            placeholder="9-digit NDIS number"
            maxLength={9}
            className="bg-[#1a2128] border-[#2d3748] text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">Email</label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">Mobile Phone</label>
            <Input
              value={formData.mobile_phone}
              onChange={(e) => setFormData({ ...formData, mobile_phone: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>
        </div>

        <MobileDatePicker
          label="Date of Birth"
          value={formData.date_of_birth}
          onChange={(value) => setFormData({ ...formData, date_of_birth: value })}
        />

        <MobileSelect
          label="Property"
          value={formData.property_id || 'none'}
          onChange={(value) => setFormData({ ...formData, property_id: value === 'none' ? '' : value })}
          options={[
            { value: 'none', label: 'No property assigned' },
            ...properties.map(p => ({
              value: p.id,
              label: p.name || p.address || `Property ${p.id}`
            }))
          ]}
        />

        <div className="grid grid-cols-2 gap-4">
          <MobileSelect
            label="Status"
            value={formData.status}
            onChange={(value) => setFormData({ ...formData, status: value })}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'discharged', label: 'Discharged' },
              { value: 'on_hold', label: 'On Hold' }
            ]}
          />

          <MobileSelect
            label="Care Level"
            value={formData.care_level}
            onChange={(value) => setFormData({ ...formData, care_level: value })}
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'intensive', label: 'Intensive' }
            ]}
          />
        </div>

        <MobileSelect
          label="Funding Type"
          value={formData.funding_type}
          onChange={(value) => setFormData({ ...formData, funding_type: value })}
          options={[
            { value: 'NDIA Managed', label: 'NDIA Managed' },
            { value: 'Plan Managed', label: 'Plan Managed' },
            { value: 'Self Managed', label: 'Self Managed' }
          ]}
        />

        <div className="flex justify-end gap-3 pt-4">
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
            {saveMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {participant ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </MobileDialog>
  );
}