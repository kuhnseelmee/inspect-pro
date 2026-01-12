import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Settings, 
  Bell, 
  RefreshCw, 
  Check, 
  X,
  Clock,
  AlertCircle,
  Loader2,
  ExternalLink,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';
import ReminderConfigEditor from '../components/maintenance/ReminderConfigEditor';
import { hasPermission } from '../components/utils/permissions';

export default function MaintenanceSettings() {
  const { user } = useAuth();
  const [testing, setTesting] = useState({ notifications: false, instances: false, documents: false, leases: false });
  const [testResults, setTestResults] = useState({ notifications: null, instances: null, documents: null, leases: null });

  const isAdmin = hasPermission(user, 'settings', 'manage_roles');

  const testNotifications = async () => {
    setTesting({ ...testing, notifications: true });
    setTestResults({ ...testResults, notifications: null });

    try {
      const result = await dataClient.functions.invoke('checkMaintenanceNotifications', {});
      setTestResults({ ...testResults, notifications: result.data });
      toast.success('Notification check completed');
    } catch (error) {
      toast.error('Test failed: ' + error.message);
      setTestResults({ ...testResults, notifications: { success: false, error: error.message } });
    } finally {
      setTesting({ ...testing, notifications: false });
    }
  };

  const testInstanceGeneration = async () => {
    setTesting({ ...testing, instances: true });
    setTestResults({ ...testResults, instances: null });

    try {
      const result = await dataClient.functions.invoke('ensureRecurringInstances', {});
      setTestResults({ ...testResults, instances: result.data });
      toast.success('Instance generation completed');
    } catch (error) {
      toast.error('Test failed: ' + error.message);
      setTestResults({ ...testResults, instances: { success: false, error: error.message } });
    } finally {
      setTesting({ ...testing, instances: false });
    }
  };

  const testDocumentExpiry = async () => {
    setTesting({ ...testing, documents: true });
    setTestResults({ ...testResults, documents: null });

    try {
      const result = await dataClient.functions.invoke('checkDocumentExpiry', {});
      setTestResults({ ...testResults, documents: result.data });
      toast.success('Document expiry check completed');
    } catch (error) {
      toast.error('Test failed: ' + error.message);
      setTestResults({ ...testResults, documents: { success: false, error: error.message } });
    } finally {
      setTesting({ ...testing, documents: false });
    }
  };

  const testLeaseRenewals = async () => {
    setTesting({ ...testing, leases: true });
    setTestResults({ ...testResults, leases: null });

    try {
      const result = await dataClient.functions.invoke('checkLeaseRenewals', {});
      setTestResults({ ...testResults, leases: result.data });
      toast.success('Lease renewal check completed');
    } catch (error) {
      toast.error('Test failed: ' + error.message);
      setTestResults({ ...testResults, leases: { success: false, error: error.message } });
    } finally {
      setTesting({ ...testing, leases: false });
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
            <Settings className="w-8 h-8 text-emerald-500" />
            Maintenance Automation Settings
          </h1>
          <p className="text-gray-400">Configure and test automated maintenance scheduling</p>
        </div>

        {/* Setup Alert */}
        <Alert className="bg-amber-500/10 border-amber-500/30">
          <AlertCircle className="w-4 h-4 text-amber-500" />
          <AlertDescription className="text-amber-200">
            <strong>External Cron Setup Required:</strong> Automated notifications and recurring instance generation require external cron jobs.
            <a 
              href="/MAINTENANCE_SCHEDULING_SETUP.md" 
              target="_blank"
              className="ml-2 inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 underline"
            >
              View Setup Guide <ExternalLink className="w-3 h-3" />
            </a>
          </AlertDescription>
        </Alert>

        {/* Reminder Configuration (Admin Only) */}
        {isAdmin && <ReminderConfigEditor user={user} />}

        {/* Notification System */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-500" />
              Notification System
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-white">Automatic Reminders</p>
                  <p className="text-gray-400">Sends notifications at configured intervals before scheduled maintenance</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-white">Overdue Alerts</p>
                  <p className="text-gray-400">Notifies contractors and admins about overdue work orders and inspections</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2d3748]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-white">Test Notification Check</p>
                <Button
                  onClick={testNotifications}
                  disabled={testing.notifications}
                  size="sm"
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  {testing.notifications ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    'Run Test'
                  )}
                </Button>
              </div>

              {testResults.notifications && (
                <div className={`p-4 rounded-lg border ${
                  testResults.notifications.success 
                    ? 'bg-green-500/10 border-green-500/30' 
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResults.notifications.success ? (
                      <Check className="w-5 h-5 text-green-500" />
                    ) : (
                      <X className="w-5 h-5 text-red-500" />
                    )}
                    <span className={`font-medium ${
                      testResults.notifications.success ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {testResults.notifications.success ? 'Test Successful' : 'Test Failed'}
                    </span>
                  </div>

                  {testResults.notifications.success && testResults.notifications.summary && (
                    <div className="space-y-1 text-sm text-gray-300">
                      <p>• Upcoming (7 days): {testResults.notifications.summary.upcoming_7_days}</p>
                      <p>• Upcoming (3 days): {testResults.notifications.summary.upcoming_3_days}</p>
                      <p>• Upcoming (1 day): {testResults.notifications.summary.upcoming_1_day}</p>
                      <p>• Overdue: {testResults.notifications.summary.overdue}</p>
                      <p className="pt-2 border-t border-gray-700">
                        Notifications Sent: {testResults.notifications.summary.notifications_sent}
                      </p>
                    </div>
                  )}

                  {!testResults.notifications.success && (
                    <p className="text-sm text-red-400">{testResults.notifications.error}</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recurring Instance Generation */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-emerald-500" />
              Recurring Instance Generation
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <RefreshCw className="w-5 h-5 text-purple-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-white">Automatic Generation</p>
                  <p className="text-gray-400">Ensures recurring work orders and inspections are generated 90 days in advance</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-white">Duplicate Prevention</p>
                  <p className="text-gray-400">Automatically skips dates that already have instances created</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2d3748]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-white">Test Instance Generation</p>
                <Button
                  onClick={testInstanceGeneration}
                  disabled={testing.instances}
                  size="sm"
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  {testing.instances ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Run Test'
                  )}
                </Button>
              </div>

              {testResults.instances && (
                <div className={`p-4 rounded-lg border ${
                  testResults.instances.success 
                    ? 'bg-green-500/10 border-green-500/30' 
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResults.instances.success ? (
                      <Check className="w-5 h-5 text-green-500" />
                    ) : (
                      <X className="w-5 h-5 text-red-500" />
                    )}
                    <span className={`font-medium ${
                      testResults.instances.success ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {testResults.instances.success ? 'Test Successful' : 'Test Failed'}
                    </span>
                  </div>

                  {testResults.instances.success && testResults.instances.results && (
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-white mb-2">Work Orders</p>
                        <p className="text-gray-300">Checked: {testResults.instances.results.work_orders.checked}</p>
                        <p className="text-green-400">Created: {testResults.instances.results.work_orders.instances_created}</p>
                        <p className="text-gray-400">Skipped: {testResults.instances.results.work_orders.skipped}</p>
                      </div>
                      <div>
                        <p className="font-medium text-white mb-2">Inspections</p>
                        <p className="text-gray-300">Checked: {testResults.instances.results.inspections.checked}</p>
                        <p className="text-green-400">Created: {testResults.instances.results.inspections.instances_created}</p>
                        <p className="text-gray-400">Skipped: {testResults.instances.results.inspections.skipped}</p>
                      </div>
                    </div>
                  )}

                  {!testResults.instances.success && (
                    <p className="text-sm text-red-400">{testResults.instances.error}</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Document Expiry System */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              Document Expiry Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-white">Expiry Tracking</p>
                  <p className="text-gray-400">Monitors documents with expiry dates and sends notifications for renewals</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-white">Multi-Level Alerts</p>
                  <p className="text-gray-400">Alerts for expired, 7-day, and 30-day warnings sent to admins</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2d3748]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-white">Test Document Expiry Check</p>
                <Button
                  onClick={testDocumentExpiry}
                  disabled={testing.documents}
                  size="sm"
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  {testing.documents ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    'Run Test'
                  )}
                </Button>
              </div>

              {testResults.documents && (
                <div className={`p-4 rounded-lg border ${
                  testResults.documents.success 
                    ? 'bg-green-500/10 border-green-500/30' 
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResults.documents.success ? (
                      <Check className="w-5 h-5 text-green-500" />
                    ) : (
                      <X className="w-5 h-5 text-red-500" />
                    )}
                    <span className={`font-medium ${
                      testResults.documents.success ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {testResults.documents.success ? 'Test Successful' : 'Test Failed'}
                    </span>
                  </div>

                  {testResults.documents.success && testResults.documents.summary && (
                    <div className="space-y-1 text-sm text-gray-300">
                      <p>• Documents Checked: {testResults.documents.summary.documents_checked}</p>
                      <p>• Expired: {testResults.documents.summary.expired}</p>
                      <p>• Expiring in 7 days: {testResults.documents.summary.expiring_7days}</p>
                      <p>• Expiring in 30 days: {testResults.documents.summary.expiring_30days}</p>
                      <p className="pt-2 border-t border-gray-700">
                        Notifications Sent: {testResults.documents.summary.notifications_created} (Emails: {testResults.documents.summary.emails_sent})
                      </p>
                    </div>
                  )}

                  {!testResults.documents.success && (
                    <p className="text-sm text-red-400">{testResults.documents.error}</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Lease Renewal System */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              Lease Renewal Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-purple-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-white">Automated Lease Reminders</p>
                  <p className="text-gray-400">Sends notifications at 90, 60, 30, 14, and 7 days before lease expiry</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-white">Property Manager Alerts</p>
                  <p className="text-gray-400">Notifies admins to initiate renewal discussions with tenants</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2d3748]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-white">Test Lease Renewal Check</p>
                <Button
                  onClick={testLeaseRenewals}
                  disabled={testing.leases}
                  size="sm"
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  {testing.leases ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    'Run Test'
                  )}
                </Button>
              </div>

              {testResults.leases && (
                <div className={`p-4 rounded-lg border ${
                  testResults.leases.success 
                    ? 'bg-green-500/10 border-green-500/30' 
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResults.leases.success ? (
                      <Check className="w-5 h-5 text-green-500" />
                    ) : (
                      <X className="w-5 h-5 text-red-500" />
                    )}
                    <span className={`font-medium ${
                      testResults.leases.success ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {testResults.leases.success ? 'Test Successful' : 'Test Failed'}
                    </span>
                  </div>

                  {testResults.leases.success && testResults.leases.summary && (
                    <div className="space-y-1 text-sm text-gray-300">
                      <p>• Leases Checked: {testResults.leases.summary.leases_checked}</p>
                      <p>• 90 days: {testResults.leases.summary['90_days']}</p>
                      <p>• 60 days: {testResults.leases.summary['60_days']}</p>
                      <p>• 30 days: {testResults.leases.summary['30_days']}</p>
                      <p>• 14 days: {testResults.leases.summary['14_days']}</p>
                      <p>• 7 days: {testResults.leases.summary['7_days']}</p>
                      <p className="pt-2 border-t border-gray-700">
                        Total Reminders: {testResults.leases.summary.total_reminders} (Emails: {testResults.leases.summary.emails_sent})
                      </p>
                    </div>
                  )}

                  {!testResults.leases.success && (
                    <p className="text-sm text-red-400">{testResults.leases.error}</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Configuration Guide */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Quick Setup Guide</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4 text-sm text-gray-300">
            <div>
              <p className="font-medium text-white mb-2">Required Setup:</p>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li>Choose a cron service (GitHub Actions, EasyCron, or Cron-Job.org)</li>
                <li>Create four cron jobs:
                  <ul className="list-disc list-inside ml-6 mt-1 space-y-1">
                    <li><code className="text-emerald-400">checkMaintenanceNotifications</code> - Daily at 8 AM</li>
                    <li><code className="text-emerald-400">ensureRecurringInstances</code> - Daily at 2 AM</li>
                    <li><code className="text-emerald-400">checkDocumentExpiry</code> - Daily at 9 AM</li>
                    <li><code className="text-emerald-400">checkLeaseRenewals</code> - Daily at 7 AM</li>
                    <li><code className="text-teal-400">checkEntryNoticeReminders</code> - Daily at 8 AM</li>
                  </ul>
                </li>
                <li>Add your API_KEY to the cron configuration</li>
                <li>Test both functions using the buttons above</li>
              </ol>
            </div>

            <div className="pt-4 border-t border-[#2d3748]">
              <p className="font-medium text-white mb-2">Cron Configuration:</p>
              <div className="bg-[#0a0e14] p-3 rounded-lg border border-[#2d3748] font-mono text-xs">
                <p className="text-gray-500">// Notification Check (Daily at 8 AM)</p>
                <p className="text-emerald-400">POST https://your-app.data.app/api/functions/checkMaintenanceNotifications</p>
                <p className="text-gray-500 mt-2">// Instance Generation (Daily at 2 AM)</p>
                <p className="text-emerald-400">POST https://your-app.data.app/api/functions/ensureRecurringInstances</p>
                <p className="text-gray-500 mt-2">// Document Expiry Check (Daily at 9 AM)</p>
                <p className="text-emerald-400">POST https://your-app.data.app/api/functions/checkDocumentExpiry</p>
                <p className="text-gray-500 mt-2">// Lease Renewal Check (Daily at 7 AM)</p>
                <p className="text-emerald-400">POST https://your-app.data.app/api/functions/checkLeaseRenewals</p>
                <p className="text-gray-500 mt-2">// Entry Notice Reminder Check (Daily at 8 AM)</p>
                <p className="text-teal-400">POST https://your-app.data.app/api/functions/checkEntryNoticeReminders</p>
                <p className="text-gray-500 mt-2">// Headers</p>
                <p className="text-blue-400">X-API-Key: your-api-key</p>
              </div>
            </div>

            <Alert className="bg-blue-500/10 border-blue-500/30">
              <AlertDescription className="text-blue-200 text-xs">
                <strong>Security Note:</strong> Both functions require the X-API-Key header matching your API_KEY secret. Never share this key publicly.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}