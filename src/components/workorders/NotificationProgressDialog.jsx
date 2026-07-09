import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CheckCircle2, XCircle, Loader2, Mail, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { data as dataClient } from '@/api/dataClient';

export default function NotificationProgressDialog({ isOpen, onClose, workOrderId, onComplete }) {
  const [progress, setProgress] = useState({
    contractor: { status: 'pending', message: 'Waiting...' },
    property_manager: { status: 'pending', message: 'Waiting...' },
    case_managers: { status: 'pending', message: 'Waiting...' },
    operations_manager: { status: 'pending', message: 'Waiting...' }
  });
  const [complete, setComplete] = useState(false);
  const [finalResult, setFinalResult] = useState(null);

  const sendNotifications = useCallback(async () => {
    setComplete(false);
    
    // Simulate real-time progress (the backend sends all at once, but we show progress)
    setProgress(prev => ({
      ...prev,
      contractor: { status: 'sending', message: 'Sending email...' }
    }));

    try {
      const response = await dataClient.functions.invoke('sendWorkOrderNotifications', {
        work_order_id: workOrderId,
        send_to_all_staff_emails: false
      });

      const result = response.data;
      
      // Update progress based on actual results
      const newProgress = {
        contractor: {
          status: result.notification_status.contractor_notified ? 'success' : 'failed',
          message: result.notification_status.contractor_notified ? 'Email sent' : getErrorMessage(result.notification_status.errors, 'Contractor')
        },
        property_manager: {
          status: result.notification_status.property_manager_notified ? 'success' : 'failed',
          message: result.notification_status.property_manager_notified ? 'Email sent' : getErrorMessage(result.notification_status.errors, 'Property Manager')
        },
        case_managers: {
          status: result.notification_status.case_managers_notified ? 'success' : 'failed',
          message: result.notification_status.case_managers_notified ? 'Email sent' : getErrorMessage(result.notification_status.errors, 'Case Manager')
        },
        operations_manager: {
          status: result.notification_status.operations_manager_notified ? 'success' : 'failed',
          message: result.notification_status.operations_manager_notified ? 'Email sent' : getErrorMessage(result.notification_status.errors, 'Operations Manager')
        }
      };

      setProgress(newProgress);
      setFinalResult(result.notification_status);
      setComplete(true);

      if (onComplete) {
        onComplete(result.notification_status);
      }

    } catch (error) {
      setProgress({
        contractor: { status: 'failed', message: 'System error' },
        property_manager: { status: 'failed', message: 'System error' },
        case_managers: { status: 'failed', message: 'System error' },
        operations_manager: { status: 'failed', message: 'System error' }
      });
      setComplete(true);
    }
  }, [workOrderId, onComplete]);

  useEffect(() => {
    if (isOpen && workOrderId) {
      sendNotifications();
    }
  }, [isOpen, workOrderId, sendNotifications]);

  const getErrorMessage = (errors, recipientType) => {
    if (!errors || errors.length === 0) return 'No recipients found';
    const relevantError = errors.find(e => e.includes(recipientType));
    return relevantError || 'Not sent';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'sending':
        return <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />;
      default:
        return <Mail className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'text-green-400';
      case 'failed':
        return 'text-red-400';
      case 'sending':
        return 'text-blue-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-400" />
            Sending Notifications
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 mt-4">
          {Object.entries(progress).map(([key, value]) => (
            <div key={key} className="flex items-start gap-3 p-3 bg-[#1a2128] rounded-lg">
              <div className="mt-0.5">
                {getStatusIcon(value.status)}
              </div>
              <div className="flex-1">
                <p className={`font-semibold text-sm ${getStatusColor(value.status)}`}>
                  {key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{value.message}</p>
              </div>
            </div>
          ))}
        </div>

        {finalResult?.errors && finalResult.errors.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 mt-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-amber-400 mb-2">Issues Detected</p>
                <div className="space-y-1">
                  {finalResult.errors.map((err, idx) => (
                    <p key={idx} className="text-xs text-gray-400">{err}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {complete && (
          <div className="flex justify-end pt-4">
            <Button onClick={onClose} className="bg-emerald-500 hover:bg-emerald-600">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
