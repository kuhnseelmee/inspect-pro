import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  TrendingUp,
  Users,
  Calendar,
  DollarSign,
  Shield,
  AlertCircle,
  Scale,
  FileCheck2
} from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function ContractAnalysisDialog({ document, isOpen, onClose }) {
  if (!document?.ai_analysis?.contract_analysis) {
    return null;
  }

  const analysis = document.ai_analysis.contract_analysis;

  const getRiskColor = (level) => {
    switch (level) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'low': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'critical': return AlertCircle;
      case 'high': return AlertTriangle;
      case 'medium': return AlertTriangle;
      default: return CheckCircle2;
    }
  };

  const clauseTypes = Object.entries(analysis.key_clauses || {});
  const presentClauses = clauseTypes.filter(([_, data]) => data?.present);
  const missingClauses = clauseTypes.filter(([_, data]) => !data?.present);

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Deep Contract Analysis">
      <div className="space-y-6">
        {/* Contract Summary */}
        <Card className="bg-[#151b23] border-emerald-500/30">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <p className="text-gray-300 text-sm">{analysis.contract_summary}</p>
          </CardContent>
        </Card>

        {/* Risk Score */}
        {analysis.risk_assessment && (
          <Card className="bg-[#151b23] border-red-500/30">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  Risk Assessment
                </span>
                <Badge className={`text-lg px-4 py-1 ${
                  analysis.risk_assessment.overall_risk_score >= 70 ? 'bg-red-500/20 text-red-400' :
                  analysis.risk_assessment.overall_risk_score >= 40 ? 'bg-amber-500/20 text-amber-400' :
                  'bg-emerald-500/20 text-emerald-400'
                }`}>
                  {analysis.risk_assessment.overall_risk_score}/100
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {analysis.risk_assessment.critical_risks?.length > 0 && (
                <div>
                  <h4 className="font-semibold text-red-400 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Critical Risks
                  </h4>
                  <ul className="space-y-1">
                    {analysis.risk_assessment.critical_risks.map((risk, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {analysis.risk_assessment.medium_risks?.length > 0 && (
                <div>
                  <h4 className="font-semibold text-amber-400 mb-2">Medium Risks</h4>
                  <ul className="space-y-1">
                    {analysis.risk_assessment.medium_risks.map((risk, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-amber-500 mt-1">•</span>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Key Clauses Found */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-500" />
              Key Clauses Identified ({presentClauses.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {presentClauses.map(([clauseType, data]) => {
              const RiskIcon = getRiskIcon(data.risk_level);
              return (
                <Card key={clauseType} className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-white capitalize">
                        {String(clauseType || '').replace(/_/g, ' ')}
                      </h4>
                      <Badge className={getRiskColor(data.risk_level)}>
                        <RiskIcon className="w-3 h-3 mr-1" />
                        {data.risk_level}
                      </Badge>
                    </div>
                    {data.location && (
                      <p className="text-xs text-gray-500 mb-2">📍 {data.location}</p>
                    )}
                    <p className="text-sm text-gray-300 mb-2">{data.summary}</p>
                    {data.concerns?.length > 0 && (
                      <div className="mt-2 p-2 bg-amber-500/10 border border-amber-500/30 rounded">
                        <p className="text-xs font-semibold text-amber-400 mb-1">Concerns:</p>
                        <ul className="space-y-1">
                          {data.concerns.map((concern, i) => (
                            <li key={i} className="text-xs text-amber-300">{concern}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </CardContent>
        </Card>

        {/* Missing Clauses */}
        {analysis.missing_clauses?.length > 0 && (
          <Card className="bg-[#151b23] border-amber-500/30">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <XCircle className="w-5 h-5 text-amber-500" />
                Missing or Inadequate Clauses ({analysis.missing_clauses.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {analysis.missing_clauses.map((clause, i) => (
                <div key={i} className="p-3 bg-[#1a2128] border border-amber-500/30 rounded">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-white capitalize">
                      {String(clause.clause_type || '').replace(/_/g, ' ')}
                    </h4>
                    <Badge className={getRiskColor(clause.importance)}>
                      {clause.importance}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-300">{clause.recommendation}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Party Obligations */}
        {analysis.party_obligations && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Contractual Obligations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {Object.entries(analysis.party_obligations).map(([key, party]) => {
                if (!party?.name) return null;
                return (
                  <div key={key} className="p-3 bg-[#1a2128] border border-[#2d3748] rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-blue-500/20 text-blue-400">
                        {party.role || key.toUpperCase()}
                      </Badge>
                      <h4 className="font-semibold text-white">{party.name}</h4>
                    </div>
                    <ul className="space-y-1 ml-4">
                      {party.obligations?.map((obligation, i) => (
                        <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                          {obligation}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Entity Enrichment */}
        {analysis.entity_enrichment && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-purple-500" />
                Extracted Contract Data
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {/* Parties */}
              {analysis.entity_enrichment.parties?.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-300 mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-400" />
                    Parties
                  </h4>
                  <div className="space-y-2">
                    {analysis.entity_enrichment.parties.map((party, i) => (
                      <div key={i} className="p-2 bg-[#1a2128] rounded text-sm">
                        <p className="text-white font-medium">{party.name} <span className="text-gray-500">({party.role})</span></p>
                        {party.contact_email && <p className="text-gray-400 text-xs">📧 {party.contact_email}</p>}
                        {party.contact_phone && <p className="text-gray-400 text-xs">📞 {party.contact_phone}</p>}
                        {party.address && <p className="text-gray-400 text-xs">📍 {party.address}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Dates */}
              {analysis.entity_enrichment.key_dates && (
                <div>
                  <h4 className="font-semibold text-gray-300 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    Key Dates
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(analysis.entity_enrichment.key_dates).map(([key, value]) => {
                      if (!value || !key) return null;
                      return (
                        <div key={key} className="p-2 bg-[#1a2128] rounded">
                          <p className="text-gray-500 text-xs capitalize">{String(key).replace(/_/g, ' ')}</p>
                          <p className="text-white">{value}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Financial Terms */}
              {analysis.entity_enrichment.financial_terms && (
                <div>
                  <h4 className="font-semibold text-gray-300 mb-2 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    Financial Terms
                  </h4>
                  <div className="space-y-2 text-sm">
                    {analysis.entity_enrichment.financial_terms.rent_amount && (
                      <div className="p-2 bg-[#1a2128] rounded flex justify-between">
                        <span className="text-gray-400">Rent Amount</span>
                        <span className="text-white font-semibold">
                          ${analysis.entity_enrichment.financial_terms.rent_amount} 
                          {analysis.entity_enrichment.financial_terms.payment_frequency && 
                            ` ${analysis.entity_enrichment.financial_terms.payment_frequency}`
                          }
                        </span>
                      </div>
                    )}
                    {analysis.entity_enrichment.financial_terms.bond_amount && (
                      <div className="p-2 bg-[#1a2128] rounded flex justify-between">
                        <span className="text-gray-400">Bond/Deposit</span>
                        <span className="text-white font-semibold">${analysis.entity_enrichment.financial_terms.bond_amount}</span>
                      </div>
                    )}
                    {analysis.entity_enrichment.financial_terms.other_fees?.map((fee, i) => (
                      <div key={i} className="p-2 bg-[#1a2128] rounded flex justify-between">
                        <span className="text-gray-400">{fee.description}</span>
                        <span className="text-white">${fee.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Best Practices */}
        {analysis.best_practices_comparison && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-500" />
                Best Practices Comparison
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {analysis.best_practices_comparison.meets_standards?.length > 0 && (
                <div>
                  <h4 className="font-semibold text-emerald-400 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Meets Standards
                  </h4>
                  <ul className="space-y-1">
                    {analysis.best_practices_comparison.meets_standards.map((item, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-emerald-500 mt-1">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {analysis.best_practices_comparison.deviations?.length > 0 && (
                <div>
                  <h4 className="font-semibold text-amber-400 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Deviations from Best Practices
                  </h4>
                  <ul className="space-y-1">
                    {analysis.best_practices_comparison.deviations.map((item, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-amber-500 mt-1">⚠</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {analysis.best_practices_comparison.recommendations?.length > 0 && (
                <div>
                  <h4 className="font-semibold text-blue-400 mb-2">Recommendations</h4>
                  <ul className="space-y-1">
                    {analysis.best_practices_comparison.recommendations.map((item, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-blue-500 mt-1">→</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Actionable Recommendations */}
        {analysis.actionable_recommendations?.length > 0 && (
          <Card className="bg-[#151b23] border-emerald-500/30">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                Recommended Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {analysis.actionable_recommendations.map((rec, i) => (
                <div key={i} className="p-3 bg-[#1a2128] border border-[#2d3748] rounded">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={getRiskColor(rec.priority)}>
                      {rec.priority}
                    </Badge>
                  </div>
                  <p className="text-white font-medium text-sm mb-1">{rec.action}</p>
                  <p className="text-gray-400 text-xs">{rec.rationale}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </MobileDialog>
  );
}