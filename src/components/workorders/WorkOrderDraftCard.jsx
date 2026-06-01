import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  ClipboardList,
  Calendar,
  Clock,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const categories = {
  plumbing: { label: 'Plumbing', emoji: '🔧' },
  electrical: { label: 'Electrical', emoji: '⚡' },
  hvac: { label: 'HVAC', emoji: '❄️' },
  structural: { label: 'Structural', emoji: '🏗️' },
  painting: { label: 'Painting', emoji: '🎨' },
  flooring: { label: 'Flooring', emoji: '🪵' },
  roofing: { label: 'Roofing', emoji: '🏠' },
  landscaping: { label: 'Landscaping', emoji: '🌳' },
  cleaning: { label: 'Cleaning', emoji: '🧹' },
  appliances: { label: 'Appliances', emoji: '🔌' },
  security: { label: 'Security', emoji: '🔒' },
  accessibility: { label: 'Accessibility', emoji: '♿' },
  general_maintenance: { label: 'General Maintenance', emoji: '🛠️' },
  emergency: { label: 'Emergency', emoji: '🚨' }
};

const priorityConfig = {
  low: { label: 'Low', variant: 'secondary', color: 'text-gray-600' },
  medium: { label: 'Medium', variant: 'default', color: 'text-blue-600' },
  high: { label: 'High', variant: 'warning', color: 'text-orange-600' },
  critical: { label: 'Critical', variant: 'destructive', color: 'text-red-600' }
};

const statusConfig = {
  pending: { label: 'Pending', icon: Clock, variant: 'default' },
  approved: { label: 'Approved', icon: CheckCircle2, variant: 'success' },
  rejected: { label: 'Rejected', icon: XCircle, variant: 'destructive' },
  merged: { label: 'Created', icon: CheckCircle2, variant: 'secondary' }
};

const sourceTypeIcons = {
  inspection: ClipboardList,
  document: FileText,
  maintenance_schedule: Calendar
};

export default function WorkOrderDraftCard({ draft, onReview }) {
  const draftData = draft.draft_data || {};
  const aiAnalysis = draft.ai_analysis || {};
  const category = categories[draftData.category] || categories.general_maintenance;
  const priority = priorityConfig[draftData.priority] || priorityConfig.medium;
  const status = statusConfig[draft.status] || statusConfig.pending;
  const SourceIcon = sourceTypeIcons[draft.source_type] || FileText;
  const StatusIcon = status.icon;

  // AI confidence score
  const confidence = aiAnalysis.confidence || draft.extraction_metadata?.confidence || 0;
  const confidencePercent = Math.round(confidence * 100);
  const confidenceColor =
    confidence >= 0.8 ? 'text-green-600' :
    confidence >= 0.6 ? 'text-yellow-600' :
    'text-orange-600';

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base line-clamp-2">
              {category.emoji} {draftData.title || 'Untitled Work Order'}
            </CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              <SourceIcon className="h-3 w-3" />
              <span className="text-xs">
                {draft.source_type === 'inspection' && 'From Inspection'}
                {draft.source_type === 'document' && 'From Document'}
                {draft.source_type === 'maintenance_schedule' && 'From Schedule'}
              </span>
            </CardDescription>
          </div>
          <Badge variant={status.variant} className="shrink-0">
            <StatusIcon className="h-3 w-3 mr-1" />
            {status.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-3 space-y-3">
        {/* Description preview */}
        {draftData.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {draftData.description}
          </p>
        )}

        {/* Key details */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          {/* Category */}
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Category:</span>
            <span className="font-medium">{category.label}</span>
          </div>

          {/* Priority */}
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Priority:</span>
            <Badge variant={priority.variant} className="text-xs">
              {priority.label}
            </Badge>
          </div>

          {/* Estimated cost */}
          {draftData.estimated_cost && (
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-medium">
                ${parseFloat(draftData.estimated_cost).toLocaleString()}
              </span>
            </div>
          )}

          {/* Scheduled date */}
          {draftData.scheduled_date && (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs">
                {new Date(draftData.scheduled_date).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>

        {/* AI Analysis Badge */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-1.5">
            <Sparkles className={`h-3.5 w-3.5 ${confidenceColor}`} />
            <span className="text-xs text-muted-foreground">
              AI Confidence:
            </span>
            <span className={`text-xs font-medium ${confidenceColor}`}>
              {confidencePercent}%
            </span>
          </div>

          {/* Created time */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(draft.created_at), { addSuffix: true })}
          </div>
        </div>

        {/* Expiration warning */}
        {draft.expires_at && new Date(draft.expires_at) < new Date(Date.now() + 24 * 60 * 60 * 1000) && (
          <div className="flex items-center gap-1.5 text-xs text-orange-600 bg-orange-50 p-2 rounded">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>
              Expires {formatDistanceToNow(new Date(draft.expires_at), { addSuffix: true })}
            </span>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3">
        <Button
          onClick={onReview}
          className="w-full"
          variant={draft.status === 'pending' ? 'default' : 'outline'}
        >
          <Eye className="h-4 w-4 mr-2" />
          {draft.status === 'pending' ? 'Review Draft' : 'View Details'}
        </Button>
      </CardFooter>
    </Card>
  );
}
