import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function WelcomePackWidget() {
  const { data: extracts = [], isLoading } = useQuery({
    queryKey: ['welcome-pack-extracts-widget'],
    queryFn: () => dataClient.entities.WelcomePackExtract.list('-created_date', 20),
    initialData: [],
    refetchInterval: 30000 // Refresh every 30s
  });

  const stats = {
    new: extracts.filter(e => e.status === 'pending_extraction').length,
    pending_review: extracts.filter(e => e.status === 'pending_review').length,
    processing: extracts.filter(e => e.status === 'processing').length,
    approved: extracts.filter(e => e.status === 'approved').length,
    rejected: extracts.filter(e => e.status === 'rejected').length
  };

  const statusConfig = {
    pending_extraction: { 
      icon: FileText, 
      color: 'bg-gray-500/20 text-gray-400', 
      label: 'New' 
    },
    pending_review: { 
      icon: Clock, 
      color: 'bg-amber-500/20 text-amber-400', 
      label: 'Pending Review' 
    },
    processing: { 
      icon: Loader2, 
      color: 'bg-blue-500/20 text-blue-400', 
      label: 'Processing',
      spin: true
    },
    approved: { 
      icon: CheckCircle2, 
      color: 'bg-emerald-500/20 text-emerald-400', 
      label: 'Processed' 
    },
    rejected: { 
      icon: AlertCircle, 
      color: 'bg-red-500/20 text-red-400', 
      label: 'Failed' 
    }
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            Welcome Pack Processing
          </CardTitle>
          <Link to={createPageUrl('WelcomePackReview')}>
            <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="text-center py-4">
            <Loader2 className="w-6 h-6 text-purple-500 mx-auto animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-400">{stats.new}</p>
                <p className="text-xs text-gray-500">New</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-400">{stats.pending_review}</p>
                <p className="text-xs text-gray-500">Pending</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-400">{stats.processing}</p>
                <p className="text-xs text-gray-500">Processing</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-emerald-400">{stats.approved}</p>
                <p className="text-xs text-gray-500">Processed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-400">{stats.rejected}</p>
                <p className="text-xs text-gray-500">Failed</p>
              </div>
            </div>

            {/* Recent Extracts */}
            {extracts.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs text-gray-500 font-semibold">Recent Activity</p>
                {extracts.slice(0, 5).map(extract => {
                  const config = statusConfig[extract.status] || statusConfig.pending_extraction;
                  const Icon = config.icon;
                  const participantName = extract.participant_data 
                    ? `${extract.participant_data.first_name} ${extract.participant_data.last_name}`
                    : 'Unknown';

                  return (
                    <div 
                      key={extract.id}
                      className="flex items-center justify-between p-3 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-purple-500/30 transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Icon className={`w-4 h-4 ${config.color.split(' ')[1]} ${config.spin ? 'animate-spin' : ''} shrink-0`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-white truncate">{participantName}</p>
                          <p className="text-xs text-gray-500">
                            {Math.round((extract.extraction_confidence || 0) * 100)}% confidence
                          </p>
                        </div>
                      </div>
                      <Badge className={config.color}>
                        {config.label}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6">
                <FileText className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No welcome packs processed yet</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}