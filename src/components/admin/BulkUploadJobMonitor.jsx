import React from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Loader2,
  FileText,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';

export default function BulkUploadJobMonitor() {
  const [selectedJob, setSelectedJob] = React.useState(null);

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['bulk-upload-jobs'],
    queryFn: () => dataClient.entities.BulkUploadJob.list('-created_date', 50),
    refetchInterval: (query) => {
      // Refetch every 2 seconds if there are active jobs
      const data = query?.state?.data;
      const hasActiveJobs = Array.isArray(data) && data.some(job => 
        job.status === 'queued' || job.status === 'processing'
      );
      return hasActiveJobs ? 2000 : false;
    },
    initialData: []
  });

  const statusConfig = {
    queued: { color: 'bg-gray-500/20 text-gray-400', icon: Clock, label: 'Queued' },
    processing: { color: 'bg-blue-500/20 text-blue-400', icon: Loader2, label: 'Processing' },
    completed: { color: 'bg-emerald-500/20 text-emerald-400', icon: CheckCircle2, label: 'Completed' },
    failed: { color: 'bg-red-500/20 text-red-400', icon: AlertCircle, label: 'Failed' },
    partial_success: { color: 'bg-amber-500/20 text-amber-400', icon: AlertCircle, label: 'Partial Success' }
  };

  if (isLoading) {
    return (
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-8 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-500" />
            Bulk Upload Jobs
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {jobs.length === 0 ? (
            <div className="text-center py-8">
              <Upload className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No bulk upload jobs found</p>
            </div>
          ) : (
            jobs.map((job) => {
              const config = statusConfig[job.status] || statusConfig.queued;
              const StatusIcon = config.icon;
              const isActive = job.status === 'queued' || job.status === 'processing';

              return (
                <div
                  key={job.id}
                  className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4 hover:border-blue-500/30 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={config.color}>
                          <StatusIcon className={`w-3 h-3 mr-1 ${isActive ? 'animate-spin' : ''}`} />
                          {config.label}
                        </Badge>
                        <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                          {job.upload_type.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                        <div>
                          <span className="text-gray-500">Total:</span>
                          <span className="text-white ml-1">{job.total_files}</span>
                        </div>
                        <div>
                          <span className="text-emerald-500">Success:</span>
                          <span className="text-white ml-1">{job.successful_files}</span>
                        </div>
                        <div>
                          <span className="text-red-500">Failed:</span>
                          <span className="text-white ml-1">{job.failed_files}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">By:</span>
                          <span className="text-white ml-1">{job.uploaded_by}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedJob(selectedJob?.id === job.id ? null : job)}
                      className="text-blue-400 hover:text-blue-300"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>

                  {isActive && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Progress</span>
                        <span>{job.progress_percentage}%</span>
                      </div>
                      <Progress value={job.progress_percentage} className="h-2" />
                    </div>
                  )}

                  {job.completed_at && (
                    <p className="text-xs text-gray-500 mt-2">
                      Completed {format(new Date(job.completed_at), 'MMM d, yyyy h:mm a')}
                    </p>
                  )}

                  {selectedJob?.id === job.id && job.file_results?.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-[#2d3748] space-y-2 max-h-96 overflow-y-auto">
                      <p className="text-xs font-medium text-gray-400 mb-2">File Results:</p>
                      {job.file_results.map((result, idx) => (
                        <div key={idx} className="bg-[#0a0e14] rounded p-2 text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-white truncate flex-1">{result.filename}</span>
                            <Badge className={
                              result.status === 'success' ? 'bg-emerald-500/20 text-emerald-400' :
                              result.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                              'bg-blue-500/20 text-blue-400'
                            }>
                              {result.status}
                            </Badge>
                          </div>
                          {result.error_message && (
                            <p className="text-red-400 mt-1">{result.error_message}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}