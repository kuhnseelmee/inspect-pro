import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle,
  FileText,
  Link2,
  TrendingUp,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function ParticipantProfileExtraction({ participant }) {
  const queryClient = useQueryClient();
  const [analysis, setAnalysis] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});

  const extractMutation = useMutation({
    mutationFn: async () => {
      const result = await dataClient.functions.invoke('extractParticipantProfile', {
        participant_id: participant.id
      });
      return result.data;
    },
    onSuccess: (data) => {
      setAnalysis(data.analysis);
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      toast.success('Profile analysis completed');
    },
    onError: (error) => {
      toast.error('Analysis failed: ' + error.message);
    }
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'bg-red-500/20 text-red-400 border-red-500/30',
      high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      low: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    };
    return colors[severity] || colors.medium;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      critical: 'bg-red-500/20 text-red-400',
      high: 'bg-orange-500/20 text-orange-400',
      medium: 'bg-amber-500/20 text-amber-400',
      low: 'bg-blue-500/20 text-blue-400'
    };
    return colors[priority] || colors.medium;
  };

  return (
    <div className="space-y-4">
      {/* Extract Button */}
      <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <h3 className="font-semibold text-white">AI Profile Analysis</h3>
              </div>
              <p className="text-sm text-gray-400">
                Extract comprehensive participant data from all documents, validate quality, and identify enrichment opportunities
              </p>
            </div>
            <Button
              onClick={() => extractMutation.mutate()}
              disabled={extractMutation.isPending}
              className="bg-purple-500 hover:bg-purple-600 shrink-0"
            >
              {extractMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              {extractMutation.isPending ? 'Analyzing...' : 'Run Analysis'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      <AnimatePresence>
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Quality Scores */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                  Data Quality Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {Object.entries(analysis.quality_score || {}).map(([key, score]) => (
                    <div key={key}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400 capitalize">
                          {key.replace('_', ' ')}
                        </span>
                        <span className={`text-lg font-bold ${getScoreColor(score)}`}>
                          {Math.round(score)}%
                        </span>
                      </div>
                      <Progress value={score} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Missing Critical Fields */}
            {analysis.missing_critical_fields?.length > 0 && (
              <Card className="bg-[#151b23] border-red-500/30">
                <CardHeader 
                  className="border-b border-red-500/30 cursor-pointer"
                  onClick={() => toggleSection('missing')}
                >
                  <CardTitle className="text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      Missing Critical Information ({analysis.missing_critical_fields.length})
                    </div>
                    {expandedSections.missing ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </CardTitle>
                </CardHeader>
                {expandedSections.missing && (
                  <CardContent className="p-6">
                    <div className="space-y-2">
                      {analysis.missing_critical_fields.map((field, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                          <span className="text-gray-300">{field}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            )}

            {/* Extracted Information */}
            {analysis.extracted_information && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader 
                  className="border-b border-[#2d3748] cursor-pointer"
                  onClick={() => toggleSection('extracted')}
                >
                  <CardTitle className="text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-blue-500" />
                      Extracted Information
                    </div>
                    {expandedSections.extracted ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </CardTitle>
                </CardHeader>
                {expandedSections.extracted && (
                  <CardContent className="p-6 space-y-4">
                    {analysis.extracted_information.names_found?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">Names & Aliases</h4>
                        <div className="flex flex-wrap gap-2">
                          {analysis.extracted_information.names_found.map((name, idx) => (
                            <Badge key={idx} className="bg-purple-500/20 text-purple-400">
                              {name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysis.extracted_information.ndis_numbers?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">NDIS Numbers</h4>
                        <div className="flex flex-wrap gap-2">
                          {analysis.extracted_information.ndis_numbers.map((num, idx) => (
                            <Badge key={idx} className="bg-emerald-500/20 text-emerald-400 font-mono">
                              {num}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysis.extracted_information.support_needs?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">Support Needs Identified</h4>
                        <ul className="space-y-1">
                          {analysis.extracted_information.support_needs.map((need, idx) => (
                            <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                              {need}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            )}

            {/* Entity Linking */}
            {analysis.entity_linking && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="border-b border-[#2d3748]">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Link2 className="w-5 h-5 text-cyan-500" />
                    Entity Linking Validation
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between p-3 bg-[#1a2128] rounded-lg">
                    <span className="text-gray-400">Verified Documents</span>
                    <span className="text-white font-bold">{analysis.entity_linking.verified_documents}</span>
                  </div>
                  <p className="text-sm text-gray-400">{analysis.entity_linking.confidence_summary}</p>
                </CardContent>
              </Card>
            )}

            {/* Enrichment Opportunities */}
            {analysis.enrichment_opportunities?.length > 0 && (
              <Card className="bg-[#151b23] border-emerald-500/30">
                <CardHeader 
                  className="border-b border-emerald-500/30 cursor-pointer"
                  onClick={() => toggleSection('enrichment')}
                >
                  <CardTitle className="text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-emerald-500" />
                      Profile Enrichment ({analysis.enrichment_opportunities.length})
                    </div>
                    {expandedSections.enrichment ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </CardTitle>
                </CardHeader>
                {expandedSections.enrichment && (
                  <CardContent className="p-6 space-y-3">
                    {analysis.enrichment_opportunities.map((opp, idx) => (
                      <div key={idx} className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <h4 className="font-semibold text-white">{opp.field}</h4>
                          <Badge className="bg-emerald-500/20 text-emerald-400">
                            {Math.round(opp.confidence * 100)}% confident
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-300 mb-1">
                          <strong>Suggested:</strong> {opp.suggested_value}
                        </p>
                        <p className="text-xs text-gray-500">
                          Source: {opp.source_document}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                )}
              </Card>
            )}

            {/* Data Issues */}
            {analysis.data_issues?.length > 0 && (
              <Card className="bg-[#151b23] border-amber-500/30">
                <CardHeader 
                  className="border-b border-amber-500/30 cursor-pointer"
                  onClick={() => toggleSection('issues')}
                >
                  <CardTitle className="text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                      Data Quality Issues ({analysis.data_issues.length})
                    </div>
                    {expandedSections.issues ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </CardTitle>
                </CardHeader>
                {expandedSections.issues && (
                  <CardContent className="p-6 space-y-3">
                    {analysis.data_issues.map((issue, idx) => (
                      <div key={idx} className={`p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}>
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <h4 className="font-semibold">{issue.issue_type}</h4>
                          <Badge className={getSeverityColor(issue.severity)}>
                            {issue.severity}
                          </Badge>
                        </div>
                        <p className="text-sm mb-1">{issue.description}</p>
                        {issue.affected_field && (
                          <p className="text-xs opacity-70">
                            Field: {issue.affected_field}
                          </p>
                        )}
                      </div>
                    ))}
                  </CardContent>
                )}
              </Card>
            )}

            {/* Recommendations */}
            {analysis.recommendations?.length > 0 && (
              <Card className="bg-[#151b23] border-blue-500/30">
                <CardHeader 
                  className="border-b border-blue-500/30 cursor-pointer"
                  onClick={() => toggleSection('recommendations')}
                >
                  <CardTitle className="text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-blue-500" />
                      Recommendations ({analysis.recommendations.length})
                    </div>
                    {expandedSections.recommendations ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </CardTitle>
                </CardHeader>
                {expandedSections.recommendations && (
                  <CardContent className="p-6 space-y-3">
                    {analysis.recommendations.map((rec, idx) => (
                      <div key={idx} className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                        <div className="flex items-start gap-3">
                          <Badge className={getPriorityColor(rec.priority)}>
                            {rec.priority}
                          </Badge>
                          <div className="flex-1">
                            <h4 className="font-semibold text-white mb-1">{rec.action}</h4>
                            <p className="text-sm text-gray-400">{rec.rationale}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                )}
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}