import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  CheckCircle2, 
  XCircle, 
  Edit, 
  Save,
  User,
  Calendar,
  DollarSign,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';

export default function ExtractedDataReviewPanel({ document, onUpdate, onApprove, onReject }) {
  const [editing, setEditing] = useState(false);
  const [editedData, setEditedData] = useState(document.ai_analysis || {});

  const getExtractedData = () => {
    if (document.ai_analysis?.ndis_plan_data) return { type: 'NDIS Plan', data: document.ai_analysis.ndis_plan_data };
    if (document.ai_analysis?.support_schedule_data) return { type: 'Support Schedule', data: document.ai_analysis.support_schedule_data };
    if (document.ai_analysis?.incident_data) return { type: 'Incident Report', data: document.ai_analysis.incident_data };
    if (document.ai_analysis?.generic_extraction) return { type: 'Document', data: document.ai_analysis.generic_extraction };
    return null;
  };

  const extracted = getExtractedData();
  if (!extracted) return null;

  const { type, data } = extracted;
  const confidence = document.ai_analysis?.extraction_confidence || 0;
  const warnings = document.ai_analysis?.validation_warnings || [];
  const errors = document.ai_analysis?.validation_errors || [];

  const confidenceColor = confidence >= 0.8 ? 'text-green-400' : 
                          confidence >= 0.6 ? 'text-amber-400' : 'text-red-400';

  const handleSave = async () => {
    try {
      await onUpdate(editedData);
      setEditing(false);
      toast.success('Data updated');
    } catch (error) {
      toast.error('Failed to update: ' + error.message);
    }
  };

  const renderField = (label, value, key) => {
    if (!value) return null;

    return (
      <div key={key} className="space-y-1">
        <label className="text-xs text-gray-400">{label}</label>
        {editing ? (
          typeof value === 'string' && value.length > 50 ? (
            <Textarea
              value={editedData[key] || value}
              onChange={(e) => setEditedData({ ...editedData, [key]: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          ) : (
            <Input
              value={editedData[key] || value}
              onChange={(e) => setEditedData({ ...editedData, [key]: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          )
        ) : (
          <p className="text-sm text-white">{value}</p>
        )}
      </div>
    );
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-500" />
              Extracted Data: {type}
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Confidence:</span>
              <span className={`text-xs font-semibold ${confidenceColor}`}>
                {Math.round(confidence * 100)}%
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            {!editing ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing(true)}
                  className="border-[#2d3748] text-gray-300"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  onClick={onApprove}
                  className="bg-green-500 hover:bg-green-600"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onReject}
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Reject
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditing(false);
                    setEditedData(document.ai_analysis);
                  }}
                  className="border-[#2d3748] text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  <Save className="w-4 h-4 mr-1" />
                  Save
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Warnings and Errors */}
        {errors.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-sm font-semibold text-red-400">Validation Errors</span>
            </div>
            {errors.map((error, idx) => (
              <p key={idx} className="text-xs text-red-300">• {error}</p>
            ))}
          </div>
        )}

        {warnings.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-amber-400">Warnings</span>
            </div>
            {warnings.map((warning, idx) => (
              <p key={idx} className="text-xs text-amber-300">• {warning}</p>
            ))}
          </div>
        )}

        {/* Extracted Data */}
        <div className="grid grid-cols-2 gap-4">
          {data.participant_name && renderField('Participant Name', data.participant_name, 'participant_name')}
          {data.participant_ndis_number && renderField('NDIS Number', data.participant_ndis_number, 'participant_ndis_number')}
          
          {/* NDIS Plan specific */}
          {data.plan_start_date && renderField('Plan Start', data.plan_start_date, 'plan_start_date')}
          {data.plan_end_date && renderField('Plan End', data.plan_end_date, 'plan_end_date')}
          {data.total_budget && renderField('Total Budget', `$${data.total_budget.toLocaleString()}`, 'total_budget')}
          {data.plan_management_type && renderField('Management Type', data.plan_management_type, 'plan_management_type')}
          
          {/* Support Schedule specific */}
          {data.schedule_period_start && renderField('Schedule Start', data.schedule_period_start, 'schedule_period_start')}
          {data.schedule_period_end && renderField('Schedule End', data.schedule_period_end, 'schedule_period_end')}
          {data.total_hours && renderField('Total Hours', data.total_hours, 'total_hours')}
          
          {/* Incident Report specific */}
          {data.incident_date && renderField('Incident Date', data.incident_date, 'incident_date')}
          {data.incident_type && renderField('Incident Type', data.incident_type, 'incident_type')}
          {data.severity && (
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Severity</label>
              <Badge className={
                data.severity === 'Critical' ? 'bg-red-500/20 text-red-400' :
                data.severity === 'Severe' ? 'bg-orange-500/20 text-orange-400' :
                data.severity === 'Moderate' ? 'bg-amber-500/20 text-amber-400' :
                'bg-blue-500/20 text-blue-400'
              }>
                {data.severity}
              </Badge>
            </div>
          )}
          
          {/* Generic extraction */}
          {data.document_category && renderField('Category', data.document_category, 'document_category')}
          {data.document_date && renderField('Document Date', data.document_date, 'document_date')}
        </div>

        {/* Summary */}
        {data.summary && (
          <div className="space-y-1 col-span-2">
            <label className="text-xs text-gray-400">Summary</label>
            {editing ? (
              <Textarea
                value={editedData.summary || data.summary}
                onChange={(e) => setEditedData({ ...editedData, summary: e.target.value })}
                className="bg-[#1a2128] border-[#2d3748] text-white"
                rows={4}
              />
            ) : (
              <p className="text-sm text-white whitespace-pre-wrap">{data.summary}</p>
            )}
          </div>
        )}

        {/* Incident Description */}
        {data.incident_description && (
          <div className="space-y-1 col-span-2">
            <label className="text-xs text-gray-400">Incident Description</label>
            <p className="text-sm text-white whitespace-pre-wrap bg-[#1a2128] p-3 rounded-lg border border-[#2d3748]">
              {data.incident_description}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}