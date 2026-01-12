import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function AutoProcessingIndicator({ status, progress }) {
  if (status === 'processing') {
    return (
      <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
        Processing {progress ? `${progress}%` : ''}
      </Badge>
    );
  }

  if (status === 'completed') {
    return (
      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
        <CheckCircle2 className="w-3 h-3 mr-1" />
        Processed
      </Badge>
    );
  }

  if (status === 'failed') {
    return (
      <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
        <AlertTriangle className="w-3 h-3 mr-1" />
        Processing Failed
      </Badge>
    );
  }

  return null;
}