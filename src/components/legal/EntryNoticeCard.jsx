import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, MapPin, Users, FileText, AlertCircle, CheckCircle2, Eye, Edit3 } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { getAuthUserRole } from '@/utils/authUser';
import EntryNoticeCompleteDialog from './EntryNoticeCompleteDialog';
import EntryNoticeReviewDialog from './EntryNoticeReviewDialog';

export default function EntryNoticeCard({ notice, property, compact = false, user }) {
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const userRole = getAuthUserRole(user);
  const getStatusColor = (status) => {
    const colors = {
      'pending_extraction': 'bg-gray-500/20 text-gray-400',
      'pending_review': 'bg-amber-500/20 text-amber-400',
      'validated': 'bg-emerald-500/20 text-emerald-400',
      'active': 'bg-blue-500/20 text-blue-400',
      'completed': 'bg-gray-500/20 text-gray-400',
      'expired': 'bg-red-500/20 text-red-400',
      'cancelled': 'bg-gray-500/20 text-gray-400'
    };
    return colors[status] || 'bg-gray-500/20 text-gray-400';
  };

  const getComplianceColor = (compliant) => {
    if (compliant === true) return 'text-emerald-500';
    if (compliant === false) return 'text-red-500';
    return 'text-gray-500';
  };

  const formTypeLabel = notice.form_type === 'FORM_9_RESIDENTIAL' ? 'Form 9' : 'Form R9';

  return (
    <Card className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base text-white flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-emerald-500" />
              Entry Notice - {formTypeLabel}
            </CardTitle>
            {property && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <MapPin className="w-3 h-3" />
                <span className="truncate">{property.name || property.full_address}</span>
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={getStatusColor(notice.status)}>
              {notice.status.replace('_', ' ')}
            </Badge>
            {notice.notice_compliant !== null && (
              <div className="flex items-center gap-1">
                {notice.notice_compliant ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-xs font-medium ${getComplianceColor(notice.notice_compliant)}`}>
                  {notice.notice_compliant ? 'Compliant' : 'Non-compliant'}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {notice.entry_datetime_utc && (
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span>Entry: {format(new Date(notice.entry_datetime_utc), 'PPP')}</span>
          </div>
        )}

        {notice.entry_time_window && (
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <Clock className="w-4 h-4 text-gray-500" />
            <span>
              {notice.entry_time_window.type === 'EXACT_TIME' && `Time: ${notice.entry_time_window.from_time}`}
              {notice.entry_time_window.type === 'TWO_HOUR_WINDOW' && `Window: ${notice.entry_time_window.from_time} - ${notice.entry_time_window.to_time}`}
              {notice.entry_time_window.type === 'TIME_RANGE' && `Range: ${notice.entry_time_window.from_time} - ${notice.entry_time_window.to_time}`}
            </span>
          </div>
        )}

        {notice.grounds_or_reasons?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {notice.grounds_or_reasons.slice(0, compact ? 2 : 5).map((ground, idx) => (
              <Badge key={idx} variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                {ground.replace(/_/g, ' ').toLowerCase()}
              </Badge>
            ))}
            {notice.grounds_or_reasons.length > (compact ? 2 : 5) && (
              <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                +{notice.grounds_or_reasons.length - (compact ? 2 : 5)} more
              </Badge>
            )}
          </div>
        )}

        {notice.entrants?.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Users className="w-4 h-4" />
            <span>{notice.entrants.length} person(s) entering</span>
          </div>
        )}

        {notice.validation_warnings?.length > 0 && !compact && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
            <p className="text-xs font-medium text-amber-400 mb-1">Warnings:</p>
            <ul className="text-xs text-gray-300 space-y-1">
              {notice.validation_warnings.slice(0, 2).map((warning, idx) => (
                <li key={idx}>• {warning}</li>
              ))}
            </ul>
          </div>
        )}

        {notice.requires_tenant_agreement && (
          <div className="flex items-center gap-2 text-sm text-amber-400">
            <AlertCircle className="w-4 h-4" />
            <span>Requires tenant agreement</span>
          </div>
        )}

        <div className="flex items-center gap-2 pt-2">
          {userRole === 'admin' && notice.status === 'pending_review' && (
            <Button
              onClick={() => setReviewDialogOpen(true)}
              size="sm"
              className="flex-1 bg-blue-500 hover:bg-blue-600"
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Review
            </Button>
          )}
          {userRole === 'admin' && ['validated', 'active'].includes(notice.status) && (
            <Button
              onClick={() => setCompleteDialogOpen(true)}
              size="sm"
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Complete
            </Button>
          )}
          <Link to={createPageUrl('PropertyDashboard') + `?id=${notice.property_id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full border-[#2d3748] text-gray-300 hover:text-white">
              <Eye className="w-4 h-4 mr-2" />
              View
            </Button>
          </Link>
        </div>

        <EntryNoticeCompleteDialog
          isOpen={completeDialogOpen}
          onClose={() => setCompleteDialogOpen(false)}
          notice={notice}
        />

        <EntryNoticeReviewDialog
          isOpen={reviewDialogOpen}
          onClose={() => setReviewDialogOpen(false)}
          notice={notice}
        />
      </CardContent>
    </Card>
  );
}
