import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function CreateStaffDialog({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    staff_name: '',
    email: '',
    phone: '',
    mobile_phone: '',
    position: '',
    emp_basis: 'casual',
    status: 'active'
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      return dataClient.entities.Staff.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success('Staff member created successfully');
      onClose();
      setFormData({
        staff_name: '',
        email: '',
        phone: '',
        mobile_phone: '',
        position: '',
        emp_basis: 'casual',
        status: 'active'
      });
    },
    onError: (error) => {
      toast.error('Failed to create: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-[#151b23] border-[#2d3748]">
        <DialogHeader>
          <DialogTitle className="text-white text-xl">Add New Staff Member</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">Staff Name *</Label>
              <Input
                value={formData.staff_name}
                onChange={(e) => setFormData({ ...formData, staff_name: e.target.value })}
                required
                placeholder="Full name"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">Email *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                placeholder="email@example.com"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Phone number"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">Mobile</Label>
              <Input
                value={formData.mobile_phone}
                onChange={(e) => setFormData({ ...formData, mobile_phone: e.target.value })}
                placeholder="Mobile number"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">Position</Label>
              <Input
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                placeholder="Job title"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">Employment Type</Label>
              <Select
                value={formData.emp_basis}
                onValueChange={(value) => setFormData({ ...formData, emp_basis: value })}
              >
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectItem value="full_time">Full Time</SelectItem>
                  <SelectItem value="part_time">Part Time</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="contractor">Contractor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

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
              disabled={createMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Staff Member
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}