import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Phone,
  Mail,
  Globe,
  Shield,
  Star,
  Wrench,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

export default function ContractorDetailsDialog({ isOpen, onClose, contractor, metrics }) {
  if (!contractor) return null;

  const getExpiringInsurance = () => {
    if (!contractor.insurance_policies) return [];
    return contractor.insurance_policies
      .filter(policy => {
        if (!policy.expiry_date) return false;
        const daysUntil = differenceInDays(new Date(policy.expiry_date), new Date());
        return daysUntil >= 0 && daysUntil <= 90;
      })
      .sort((a, b) => new Date(a.expiry_date) - new Date(b.expiry_date));
  };

  const expiringInsurance = getExpiringInsurance();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl flex items-center gap-3">
            {contractor.staff_name}
            <Badge className={
              contractor.status === 'active'
                ? 'bg-green-500/20 text-green-500'
                : 'bg-gray-500/20 text-gray-500'
            }>
              {contractor.status}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Contact Information */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {contractor.email && (
                <div className="flex items-center gap-3 text-gray-300">
                  <Mail className="w-4 h-4 text-emerald-500" />
                  <a href={`mailto:${contractor.email}`} className="hover:text-emerald-500">
                    {contractor.email}
                  </a>
                </div>
              )}
              {contractor.mobile_phone && (
                <div className="flex items-center gap-3 text-gray-300">
                  <Phone className="w-4 h-4 text-blue-500" />
                  <a href={`tel:${contractor.mobile_phone}`} className="hover:text-blue-500">
                    {contractor.mobile_phone}
                  </a>
                </div>
              )}
              {contractor.phone && contractor.phone !== contractor.mobile_phone && (
                <div className="flex items-center gap-3 text-gray-300">
                  <Phone className="w-4 h-4 text-blue-500" />
                  <a href={`tel:${contractor.phone}`} className="hover:text-blue-500">
                    {contractor.phone}
                  </a>
                </div>
              )}
              {contractor.business_details?.website && (
                <div className="flex items-center gap-3 text-gray-300">
                  <Globe className="w-4 h-4 text-purple-500" />
                  <a href={contractor.business_details.website} target="_blank" rel="noopener noreferrer" className="hover:text-purple-500">
                    {contractor.business_details.website}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Business Details */}
          {contractor.business_details && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white text-base">Business Details</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                {contractor.business_details.trading_name && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Trading Name</p>
                    <p className="text-sm text-white">{contractor.business_details.trading_name}</p>
                  </div>
                )}
                {contractor.business_details.abn && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">ABN</p>
                    <p className="text-sm text-white">{contractor.business_details.abn}</p>
                  </div>
                )}
                {contractor.years_experience && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Experience</p>
                    <p className="text-sm text-white">{contractor.years_experience} years</p>
                  </div>
                )}
                {contractor.business_details.gst_registered && (
                  <div>
                    <Badge className="bg-emerald-500/20 text-emerald-500">GST Registered</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Specializations */}
          {contractor.contractor_specializations?.length > 0 && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white text-base">Service Specializations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {contractor.contractor_specializations.map((spec, idx) => (
                    <Badge key={idx} className="bg-blue-500/20 text-blue-400">
                      {spec.replace('_', ' ').toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Performance Metrics */}
          {metrics && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white text-base">Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-[#151b23] rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Wrench className="w-4 h-4 text-blue-500" />
                      <span className="text-xs text-gray-500">Active Jobs</span>
                    </div>
                    <p className="text-2xl font-semibold text-white">{metrics.activeWorkOrders}</p>
                  </div>

                  <div className="p-3 bg-[#151b23] rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-gray-500">Completed</span>
                    </div>
                    <p className="text-2xl font-semibold text-white">{metrics.completedWorkOrders}</p>
                  </div>

                  <div className="p-3 bg-[#151b23] rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <span className="text-xs text-gray-500">Avg Response</span>
                    </div>
                    <p className="text-2xl font-semibold text-white">
                      {metrics.avgResponseTime !== null ? `${metrics.avgResponseTime}d` : 'N/A'}
                    </p>
                  </div>

                  <div className="p-3 bg-[#151b23] rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-amber-500" />
                      <span className="text-xs text-gray-500">Rating</span>
                    </div>
                    <p className="text-2xl font-semibold text-white">
                      {metrics.avgRating || 'N/A'}
                      {metrics.avgRating && (
                        <span className="text-xs text-gray-500 ml-1">({metrics.totalReviews})</span>
                      )}
                    </p>
                  </div>
                </div>

                {(metrics.acceptanceRate !== null || contractor.contractor_rating) && (
                  <div className="mt-4 pt-4 border-t border-[#2d3748] space-y-2">
                    {metrics.acceptanceRate !== null && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-emerald-500" />
                          Quote Acceptance Rate
                        </span>
                        <span className="text-sm font-semibold text-white">{metrics.acceptanceRate}%</span>
                      </div>
                    )}
                    {contractor.contractor_rating?.overall_rating && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Overall Rating</span>
                        <span className="text-sm font-semibold text-white">
                          {contractor.contractor_rating.overall_rating.toFixed(1)} / 5.0
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Insurance Policies */}
          {contractor.insurance_policies?.length > 0 && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <Shield className="w-5 h-5 text-emerald-500" />
                  Insurance Policies
                  {expiringInsurance.length > 0 && (
                    <Badge className="bg-orange-500/20 text-orange-500 ml-2">
                      {expiringInsurance.length} Expiring Soon
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {contractor.insurance_policies.map((policy, idx) => {
                  const daysUntil = policy.expiry_date
                    ? differenceInDays(new Date(policy.expiry_date), new Date())
                    : null;
                  const isExpiring = daysUntil !== null && daysUntil >= 0 && daysUntil <= 90;

                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg border ${
                        isExpiring
                          ? 'bg-orange-500/5 border-orange-500/30'
                          : 'bg-[#151b23] border-[#2d3748]'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                              {policy.policy_type.replace('_', ' ').toUpperCase()}
                            </Badge>
                            {policy.verified && (
                              <Badge className="bg-green-500/20 text-green-500 text-xs">Verified</Badge>
                            )}
                          </div>
                          <p className="text-sm font-medium text-white">{policy.provider}</p>
                          <p className="text-xs text-gray-400">Policy: {policy.policy_number}</p>
                          {policy.coverage_amount && (
                            <p className="text-xs text-gray-400">Coverage: ${policy.coverage_amount.toLocaleString()} AUD</p>
                          )}
                          {policy.expiry_date && (
                            <div className="flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3 text-gray-500" />
                              <p className={`text-xs ${isExpiring ? 'text-orange-500' : 'text-gray-400'}`}>
                                Expires: {format(new Date(policy.expiry_date), 'MMM d, yyyy')}
                                {isExpiring && ` (${daysUntil} days)`}
                              </p>
                            </div>
                          )}
                        </div>
                        {isExpiring && <AlertCircle className="w-5 h-5 text-orange-500" />}
                      </div>
                      {policy.certificate_url && (
                        <a
                          href={policy.certificate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-emerald-500 hover:underline inline-block mt-2"
                        >
                          View Certificate
                        </a>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Availability */}
          {contractor.business_hours && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white text-base">Availability</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {contractor.business_hours.after_hours_available && (
                    <Badge className="bg-blue-500/20 text-blue-400">After Hours Available</Badge>
                  )}
                  {contractor.business_hours.emergency_callout && (
                    <Badge className="bg-red-500/20 text-red-400">Emergency Callout</Badge>
                  )}
                  {!contractor.business_hours.after_hours_available && !contractor.business_hours.emergency_callout && (
                    <p className="text-sm text-gray-500">Standard business hours only</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={onClose} className="bg-emerald-500 hover:bg-emerald-600">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}