import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Download, Trash2, RefreshCw, HardDrive, CheckCircle2 } from 'lucide-react';
import { offlineStorage } from './offlineStorage';
import { toast } from 'sonner';

export default function CacheManager() {
  const [storageInfo, setStorageInfo] = useState(null);
  const [caching, setCaching] = useState(false);
  const [cached, setCached] = useState({
    properties: false,
    templates: false,
    inspections: false
  });

  useEffect(() => {
    checkStorageStatus();
  }, []);

  const checkStorageStatus = async () => {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      const percentUsed = (estimate.usage / estimate.quota) * 100;
      setStorageInfo({
        usage: estimate.usage,
        quota: estimate.quota,
        percentUsed
      });
    }

    // Check what's cached
    const properties = await offlineStorage.getCachedData('properties');
    const templates = await offlineStorage.getCachedData('templates');
    const inspections = await offlineStorage.getCachedData('inspections');

    setCached({
      properties: !!properties,
      templates: !!templates,
      inspections: !!inspections
    });
  };

  const cacheForOffline = async () => {
    setCaching(true);
    try {
      // Cache properties
      toast.info('Caching properties...');
      const properties = await dataClient.entities.Property.list();
      await offlineStorage.cacheData('properties', properties);

      // Cache templates
      toast.info('Caching templates...');
      const templates = await dataClient.entities.InspectionTemplate.list();
      await offlineStorage.cacheData('templates', templates);

      // Cache recent inspections
      toast.info('Caching inspections...');
      const inspections = await dataClient.entities.Inspection.list('-scheduled_date', 50);
      await offlineStorage.cacheData('inspections', inspections);

      // Cache users (for inspector assignment)
      const users = await dataClient.entities.User.list();
      await offlineStorage.cacheData('users', users);

      toast.success('All data cached for offline use!');
      checkStorageStatus();
    } catch (error) {
      toast.error('Failed to cache data: ' + error.message);
    } finally {
      setCaching(false);
    }
  };

  const clearCache = async () => {
    if (confirm('Are you sure you want to clear all cached data? This will not affect saved inspections.')) {
      try {
        await offlineStorage.clearAllData();
        toast.success('Cache cleared successfully');
        checkStorageStatus();
      } catch (error) {
        toast.error('Failed to clear cache: ' + error.message);
      }
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-lg text-white flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-emerald-500" />
          Offline Data Management
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Storage Info */}
        {storageInfo && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Storage Used</span>
              <span className="text-white font-medium">
                {formatBytes(storageInfo.usage)} / {formatBytes(storageInfo.quota)}
              </span>
            </div>
            <Progress value={storageInfo.percentUsed} className="h-2 bg-[#1a2128]" />
            <p className="text-xs text-gray-500">
              {storageInfo.percentUsed.toFixed(1)}% of available storage
            </p>
          </div>
        )}

        {/* Cached Data Status */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-white">Cached Data</h4>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'properties', label: 'Properties' },
              { key: 'templates', label: 'Templates' },
              { key: 'inspections', label: 'Inspections' }
            ].map((item) => (
              <div
                key={item.key}
                className={`p-3 rounded-lg border text-center ${
                  cached[item.key]
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-[#1a2128] border-[#2d3748]'
                }`}
              >
                {cached[item.key] && (
                  <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto mb-1" />
                )}
                <p className="text-xs text-gray-400">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <Button
            onClick={cacheForOffline}
            disabled={caching}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {caching ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Caching Data...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Cache Data for Offline Use
              </>
            )}
          </Button>

          <Button
            onClick={clearCache}
            variant="outline"
            className="w-full border-red-500/30 text-red-500 hover:bg-red-500/10"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear Cache
          </Button>
        </div>

        <div className="p-3 bg-blue-500/5 rounded-lg border border-blue-500/20">
          <p className="text-xs text-blue-400">
            💡 Tip: Cache data before heading to areas with poor connectivity. Your inspections will still be saved even without cached data.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}