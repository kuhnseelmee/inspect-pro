import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Eye, Zap, AlertTriangle } from 'lucide-react';
import { hasPermission } from '../components/utils/permissions';
import EmailPreview from '../components/email/EmailPreview';

export default function EmailTemplates() {
  const { user } = useAuth();

  if (!hasPermission(user, 'settings', 'view')) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
              <p className="text-gray-400">Admin access required</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const templates = [
    {
      name: 'Work Order Created',
      type: 'work_order_created',
      description: 'Sent when a new work order is created',
      preview: {
        subject: 'New Work Order: WO-2024-001',
        html: '<div style="padding: 20px;"><h2>Sample Work Order</h2><p>This is a preview...</p></div>'
      }
    },
    {
      name: 'Contractor Job Assigned',
      type: 'contractor_job_assigned',
      description: 'Sent when a contractor is assigned to a job',
      preview: {
        subject: 'New Job Assigned: WO-2024-001',
        html: '<div style="padding: 20px;"><h2>New Job Assignment</h2><p>Preview...</p></div>'
      }
    },
    {
      name: 'Inspection Scheduled',
      type: 'inspection_scheduled',
      description: 'Sent when an inspection is scheduled',
      preview: {
        subject: 'Inspection Scheduled: Property Address',
        html: '<div style="padding: 20px;"><h2>Inspection Scheduled</h2><p>Preview...</p></div>'
      }
    },
    {
      name: 'Lease Expiry Reminder',
      type: 'lease_expiry_reminder',
      description: 'Sent before lease expiration',
      preview: {
        subject: 'Lease Expiring Soon: Property (30 days)',
        html: '<div style="padding: 20px;"><h2>Lease Expiry</h2><p>Preview...</p></div>'
      }
    },
    {
      name: 'Document Expiry Alert',
      type: 'document_expiry_alert',
      description: 'Sent when documents are expiring',
      preview: {
        subject: 'Document Expiring Soon: Certificate Name',
        html: '<div style="padding: 20px;"><h2>Document Expiry</h2><p>Preview...</p></div>'
      }
    },
    {
      name: 'Maintenance Reminder',
      type: 'maintenance_reminder',
      description: 'Sent before scheduled maintenance',
      preview: {
        subject: 'Maintenance Reminder: Task Name (7 days)',
        html: '<div style="padding: 20px;"><h2>Maintenance Due</h2><p>Preview...</p></div>'
      }
    }
  ];

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Mail className="w-8 h-8 text-emerald-500" />
            Email Templates
          </h1>
          <p className="text-gray-400">Pre-configured email templates for automated notifications</p>
        </div>

        {/* Info */}
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
              <div className="text-sm text-blue-400">
                <strong>Automated Email System:</strong> All templates use the configured SMTP service and are automatically 
                triggered by system events. Emails are sent via backend functions using professional HTML templates with 
                your organization's branding. Users can configure notification preferences in Settings.
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Templates Grid */}
        <div className="grid md:grid-cols-2 gap-4">
          {templates.map((template) => (
            <Card key={template.type} className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-white text-lg mb-1">{template.name}</CardTitle>
                    <p className="text-sm text-gray-400">{template.description}</p>
                  </div>
                  <Badge className="bg-emerald-500/20 text-emerald-400 shrink-0">Active</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Template Type:</p>
                    <code className="text-xs bg-[#1a2128] px-2 py-1 rounded text-emerald-400">
                      {template.type}
                    </code>
                  </div>
                  <EmailPreview
                    subject={template.preview.subject}
                    htmlContent={template.preview.html}
                    recipient="example@email.com"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Usage Instructions */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">How Email Notifications Work</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4 text-sm text-gray-300">
            <div>
              <h4 className="font-semibold text-white mb-2">🔧 Work Order Notifications</h4>
              <ul className="space-y-1 ml-4 text-gray-400">
                <li>• New work orders trigger emails to property managers, case managers, and operations managers</li>
                <li>• Contractor assignment sends dedicated job notification to the assigned contractor</li>
                <li>• Status changes notify relevant stakeholders automatically</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-2">📋 Inspection Notifications</h4>
              <ul className="space-y-1 ml-4 text-gray-400">
                <li>• Scheduled inspections notify assigned inspectors</li>
                <li>• Completed inspections with critical issues alert property managers</li>
                <li>• Reminders sent 7, 3, and 1 day(s) before scheduled date</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-2">📄 Lease & Document Alerts</h4>
              <ul className="space-y-1 ml-4 text-gray-400">
                <li>• Lease expiry reminders at 90, 60, 30, 14, and 7 days before expiration</li>
                <li>• Document expiry alerts sent when certifications/licenses are due for renewal</li>
                <li>• Entry notice creation sends compliance status to admins</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-2">⚙️ Email Preferences</h4>
              <ul className="space-y-1 ml-4 text-gray-400">
                <li>• Users can configure notification preferences in Settings</li>
                <li>• Choose which notification types to receive via email</li>
                <li>• In-app notifications are always created regardless of email settings</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
