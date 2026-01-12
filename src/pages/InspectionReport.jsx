import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft,
  Calendar,
  MapPin,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Download,
  User,
  Sparkles,
  Wrench,
  Plus
} from 'lucide-react';
import { format } from 'date-fns';
import AIReportGenerator from '../components/inspections/AIReportGenerator';
import InspectionHistory from '../components/inspections/InspectionHistory';
import InspectionComparison from '../components/inspections/InspectionComparison';
import InspectionCustomNotes from '../components/inspections/InspectionCustomNotes';
import PDFGenerator from '../components/inspections/PDFGenerator';
import DocumentList from '../components/documents/DocumentList';
import { toast } from 'sonner';

export default function InspectionReport() {
  const { user } = useAuth();
  const urlParams = new URLSearchParams(window.location.search);
  const inspectionId = urlParams.get('id');
  const queryClient = useQueryClient();
  const [showAIReport, setShowAIReport] = useState(false);
  const [aiGeneratedReport, setAIGeneratedReport] = useState(null);
  const [comparisonInspection, setComparisonInspection] = useState(null);

  const { data: inspection, isLoading } = useQuery({
    queryKey: ['inspection', inspectionId],
    queryFn: async () => {
      const inspections = await dataClient.entities.Inspection.list();
      return inspections.find(i => i.id === inspectionId);
    },
    enabled: !!inspectionId,
  });

  const { data: property } = useQuery({
    queryKey: ['property', inspection?.property_id],
    queryFn: async () => {
      const properties = await dataClient.entities.Property.list();
      return properties.find(p => p.id === inspection?.property_id);
    },
    enabled: !!inspection?.property_id,
  });

  const { data: propertyInspections = [] } = useQuery({
    queryKey: ['property-inspections', inspection?.property_id],
    queryFn: async () => {
      const allInspections = await dataClient.entities.Inspection.list('-completed_date');
      return allInspections.filter(i => i.property_id === inspection?.property_id);
    },
    enabled: !!inspection?.property_id,
  });

  const { data: relatedWorkOrders = [] } = useQuery({
    queryKey: ['inspection-workorders', inspectionId],
    queryFn: async () => {
      const allWorkOrders = await dataClient.entities.WorkOrder.list('-created_date');
      return allWorkOrders.filter(w => w.inspection_id === inspectionId);
    },
    enabled: !!inspectionId,
  });

  const saveReportMutation = useMutation({
    mutationFn: (reportData) => dataClient.entities.Inspection.update(inspectionId, {
      overall_summary: JSON.stringify(reportData)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspection', inspectionId] });
      toast.success('AI report saved successfully');
    }
  });

  const handleReportGenerated = (report) => {
    setAIGeneratedReport(report);
    saveReportMutation.mutate(report);
  };

  if (isLoading || !inspection) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading report...</p>
        </div>
      </div>
    );
  }

  const conditionIcons = {
    ok: { icon: CheckCircle2, color: 'text-green-500', label: 'OK' },
    minor_issue: { icon: AlertCircle, color: 'text-amber-500', label: 'Minor Issue' },
    major_issue: { icon: XCircle, color: 'text-red-500', label: 'Major Issue' },
  };

  const issueCount = {
    ok: 0,
    minor: 0,
    major: 0
  };

  inspection.areas_data?.forEach(area => {
    area.items?.forEach(item => {
      if (item.condition === 'ok') issueCount.ok++;
      else if (item.condition === 'minor_issue') issueCount.minor++;
      else if (item.condition === 'major_issue') issueCount.major++;
    });
  });

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <Link to={createPageUrl('Inspections')}>
          <Button variant="ghost" className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Inspections
          </Button>
        </Link>

        {/* Report Header */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <Badge className="bg-emerald-500/10 text-emerald-500 mb-3">
                  {inspection.inspection_type} Inspection
                </Badge>
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  Inspection Report
                </h1>
                <p className="text-gray-400">{property?.address}</p>
              </div>
              <Button
                onClick={() => setShowAIReport(!showAIReport)}
                variant="outline"
                className="border-emerald-500/30 text-emerald-500"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {showAIReport ? 'Hide' : 'Generate'} AI Report
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Scheduled Date</p>
                <p className="text-sm text-white">
                  {format(new Date(inspection.scheduled_date), 'MMM d, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Completed Date</p>
                <p className="text-sm text-white">
                  {inspection.completed_date 
                    ? format(new Date(inspection.completed_date), 'MMM d, yyyy')
                    : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Inspector</p>
                <p className="text-sm text-white">{inspection.inspector_email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Status</p>
                <Badge className="bg-green-500/20 text-green-500">
                  {inspection.status.replace('_', ' ')}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Report Generator */}
        {showAIReport && (
          <AIReportGenerator
            inspection={inspection}
            onReportGenerated={handleReportGenerated}
          />
        )}

        {/* AI Summary - Component removed as it's not yet implemented */}

        {/* PDF Generator */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-lg text-white flex items-center gap-2">
              <Download className="w-5 h-5 text-emerald-500" />
              Generate PDF Report
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <PDFGenerator 
              inspection={inspection} 
              property={property}
              includePhotos={true}
            />
          </CardContent>
        </Card>

        {/* Custom Report Notes */}
        <InspectionCustomNotes inspection={inspection} user={user} />

        {/* Inspection Documents */}
        <DocumentList
          relatedEntityType="Inspection"
          relatedEntityId={inspectionId}
          user={user}
          title="Inspection Documents"
        />

        {/* Summary */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-lg text-white">Summary</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-500/10 rounded-lg border border-green-500/30">
                <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{issueCount.ok}</p>
                <p className="text-sm text-gray-400">Items OK</p>
              </div>
              <div className="text-center p-4 bg-amber-500/10 rounded-lg border border-amber-500/30">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{issueCount.minor}</p>
                <p className="text-sm text-gray-400">Minor Issues</p>
              </div>
              <div className="text-center p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                <XCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{issueCount.major}</p>
                <p className="text-sm text-gray-400">Major Issues</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Report */}
        {inspection.areas_data?.map((area, areaIndex) => (
          <Card key={areaIndex} className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-lg text-white">{area.area_name}</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {area.items?.map((item, itemIndex) => {
                const conditionConfig = conditionIcons[item.condition] || conditionIcons.ok;
                const ConditionIcon = conditionConfig.icon;

                return (
                  <div 
                    key={itemIndex}
                    className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]"
                  >
                    <div className="flex items-start gap-3">
                      <ConditionIcon className={`w-5 h-5 ${conditionConfig.color} mt-0.5`} />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-white">{item.item_name}</h4>
                          <Badge className={`${
                            item.condition === 'ok' ? 'bg-green-500/20 text-green-500' :
                            item.condition === 'minor_issue' ? 'bg-amber-500/20 text-amber-500' :
                            'bg-red-500/20 text-red-500'
                          } text-xs`}>
                            {conditionConfig.label}
                          </Badge>
                        </div>

                        {item.notes && (
                          <p className="text-sm text-gray-400 mb-3">{item.notes}</p>
                        )}

                        {item.photos && item.photos.length > 0 && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {item.photos.map((photo, photoIndex) => (
                              <img
                                key={photoIndex}
                                src={photo}
                                alt={`${item.item_name} - Photo ${photoIndex + 1}`}
                                className="w-full h-24 object-cover rounded-lg border border-[#2d3748]"
                              />
                            ))}
                          </div>
                        )}

                        {item.ai_suggestions && (
                          <div className="mt-3 p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/20">
                            <p className="text-xs font-medium text-emerald-500 mb-1">AI Analysis</p>
                            {item.ai_suggestions.detected_issues && item.ai_suggestions.detected_issues.length > 0 && (
                              <ul className="text-xs text-gray-400 space-y-1">
                                {item.ai_suggestions.detected_issues.map((issue, idx) => (
                                  <li key={idx}>• {issue}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}

        {inspection.inspector_notes && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-lg text-white">Inspector Notes</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-gray-300">{inspection.inspector_notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Related Work Orders */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg text-white flex items-center gap-2">
                <Wrench className="w-5 h-5 text-amber-500" />
                Related Work Orders
              </CardTitle>
              {user?.role === 'admin' && (
                <Link to={createPageUrl(`WorkOrders?inspection_id=${inspectionId}`)}>
                  <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600">
                    <Plus className="w-3 h-3 mr-1" />
                    Create
                  </Button>
                </Link>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {relatedWorkOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Wrench className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No work orders created from this inspection</p>
              </div>
            ) : (
              <div className="space-y-3">
                {relatedWorkOrders.map((wo) => (
                  <Link key={wo.id} to={createPageUrl(`WorkOrderDetails?id=${wo.id}`)}>
                    <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-emerald-500/30 transition-all">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={
                              wo.priority === 'critical' ? 'bg-red-500/20 text-red-500' :
                              wo.priority === 'high' ? 'bg-amber-500/20 text-amber-500' :
                              wo.priority === 'medium' ? 'bg-blue-500/20 text-blue-500' :
                              'bg-gray-500/20 text-gray-500'
                            }>
                              {wo.priority}
                            </Badge>
                            <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">
                              {wo.category}
                            </Badge>
                          </div>
                          <h4 className="font-semibold text-white mb-1">{wo.title}</h4>
                          {wo.description && (
                            <p className="text-sm text-gray-400 line-clamp-2">{wo.description}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inspection History */}
        <InspectionHistory
          inspections={propertyInspections}
          currentInspectionId={inspectionId}
          onViewReport={(id) => window.location.href = createPageUrl(`InspectionReport?id=${id}`)}
          onCompare={(selectedInspection) => setComparisonInspection(selectedInspection)}
        />
      </div>

      {/* Comparison Overlay */}
      {comparisonInspection && (
        <InspectionComparison
          currentInspection={inspection}
          comparisonInspection={comparisonInspection}
          onClose={() => setComparisonInspection(null)}
        />
      )}
    </div>
  );
}