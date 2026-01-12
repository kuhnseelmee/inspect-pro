import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, AlertCircle, Plus, Upload, Calendar, Loader2, Edit, Trash2 } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { toast } from 'sonner';

export default function CertificationTracker({ staff }) {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCert, setEditingCert] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [formData, setFormData] = useState({
    certification_name: '',
    issuing_body: '',
    issue_date: '',
    expiry_date: '',
    certificate_url: ''
  });

  const certifications = staff?.certifications || [];

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const updatedCerts = [...certifications];
      if (editingCert !== null) {
        updatedCerts[editingCert] = data;
      } else {
        updatedCerts.push(data);
      }
      
      return dataClient.functions.invoke('updateStaff', {
        staff_id: staff.id,
        data: { certifications: updatedCerts },
        audit_note: 'Certification updated'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success('Certification saved');
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (index) => {
      const updatedCerts = certifications.filter((_, i) => i !== index);
      return dataClient.functions.invoke('updateStaff', {
        staff_id: staff.id,
        data: { certifications: updatedCerts },
        audit_note: 'Certification deleted'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success('Certification deleted');
    }
  });

  const handleOpenDialog = (cert = null, index = null) => {
    if (cert) {
      setEditingCert(index);
      setFormData({
        certification_name: cert.certification_name || '',
        issuing_body: cert.issuing_body || '',
        issue_date: cert.issue_date || '',
        expiry_date: cert.expiry_date || '',
        certificate_url: cert.certificate_url || ''
      });
    } else {
      setEditingCert(null);
      setFormData({
        certification_name: '',
        issuing_body: '',
        issue_date: '',
        expiry_date: '',
        certificate_url: ''
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingCert(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const response = await dataClient.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, certificate_url: response.file_url });
      toast.success('Certificate uploaded');
    } catch (error) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate) return null;
    const daysUntilExpiry = differenceInDays(new Date(expiryDate), new Date());
    
    if (daysUntilExpiry < 0) {
      return { color: 'bg-red-500/20 text-red-500', label: 'Expired', urgent: true };
    } else if (daysUntilExpiry <= 30) {
      return { color: 'bg-orange-500/20 text-orange-500', label: 'Expiring Soon', urgent: true };
    } else if (daysUntilExpiry <= 90) {
      return { color: 'bg-amber-500/20 text-amber-500', label: `${daysUntilExpiry} days`, urgent: false };
    }
    return { color: 'bg-green-500/20 text-green-500', label: 'Valid', urgent: false };
  };

  return (
    <Card className="bg-[#1a2128] border-[#2d3748]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-base flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-500" />
            Certifications ({certifications.length})
          </CardTitle>
          <Button
            onClick={() => handleOpenDialog()}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Certification
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {certifications.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No certifications recorded</p>
        ) : (
          <div className="space-y-3">
            {certifications.map((cert, index) => {
              const expiryStatus = getExpiryStatus(cert.expiry_date);
              return (
                <div
                  key={index}
                  className="p-4 bg-[#151b23] rounded-lg border border-[#2d3748]"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-white">{cert.certification_name}</h4>
                      <p className="text-xs text-gray-500 mt-1">{cert.issuing_body}</p>
                    </div>
                    {expiryStatus && (
                      <Badge className={expiryStatus.color}>
                        {expiryStatus.urgent && <AlertCircle className="w-3 h-3 mr-1" />}
                        {expiryStatus.label}
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-400 mt-3">
                    {cert.issue_date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Issued: {format(new Date(cert.issue_date), 'MMM yyyy')}</span>
                      </div>
                    )}
                    {cert.expiry_date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Expires: {format(new Date(cert.expiry_date), 'MMM yyyy')}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-3">
                    {cert.certificate_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(cert.certificate_url, '_blank')}
                        className="border-[#2d3748] text-gray-300"
                      >
                        View Document
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDialog(cert, index)}
                      className="border-[#2d3748] text-gray-300"
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (window.confirm('Delete this certification?')) {
                          deleteMutation.mutate(index);
                        }
                      }}
                      className="border-red-500/30 text-red-500"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      {/* Certification Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-2xl bg-[#151b23] border-[#2d3748]">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingCert !== null ? 'Edit Certification' : 'Add Certification'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-gray-300">Certification Name</Label>
              <Input
                value={formData.certification_name}
                onChange={(e) => setFormData({ ...formData, certification_name: e.target.value })}
                required
                placeholder="e.g., NDIS Worker Screening"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">Issuing Body</Label>
              <Input
                value={formData.issuing_body}
                onChange={(e) => setFormData({ ...formData, issuing_body: e.target.value })}
                placeholder="e.g., NDIS Commission"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Issue Date</Label>
                <Input
                  type="date"
                  value={formData.issue_date}
                  onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-gray-300">Expiry Date</Label>
                <Input
                  type="date"
                  value={formData.expiry_date}
                  onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-gray-300">Certificate Document</Label>
              <div className="mt-1">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  id="cert-upload"
                  disabled={uploadingFile}
                />
                <label htmlFor="cert-upload">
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
                        <><Upload className="w-4 h-4 mr-2" /> Upload Certificate</>
                      )}
                    </span>
                  </Button>
                </label>
                {formData.certificate_url && (
                  <p className="text-xs text-emerald-500 mt-2">✓ Certificate uploaded</p>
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
                {editingCert !== null ? 'Update' : 'Add'} Certification
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}