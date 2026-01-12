import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  User, 
  CheckCircle2, 
  AlertCircle,
  XCircle,
  Clock,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';

export default function InspectionHistory({ 
  inspections = [], 
  currentInspectionId,
  onViewReport,
  onCompare
}) {
  const statusConfig = {
    scheduled: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    in_progress: { icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    completed: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    reviewed: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    approved: { icon: CheckCircle2, color: 'text-purple-500', bg: 'bg-purple-500/10' }
  };

  const getInspectionStats = (inspection) => {
    const stats = { ok: 0, minor: 0, major: 0 };
    inspection.areas_data?.forEach(area => {
      area.items?.forEach(item => {
        if (item.condition === 'ok') stats.ok++;
        else if (item.condition === 'minor_issue') stats.minor++;
        else if (item.condition === 'major_issue') stats.major++;
      });
    });
    return stats;
  };

  const sortedInspections = [...inspections]
    .filter(i => i.id !== currentInspectionId)
    .sort((a, b) => new Date(b.completed_date || b.scheduled_date) - new Date(a.completed_date || a.scheduled_date));

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-lg text-white">Inspection History</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {sortedInspections.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No previous inspections for this property</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedInspections.map((inspection, idx) => {
              const config = statusConfig[inspection.status] || statusConfig.completed;
              const StatusIcon = config.icon;
              const stats = getInspectionStats(inspection);

              return (
                <div
                  key={inspection.id}
                  className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-emerald-500/30 transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {/* Status Icon */}
                    <div className={`p-3 rounded-lg ${config.bg} shrink-0`}>
                      <StatusIcon className={`w-5 h-5 ${config.color}`} />
                    </div>

                    {/* Inspection Info */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">
                          {inspection.inspection_type}
                        </Badge>
                        <Badge className={`${config.bg} ${config.color} text-xs`}>
                          {inspection.status.replace('_', ' ')}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>
                            {inspection.completed_date 
                              ? format(new Date(inspection.completed_date), 'MMM d, yyyy')
                              : format(new Date(inspection.scheduled_date), 'MMM d, yyyy')}
                          </span>
                        </div>
                        {inspection.inspector_email && (
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            <span className="truncate max-w-[150px]">{inspection.inspector_email}</span>
                          </div>
                        )}
                      </div>

                      {/* Stats */}
                      {inspection.status === 'completed' && (stats.ok > 0 || stats.minor > 0 || stats.major > 0) && (
                        <div className="flex gap-3 text-xs">
                          <div className="flex items-center gap-1 text-green-500">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{stats.ok} OK</span>
                          </div>
                          {stats.minor > 0 && (
                            <div className="flex items-center gap-1 text-amber-500">
                              <AlertCircle className="w-3 h-3" />
                              <span>{stats.minor} Minor</span>
                            </div>
                          )}
                          {stats.major > 0 && (
                            <div className="flex items-center gap-1 text-red-500">
                              <XCircle className="w-3 h-3" />
                              <span>{stats.major} Major</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 shrink-0">
                      {inspection.status === 'completed' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onViewReport(inspection.id)}
                            className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onCompare(inspection)}
                            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                          >
                            Compare
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}