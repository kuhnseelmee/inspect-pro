import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase,
  Calendar,
  Shield,
  Award,
  FileText,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import ContractManagement from './ContractManagement';
import PerformanceReviews from './PerformanceReviews';
import CertificationTracker from './CertificationTracker';

export default function StaffDetailsDialog({ isOpen, onClose, staff }) {
  if (!staff) return null;

  const statusColors = {
    active: 'bg-green-500/20 text-green-500',
    inactive: 'bg-gray-500/20 text-gray-500',
    terminated: 'bg-red-500/20 text-red-500',
    on_leave: 'bg-amber-500/20 text-amber-500'
  };

  const DetailRow = ({ icon: Icon, label, value }) => {
    if (!value) return null;
    return (
      <div className="flex items-start gap-3 py-2">
        <Icon className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 mb-1">{label}</p>
          <p className="text-sm text-white break-words">{value}</p>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-xl">
              {staff.staff_name}
            </DialogTitle>
            <div className="flex gap-2">
              {staff.is_inspector && (
                <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">
                  <Shield className="w-3 h-3 mr-1" />
                  Inspector
                </Badge>
              )}
              <Badge className={statusColors[staff.status]}>
                {staff.status?.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Basic Information */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-500" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <DetailRow icon={User} label="Full Name" value={staff.staff_name} />
              {staff.preferred_name && (
                <DetailRow icon={User} label="Preferred Name" value={staff.preferred_name} />
              )}
              <DetailRow icon={Mail} label="Email" value={staff.email} />
              <DetailRow icon={Phone} label="Phone" value={staff.phone} />
              <DetailRow icon={Phone} label="Mobile" value={staff.mobile_phone} />
              {staff.date_of_birth && (
                <DetailRow 
                  icon={Calendar} 
                  label="Date of Birth" 
                  value={format(new Date(staff.date_of_birth), 'MMM d, yyyy')} 
                />
              )}
              {staff.gender && (
                <DetailRow icon={User} label="Gender" value={staff.gender.replace('_', ' ')} />
              )}
            </CardContent>
          </Card>

          {/* Address */}
          {staff.address && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-500" />
                  Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DetailRow 
                  icon={MapPin} 
                  label="Address" 
                  value={[
                    staff.address.street,
                    staff.address.city,
                    staff.address.state,
                    staff.address.postcode
                  ].filter(Boolean).join(', ')} 
                />
              </CardContent>
            </Card>
          )}

          {/* Employment Details */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-500" />
                Employment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <DetailRow icon={Briefcase} label="Position" value={staff.position} />
              {staff.emp_basis && (
                <DetailRow 
                  icon={FileText} 
                  label="Employment Type" 
                  value={staff.emp_basis.replace('_', ' ')} 
                />
              )}
              <DetailRow icon={Award} label="Award" value={staff.award} />
              <DetailRow icon={FileText} label="Classification" value={staff.classification} />
              {staff.start_date && (
                <DetailRow 
                  icon={Calendar} 
                  label="Start Date" 
                  value={format(new Date(staff.start_date), 'MMM d, yyyy')} 
                />
              )}
              <DetailRow icon={Calendar} label="Tenure" value={staff.tenure} />
              {staff.availability_status && (
                <DetailRow 
                  icon={AlertCircle} 
                  label="Availability" 
                  value={staff.availability_status.replace('_', ' ')} 
                />
              )}
            </CardContent>
          </Card>

          {/* Skills */}
          {staff.skills && staff.skills.length > 0 && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-500" />
                  Skills & Qualifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {staff.skills.map((skill, idx) => (
                    <Badge 
                      key={idx} 
                      variant="outline" 
                      className="border-emerald-500/30 text-emerald-500"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Compliance & Legacy Certifications */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-500" />
                Compliance (Legacy Fields)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {staff.ndis_ws_exp && (
                <DetailRow 
                  icon={Calendar} 
                  label="NDIS Worker Screening Expiry" 
                  value={format(new Date(staff.ndis_ws_exp), 'MMM d, yyyy')} 
                />
              )}
              {staff.drv_lic_exp && (
                <DetailRow 
                  icon={Calendar} 
                  label="Driver's License Expiry" 
                  value={format(new Date(staff.drv_lic_exp), 'MMM d, yyyy')} 
                />
              )}
              {staff.pol_check && (
                <DetailRow 
                  icon={Calendar} 
                  label="Police Check Date" 
                  value={format(new Date(staff.pol_check), 'MMM d, yyyy')} 
                />
              )}
              <DetailRow icon={FileText} label="NDIS Modules" value={staff.ndis_mod} />
              <DetailRow icon={FileText} label="NGO Training" value={staff.ngo_train} />
            </CardContent>
          </Card>

          {/* Certifications Tracker */}
          <CertificationTracker staff={staff} />

          {/* Comments */}
          {staff.comments && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-500" />
                  Comments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-400 whitespace-pre-wrap">{staff.comments}</p>
              </CardContent>
            </Card>
          )}

          {/* Contracts */}
          <ContractManagement staffId={staff.id} />

          {/* Performance Reviews */}
          <PerformanceReviews staffId={staff.id} staffName={staff.staff_name} />
        </div>
      </DialogContent>
    </Dialog>
  );
}