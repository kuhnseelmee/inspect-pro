import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  FileText,
  Calendar,
  DollarSign,
  Hash,
  Tag,
  Users,
  AlertCircle,
  Loader2,
  ThumbsUp,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';

export default function AIDocumentSuggestions({ document, onApplied }) {
  const queryClient = useQueryClient();
  const [expandedSection, setExpandedSection] = React.useState('classification');
  const aiAnalysis = document?.ai_analysis;
  const classification = aiAnalysis?.classification;
  const key_information = aiAnalysis?.key_information;
  const tag_suggestions = aiAnalysis?.tag_suggestions;

  const applyClassificationMutation = useMutation({
    mutationFn: async () => {
      await dataClient.entities.Document.update(document.id, {
        document_type: classification.suggested_type
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document type updated');
      if (onApplied) onApplied();
    }
  });

  const applyTagsMutation = useMutation({
    mutationFn: async (tags) => {
      const currentTags = document.tags || [];
      await dataClient.entities.Document.update(document.id, {
        tags: [...new Set([...currentTags, ...tags])]
      });
    },
    onSuccess: (_, tags) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success(`${tags.length} tags added`);
      if (onApplied) onApplied();
    }
  });

  const applyKeyInfoMutation = useMutation({
    mutationFn: async (updates) => {
      await dataClient.entities.Document.update(document.id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document information updated');
      if (onApplied) onApplied();
    }
  });

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.85) return 'text-emerald-400 bg-emerald-500/20';
    if (confidence >= 0.7) return 'text-blue-400 bg-blue-500/20';
    return 'text-amber-400 bg-amber-500/20';
  };

  if (!aiAnalysis || aiAnalysis.status !== 'completed' || !classification) {
    return null;
  }

  const hasUnappliedClassification = !classification.auto_applied && classification.confidence >= 0.7;
  const hasUnappliedTags = tag_suggestions?.some(t => !document.tags?.includes(t.tag));
  const hasUnappliedInfo = key_information && Object.keys(key_information).length > 0;

  return (
    <Card className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-purple-500/30">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-white">
            <Sparkles className="w-5 h-5 text-purple-500" />
            AI Document Intelligence
          </CardTitle>
          <Badge className="bg-purple-500/20 text-purple-400">
            {classification.confidence ? `${Math.round(classification.confidence * 100)}% confidence` : 'Analyzed'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">

        {/* Classification */}
        <div className="bg-[#1a2128] rounded-lg border border-[#2d3748]">
          <button
            onClick={() => toggleSection('classification')}
            className="w-full p-3 flex items-center justify-between hover:bg-[#151b23] transition-colors"
          >
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-semibold text-white">Document Type</span>
              {hasUnappliedClassification && (
                <AlertCircle className="w-3 h-3 text-amber-500" />
              )}
            </div>
            {expandedSection === 'classification' ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </button>
          
          {expandedSection === 'classification' && (
            <div className="p-3 pt-0 space-y-2">
              <div className="flex items-center justify-between p-2 bg-[#0a0e14] rounded">
                <div className="flex-1">
                  <p className="text-sm font-medium text-white capitalize">
                    {classification.suggested_type?.replace(/_/g, ' ')}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{classification.reasoning}</p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <Badge className={getConfidenceColor(classification.confidence)}>
                    {Math.round(classification.confidence * 100)}%
                  </Badge>
                  {!classification.auto_applied && classification.confidence >= 0.7 && (
                    <Button
                      size="sm"
                      onClick={() => applyClassificationMutation.mutate()}
                      disabled={applyClassificationMutation.isPending}
                      className="bg-emerald-500 hover:bg-emerald-600"
                    >
                      {applyClassificationMutation.isPending ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                    </Button>
                  )}
                  {classification.auto_applied && (
                    <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Applied
                    </Badge>
                  )}
                </div>
              </div>

              {classification.alternatives?.length > 0 && (
                <div className="text-xs text-gray-500">
                  <p className="mb-1">Other possibilities:</p>
                  <div className="flex flex-wrap gap-1">
                    {classification.alternatives.map((alt, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {alt.document_type} ({Math.round(alt.confidence * 100)}%)
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Key Information */}
        {hasUnappliedInfo && (
          <div className="bg-[#1a2128] rounded-lg border border-[#2d3748]">
            <button
              onClick={() => toggleSection('info')}
              className="w-full p-3 flex items-center justify-between hover:bg-[#151b23] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-semibold text-white">Key Information</span>
              </div>
              {expandedSection === 'info' ? (
                <ChevronUp className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              )}
            </button>

            {expandedSection === 'info' && (
              <div className="p-3 pt-0 space-y-2">
                {key_information.participant_name && (
                  <InfoItem
                    icon={Users}
                    label="Participant"
                    value={key_information.participant_name}
                  />
                )}
                {key_information.participant_ndis_number && (
                  <InfoItem
                    icon={Hash}
                    label="NDIS Number"
                    value={key_information.participant_ndis_number}
                  />
                )}
                {key_information.organization_name && (
                  <InfoItem
                    icon={FileText}
                    label="Organization"
                    value={key_information.organization_name}
                  />
                )}
                {key_information.document_date && (
                  <InfoItem
                    icon={Calendar}
                    label="Document Date"
                    value={key_information.document_date}
                  />
                )}
                {key_information.expiry_date && (
                  <InfoItem
                    icon={Calendar}
                    label="Expiry Date"
                    value={key_information.expiry_date}
                  />
                )}
                {key_information.contract_value && (
                  <InfoItem
                    icon={DollarSign}
                    label="Contract Value"
                    value={key_information.contract_value}
                  />
                )}
                {key_information.reference_number && (
                  <InfoItem
                    icon={Hash}
                    label="Reference Number"
                    value={key_information.reference_number}
                  />
                )}

                {key_information.critical_dates?.length > 0 && (
                  <div className="p-2 bg-[#0a0e14] rounded">
                    <p className="text-xs font-semibold text-gray-400 mb-1">Critical Dates:</p>
                    {key_information.critical_dates.map((d, idx) => (
                      <div key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                        <Calendar className="w-3 h-3 text-blue-500 mt-0.5" />
                        <span>{d.date}: {d.description}</span>
                      </div>
                    ))}
                  </div>
                )}

                {key_information.extracted_amounts?.length > 0 && (
                  <div className="p-2 bg-[#0a0e14] rounded">
                    <p className="text-xs font-semibold text-gray-400 mb-1">Amounts:</p>
                    {key_information.extracted_amounts.map((a, idx) => (
                      <div key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                        <DollarSign className="w-3 h-3 text-emerald-500 mt-0.5" />
                        <span>{a.amount}: {a.context}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tag Suggestions */}
        {hasUnappliedTags && (
          <div className="bg-[#1a2128] rounded-lg border border-[#2d3748]">
            <button
              onClick={() => toggleSection('tags')}
              className="w-full p-3 flex items-center justify-between hover:bg-[#151b23] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-500" />
                <span className="text-sm font-semibold text-white">
                  Suggested Tags ({tag_suggestions?.length || 0})
                </span>
              </div>
              {expandedSection === 'tags' ? (
                <ChevronUp className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              )}
            </button>

            {expandedSection === 'tags' && (
              <div className="p-3 pt-0">
                <div className="flex flex-wrap gap-2 mb-2">
                  {tag_suggestions?.slice(0, 10).map((tag, idx) => (
                    <Badge
                      key={idx}
                      className={`cursor-pointer transition-all ${
                        document.tags?.includes(tag.tag)
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                      onClick={() => {
                        if (!document.tags?.includes(tag.tag)) {
                          applyTagsMutation.mutate([tag.tag]);
                        }
                      }}
                    >
                      {document.tags?.includes(tag.tag) ? (
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                      ) : (
                        <Tag className="w-3 h-3 mr-1" />
                      )}
                      {tag.tag}
                    </Badge>
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const newTags = tag_suggestions
                      ?.filter(t => !document.tags?.includes(t.tag))
                      .map(t => t.tag) || [];
                    if (newTags.length > 0) {
                      applyTagsMutation.mutate(newTags);
                    }
                  }}
                  disabled={applyTagsMutation.isPending}
                  className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                >
                  {applyTagsMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <ThumbsUp className="w-4 h-4 mr-1" />
                  )}
                  Apply All Suggestions
                </Button>
              </div>
            )}
          </div>
        )}

        {classification.auto_applied && !hasUnappliedTags && !hasUnappliedClassification && (
          <div className="flex items-center gap-2 p-2 bg-emerald-500/10 rounded text-xs text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>All high-confidence suggestions have been applied</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2 p-2 bg-[#0a0e14] rounded text-xs">
      <Icon className="w-3 h-3 text-blue-500 mt-0.5" />
      <div className="flex-1">
        <span className="text-gray-400">{label}:</span>
        <span className="text-white ml-2">{value}</span>
      </div>
    </div>
  );
}
