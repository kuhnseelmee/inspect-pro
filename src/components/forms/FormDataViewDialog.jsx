import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, AlertTriangle } from 'lucide-react';

export default function FormDataViewDialog({ isOpen, onClose, submission }) {
  if (!submission) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{submission.template_name}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.open(submission.file_url, '_blank')}
              className="border-blue-500/30 text-blue-400"
            >
              <ExternalLink className="w-4 h-4 mr-1" />
              View PDF
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Validation Errors */}
          {submission.validation_errors && submission.validation_errors.length > 0 && (
            <Card className="bg-red-500/10 border-red-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span className="text-sm font-semibold text-red-400">Validation Errors</span>
                </div>
                <ul className="space-y-1">
                  {submission.validation_errors.map((error, idx) => (
                    <li key={idx} className="text-xs text-red-300">• {error}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Extracted Data */}
          {submission.extracted_data && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardContent className="p-4 space-y-3">
                <h3 className="text-sm font-semibold text-white mb-3">Extracted Data</h3>
                {Object.entries(submission.extracted_data).map(([key, value]) => {
                  const confidence = submission.field_confidence?.[key];
                  const confidencePercent = confidence ? Math.round(confidence * 100) : null;
                  const confidenceColor = confidencePercent >= 80 ? 'text-green-400' : 
                                         confidencePercent >= 60 ? 'text-amber-400' : 'text-red-400';

                  return (
                    <div key={key} className="flex items-start justify-between py-2 border-b border-[#2d3748] last:border-0">
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 mb-1">{key.replace(/_/g, ' ')}</p>
                        <p className="text-sm text-white">
                          {Array.isArray(value) ? value.join(', ') : 
                           value === null ? <span className="text-gray-600">Not found</span> : 
                           String(value)}
                        </p>
                      </div>
                      {confidencePercent !== null && (
                        <Badge className={`${confidenceColor} bg-transparent border-0 text-xs`}>
                          {confidencePercent}%
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-[#1a2128] p-3 rounded-lg">
              <p className="text-gray-400 mb-1">Status</p>
              <p className="text-white">{submission.submission_status.replace('_', ' ')}</p>
            </div>
            <div className="bg-[#1a2128] p-3 rounded-lg">
              <p className="text-gray-400 mb-1">Category</p>
              <p className="text-white">{submission.category?.replace('_', ' ')}</p>
            </div>
            {submission.processing_time_ms && (
              <div className="bg-[#1a2128] p-3 rounded-lg">
                <p className="text-gray-400 mb-1">Processing Time</p>
                <p className="text-white">{submission.processing_time_ms}ms</p>
              </div>
            )}
            {submission.ai_model_used && (
              <div className="bg-[#1a2128] p-3 rounded-lg">
                <p className="text-gray-400 mb-1">AI Model</p>
                <p className="text-white">{submission.ai_model_used}</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}