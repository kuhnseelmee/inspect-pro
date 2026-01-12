import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  User,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Star,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';

export default function QuoteCard({ quote, contractor, onAccept, canAccept, isAccepting }) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig = {
    requested: { color: 'bg-blue-500/20 text-blue-400', label: 'Requested' },
    pending: { color: 'bg-amber-500/20 text-amber-400', label: 'Pending' },
    submitted: { color: 'bg-purple-500/20 text-purple-400', label: 'Submitted' },
    accepted: { color: 'bg-green-500/20 text-green-400', label: 'Accepted' },
    rejected: { color: 'bg-red-500/20 text-red-400', label: 'Rejected' },
    expired: { color: 'bg-gray-500/20 text-gray-400', label: 'Expired' }
  };

  const status = statusConfig[quote.status] || statusConfig.pending;

  return (
    <Card className={`bg-[#1a2128] border-[#2d3748] ${quote.status === 'accepted' ? 'border-green-500/30' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-gray-500" />
              <span className="font-medium text-white">
                {contractor?.staff_name || 'Unknown Contractor'}
              </span>
              {contractor?.contractor_rating?.overall_rating && (
                <Badge className="bg-amber-500/20 text-amber-400">
                  <Star className="w-3 h-3 mr-1 fill-current" />
                  {contractor.contractor_rating.overall_rating.toFixed(1)}
                </Badge>
              )}
              <Badge className={status.color}>{status.label}</Badge>
            </div>

            {quote.amount ? (
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-emerald-400">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-xl font-bold">${quote.amount.toLocaleString()}</span>
                </div>
                {quote.estimated_duration && (
                  <div className="flex items-center gap-1 text-gray-400">
                    <Clock className="w-4 h-4" />
                    {quote.estimated_duration}
                  </div>
                )}
                {quote.valid_until && (
                  <div className="flex items-center gap-1 text-gray-400">
                    <Calendar className="w-4 h-4" />
                    Valid until {format(new Date(quote.valid_until), 'MMM d')}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500 italic">Awaiting quote submission</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {canAccept && quote.status === 'submitted' && quote.amount && (
              <Button
                onClick={onAccept}
                disabled={isAccepting}
                size="sm"
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                <CheckCircle2 className="w-4 h-4 mr-1" />
                Accept
              </Button>
            )}
            {(quote.breakdown?.length > 0 || quote.notes || quote.inclusions?.length > 0) && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setExpanded(!expanded)}
                className="text-gray-400"
              >
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            )}
          </div>
        </div>

        {/* Expanded Details */}
        {expanded && (
          <div className="mt-4 pt-4 border-t border-[#2d3748] space-y-4">
            {/* Line Item Breakdown */}
            {quote.breakdown?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-white mb-2">Cost Breakdown</h4>
                <div className="space-y-1">
                  {quote.breakdown.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-gray-400">{item.description}</span>
                      <span className="text-gray-300">
                        {item.quantity && `${item.quantity} × `}${item.total ? `$${item.total.toLocaleString()}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inclusions */}
            {quote.inclusions?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-white mb-2">Included</h4>
                <div className="flex flex-wrap gap-1">
                  {quote.inclusions.map((item, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs border-green-500/30 text-green-400">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Exclusions */}
            {quote.exclusions?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-white mb-2">Not Included</h4>
                <div className="flex flex-wrap gap-1">
                  {quote.exclusions.map((item, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs border-red-500/30 text-red-400">
                      <XCircle className="w-3 h-3 mr-1" />
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {quote.notes && (
              <div>
                <h4 className="text-sm font-medium text-white mb-2">Notes</h4>
                <p className="text-sm text-gray-400">{quote.notes}</p>
              </div>
            )}

            {/* Proposed Start Date */}
            {quote.proposed_start_date && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Calendar className="w-4 h-4" />
                Proposed start: {format(new Date(quote.proposed_start_date), 'MMMM d, yyyy')}
              </div>
            )}
          </div>
        )}

        {/* Rejection Reason */}
        {quote.status === 'rejected' && quote.rejection_reason && (
          <div className="mt-3 pt-3 border-t border-[#2d3748]">
            <p className="text-sm text-red-400">
              <span className="font-medium">Rejection reason:</span> {quote.rejection_reason}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}