import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Plus, Calendar, DollarSign, Eye, Edit, Trash2, Upload, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function ContractManagement({ staffId }) {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContract, setEditingContract] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [formData, setFormData] = useState({
    contract_type: 'contractor_service',
    title: '',
    start_date: '',
    end_date: '',
    hourly_rate: '',
    annual_salary: '',
    scope_of_work: '',
    status: 'draft'
  });

  const { data: contracts = [] } = useQuery({
    queryKey: ['contracts', staffId],
    queryFn: () => dataClient.entities.Contract.filter({ staff_id: staffId }),
    initialData: []
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingContract) {
        return dataClient.entities.Contract.update(editingContract.id, data);
      } else {
        return dataClient.entities.Contract.create({ ...data, staff_id: staffId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts', staffId] });
      toast.success(editingContract ? 'Contract updated' : 'Contract created');
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.Contract.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts', staffId] });
      toast.success('Contract deleted');
    }
  });

  const handleOpenDialog = (contract = null) => {
    if (contract) {
      setEditingContract(contract);
      setFormData({
        contract_type: contract.contract_type || 'contractor_service',
        title: contract.title || '',
        start_date: contract.start_date || '',
        end_date: contract.end_date || '',
        hourly_rate: contract.hourly_rate || '',
        annual_salary: contract.annual_salary || '',
        scope_of_work: contract.scope_of_work || '',
        status: contract.status || 'draft',
        terms_file_url: contract.terms_file_url || ''
      });
    } else {
      setEditingContract(null);
      setFormData({
        contract_type: 'contractor_service',
        title: '',
        start_date: '',
        end_date: '',
        hourly_rate: '',
        annual_salary: '',
        scope_of_work: '',
        status: 'draft'
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingContract(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const response = await dataClient.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, terms_file_url: response.file_url });
      toast.success('File uploaded');
    } catch (error) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate({
      ...formData,
      hourly_rate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : null,
      annual_salary: formData.annual_salary ? parseFloat(formData.annual_salary) : null
    });
  };

  const handleDelete = (contract) => {
    if (window.confirm('Are you sure you want to delete this contract?')) {
      deleteMutation.mutate(contract.id);
    }
  };

  const statusColors = {
    draft: 'bg-gray-500/20 text-gray-400',
    pending_signature: 'bg-blue-500/20 text-blue-400',
    active: 'bg-green-500/20 text-green-400',
    expired: 'bg-red-500/20 text-red-400',
    terminated: 'bg-red-500/20 text-red-400',
    renewed: 'bg-purple-500/20 text-purple-400'
  };

  return (
    <Card className="bg-[#1a2128] border-[#2d3748]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-base flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" />
            Contracts ({contracts.length})
          </CardTitle>
          <Button
            onClick={() => handleOpenDialog()}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Contract
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {contracts.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No contracts recorded</p>
        ) : (
          <div className="space-y-3">
            {contracts.map(contract => (
              <div
                key={contract.id}
                className="p-4 bg-[#151b23] rounded-lg border border-[#2d3748]"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-white">{contract.title || 'Untitled Contract'}</h4>
                    <p className="text-xs text-gray-500 mt-1 capitalize">
                      {contract.contract_type.replace('_', ' ')}
                    </p>
                  </div>
                  <Badge className={statusColors[contract.status]}>
                    {contract.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-400 mt-3">
                  {contract.start_date && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>Start: {format(new Date(contract.start_date), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                  {contract.end_date && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>End: {format(new Date(contract.end_date), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                  {contract.hourly_rate && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      <span>${contract.hourly_rate}/hr</span>
                    </div>
                  )}
                  {contract.annual_salary && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      <span>${contract.annual_salary.toLocaleString()}/yr</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDialog(contract)}
                    className="border-[#2d3748] text-gray-300"
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(contract)}
                    className="border-red-500/30 text-red-500"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Contract Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingContract ? 'Edit Contract' : 'New Contract'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Contract Type</Label>
                <Select
                  value={formData.contract_type}
                  onValueChange={(value) => setFormData({ ...formData, contract_type: value })}
                >
                  <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                    <SelectItem value="employment">Employment</SelectItem>
                    <SelectItem value="contractor_service">Contractor Service</SelectItem>
                    <SelectItem value="consulting">Consulting</SelectItem>
                    <SelectItem value="temporary">Temporary</SelectItem>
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
                  <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="pending_signature">Pending Signature</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="terminated">Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-gray-300">Title</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Service Agreement 2024"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Start Date</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-gray-300">End Date</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Hourly Rate (AUD)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.hourly_rate}
                  onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                  placeholder="0.00"
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-gray-300">Annual Salary (AUD)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.annual_salary}
                  onChange={(e) => setFormData({ ...formData, annual_salary: e.target.value })}
                  placeholder="0.00"
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-gray-300">Scope of Work</Label>
              <Textarea
                value={formData.scope_of_work}
                onChange={(e) => setFormData({ ...formData, scope_of_work: e.target.value })}
                placeholder="Describe the scope of work..."
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1 min-h-24"
              />
            </div>

            <div>
              <Label className="text-gray-300">Contract Document</Label>
              <div className="mt-1">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  id="contract-upload"
                  disabled={uploadingFile}
                />
                <label htmlFor="contract-upload">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadingFile}
                    className="border-[#2d3748] text-gray-300 cursor-pointer"
                    asChild
                  >
                    <span>
                      {uploadingFile ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</>
                      ) : (
                        <><Upload className="w-4 h-4 mr-2" /> Upload Document</>
                      )}
                    </span>
                  </Button>
                </label>
                {formData.terms_file_url && (
                  <p className="text-xs text-emerald-500 mt-2">✓ Document uploaded</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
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
                {editingContract ? 'Update' : 'Create'} Contract
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}