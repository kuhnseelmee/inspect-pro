import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  FileText, 
  AlertCircle, 
  CheckCircle2,
  User,
  Phone,
  Mail,
  Edit3
} from 'lucide-react';
import { format } from 'date-fns';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function EntryNoticeDetailsDialog({ isOpen, onClose, notice, property }) {
  if (!notice) return null;

  const formTypeLabel = notice.form_type === 'FORM_9_RESIDENTIAL' ? 'Form 9 (Residential)' : 'Form R9 (Rooming)';

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Entry Notice Details">
      <div className="space-y-6">
        {/* Compliance Status */}
        <div className={`rounded-lg p-4 ${
          notice.notice_compliant 
            ? 'bg-emerald-500/10 border border-emerald-500/30' 
            : notice.notice_compliant === false
            ? 'bg-red-500/10 border border-red-500/30'
            : 'bg-amber-500/10 border border-amber-500/30'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            {notice.notice_compliant ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            ) : notice.notice_compliant === false ? (
              <AlertCircle className="w-5 h-5 text-red-500" />
            ) : (
              <Clock className="w-5 h-5 text-amber-500" />
            )}
            <span className="font-semibold text-white">
              {notice.notice_compliant ? 'Compliant' : notice.notice_compliant === false ? 'Non-Compliant' : 'Pending Review'}
            </span>
          </div>
          {notice.validation_errors?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-red-400 mb-1">Errors:</p>
              <ul className="text-xs text-gray-300 space-y-1">
                {notice.validation_errors.map((error, idx) => (
                  <li key={idx}>• {error}</li>
                ))}
              </ul>
            </div>
          )}
          {notice.validation_warnings?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-amber-400 mb-1">Warnings:</p>
              <ul className="text-xs text-gray-300 space-y-1">
                {notice.validation_warnings.map((warning, idx) => (
                  <li key={idx}>• {warning}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Basic Information */}
        <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748] space-y-3">
          <h3 className="text-sm font-semibold text-white mb-3">Basic Information</h3>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-500 mb-1">Form Type</p>
              <Badge className="bg-teal-500/20 text-teal-500">{formTypeLabel}</Badge>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Status</p>
              <Badge className="bg-blue-500/20 text-blue-500">
                {notice.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>

          {property && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Property</p>
                <p className="text-sm text-white">{property.name || property.full_address}</p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2">
            <Calendar className="w-4 h-4 text-gray-500 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Entry Date & Time</p>
              <p className="text-sm text-white">
                {format(new Date(notice.entry_datetime_utc), 'PPP • h:mm a')}
              </p>
            </div>
          </div>

          {notice.entry_time_window && (
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-gray-500 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Time Window</p>
                <p className="text-sm text-white">
                  {notice.entry_time_window.type === 'EXACT_TIME' && `Exact: ${notice.entry_time_window.from_time}`}
                  {notice.entry_time_window.type === 'TWO_HOUR_WINDOW' && `2-hour window: ${notice.entry_time_window.from_time} - ${notice.entry_time_window.to_time}`}
                  {notice.entry_time_window.type === 'TIME_RANGE' && `Range: ${notice.entry_time_window.from_time} - ${notice.entry_time_window.to_time}`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Notice Details */}
        <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748] space-y-3">
          <h3 className="text-sm font-semibold text-white mb-3">Notice Details</h3>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-500 mb-1">Required Notice</p>
              <p className="text-white">{notice.required_notice_hours} hours</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Actual Notice</p>
              <p className="text-white">{notice.actual_notice_hours?.toFixed(1)} hours</p>
            </div>
          </div>

          {notice.issued_date && (
            <div>
              <p className="text-gray-500 text-xs mb-1">Issued Date</p>
              <p className="text-white text-sm">{format(new Date(notice.issued_date), 'PPP')}</p>
            </div>
          )}

          {notice.method_of_issue && (
            <div>
              <p className="text-gray-500 text-xs mb-1">Method of Issue</p>
              <p className="text-white text-sm capitalize">{notice.method_of_issue.replace('_', ' ')}</p>
            </div>
          )}
        </div>

        {/* Grounds/Reasons */}
        {notice.grounds_or_reasons?.length > 0 && (
          <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748]">
            <h3 className="text-sm font-semibold text-white mb-3">Grounds/Reasons for Entry</h3>
            <div className="flex flex-wrap gap-2">
              {notice.grounds_or_reasons.map((ground, idx) => (
                <Badge key={idx} variant="outline" className="border-[#2d3748] text-gray-300">
                  {ground.replace(/_/g, ' ').toLowerCase()}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Issuer Information */}
        {notice.issuer_name && (
          <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748] space-y-2">
            <h3 className="text-sm font-semibold text-white mb-3">Issuer Information</h3>
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-white">{notice.issuer_name}</span>
            </div>
            {notice.issuer_phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-gray-500" />
                <span className="text-white">{notice.issuer_phone}</span>
              </div>
            )}
            {notice.issued_by_role && (
              <div className="text-sm">
                <span className="text-gray-500">Role: </span>
                <span className="text-white capitalize">{notice.issued_by_role.replace('_', ' ')}</span>
              </div>
            )}
          </div>
        )}

        {/* Entrants */}
        {notice.entrants?.length > 0 && (
          <div className="bg-[#1a2128] rounded-lg p-4 border border-[#2d3748]">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Users className="w-4 h-4" />
              People Entering ({notice.entrants.length})
            </h3>
            <div className="space-y-2">
              {notice.entrants.map((entrant, idx) => (
                <div key={idx} className="text-sm">
                  <p className="text-white">{entrant.name || entrant.full_name_or_trading_name}</p>
                  {entrant.phone && <p className="text-gray-400 text-xs">{entrant.phone}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Manual Override */}
        {notice.manual_override?.override_applied && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Edit3 className="w-4 h-4 text-amber-400" />
              <p className="text-sm font-medium text-amber-400">Manual Override Applied</p>
            </div>
            <div className="text-xs text-gray-300 space-y-1">
              <p><span className="text-gray-500">Reason:</span> {notice.manual_override.override_reason}</p>
              <p><span className="text-gray-500">Date:</span> {format(new Date(notice.manual_override.override_date), 'PPP')}</p>
            </div>
          </div>
        )}
      </div>
    </MobileDialog>
  );
}