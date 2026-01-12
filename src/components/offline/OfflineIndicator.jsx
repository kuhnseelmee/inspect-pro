import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { WifiOff, Wifi, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { offlineStorage } from './offlineStorage';
import { toast } from 'sonner';

export default function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingSync, setPendingSync] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Connection restored');
      checkPendingSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error('You are offline. Data will be saved locally.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    checkPendingSync();
    const interval = setInterval(checkPendingSync, 5000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const checkPendingSync = async () => {
    try {
      const pending = await offlineStorage.getPendingSyncCount();
      setPendingSync(pending);
    } catch (error) {
      console.error('Failed to check pending sync:', error);
    }
  };

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const result = await offlineStorage.syncPendingData();
      if (result.success) {
        toast.success(`Successfully synced ${result.synced} items`);
        checkPendingSync();
      } else {
        toast.error(`Sync partially failed. ${result.failed} items failed.`);
      }
    } catch (error) {
      toast.error('Sync failed: ' + error.message);
    } finally {
      setSyncing(false);
    }
  };

  if (isOnline && pendingSync === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <Card className="bg-[#151b23] border-[#2d3748] shadow-xl">
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isOnline ? (
                <Wifi className="w-5 h-5 text-green-500" />
              ) : (
                <WifiOff className="w-5 h-5 text-amber-500 animate-pulse" />
              )}
              <span className="font-semibold text-white">
                {isOnline ? 'Online' : 'Offline Mode'}
              </span>
            </div>
            {!isOnline && (
              <Badge className="bg-amber-500/20 text-amber-500">
                Working Offline
              </Badge>
            )}
          </div>

          {pendingSync > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <AlertCircle className="w-4 h-4" />
                <span>{pendingSync} items pending sync</span>
              </div>
              {isOnline && (
                <Button
                  onClick={handleManualSync}
                  disabled={syncing}
                  size="sm"
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  {syncing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Sync Now
                    </>
                  )}
                </Button>
              )}
            </div>
          )}

          {!isOnline && (
            <p className="text-xs text-gray-500">
              Your data is being saved locally and will sync automatically when you're back online.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}