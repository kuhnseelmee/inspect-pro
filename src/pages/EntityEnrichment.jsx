import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Search,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Users,
  Loader2,
  RefreshCw,
  Database
} from 'lucide-react';
import { toast } from 'sonner';
import EntityEnrichmentDialog from '@/components/enrichment/EntityEnrichmentDialog';

export default function EntityEnrichment() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState('all');
  const [qualityFilter, setQualityFilter] = useState('all');
  const [enrichmentDialog, setEnrichmentDialog] = useState(null);
  const [bulkEnriching, setBulkEnriching] = useState(false);

  const { data: contacts = [] } = useQuery({
    queryKey: ['contacts-all'],
    queryFn: () => dataClient.entities.Contact.list('-created_date'),
    initialData: [],
    staleTime: 60000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataClient.entities.Participant.list('-created_date'),
    initialData: [],
    staleTime: 60000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  // Combine entities for unified view
  const allEntities = [
    ...contacts.map(c => ({
      id: c.id,
      type: 'Contact',
      name: c.full_name || `${c.first_name} ${c.last_name}`,
      qualityScore: c.data_enrichment?.data_quality_score || 0,
      lastEnriched: c.data_enrichment?.last_enrichment_date,
      needsVerification: c.data_enrichment?.needs_verification || false,
      duplicateStatus: c.data_enrichment?.duplicate_check_status || 'not_checked',
      data: c
    })),
    ...participants.map(p => ({
      id: p.id,
      type: 'Participant',
      name: `${p.first_name} ${p.last_name}`,
      qualityScore: p.profile_analysis?.quality_scores?.overall || 0,
      lastEnriched: p.profile_analysis?.last_analyzed,
      needsVerification: false,
      duplicateStatus: 'not_checked',
      data: p
    }))
  ];

  const filteredEntities = allEntities.filter(entity => {
    const matchesSearch = entity.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = entityTypeFilter === 'all' || entity.type === entityTypeFilter;
    
    let matchesQuality = true;
    if (qualityFilter === 'poor') matchesQuality = entity.qualityScore < 60;
    if (qualityFilter === 'fair') matchesQuality = entity.qualityScore >= 60 && entity.qualityScore < 80;
    if (qualityFilter === 'good') matchesQuality = entity.qualityScore >= 80;
    if (qualityFilter === 'needs_verification') matchesQuality = entity.needsVerification;
    if (qualityFilter === 'not_enriched') matchesQuality = !entity.lastEnriched;
    
    return matchesSearch && matchesType && matchesQuality;
  });

  const stats = {
    total: allEntities.length,
    notEnriched: allEntities.filter(e => !e.lastEnriched).length,
    poorQuality: allEntities.filter(e => e.qualityScore < 60).length,
    needsVerification: allEntities.filter(e => e.needsVerification).length,
    avgQuality: Math.round(allEntities.reduce((sum, e) => sum + e.qualityScore, 0) / allEntities.length) || 0
  };

  const bulkEnrichMutation = useMutation({
    mutationFn: async (entityIds) => {
      setBulkEnriching(true);
      const results = await Promise.allSettled(
        entityIds.map(id => {
          const entity = filteredEntities.find(e => e.id === id);
          return dataClient.functions.invoke('enrichEntity', {
            entity_type: entity.type,
            entity_id: id,
            enrichment_options: { enrich_from_documents: true }
          });
        })
      );
      
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      
      return { successful, failed, total: entityIds.length };
    },
    onSuccess: ({ successful, failed }) => {
      setBulkEnriching(false);
      queryClient.invalidateQueries({ queryKey: ['contacts-all'] });
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      
      if (failed > 0) {
        toast.warning(`Enriched ${successful} entities, ${failed} failed`);
      } else {
        toast.success(`Successfully enriched ${successful} entities`);
      }
    },
    onError: (error) => {
      setBulkEnriching(false);
      toast.error('Bulk enrichment failed: ' + error.message);
    }
  });

  const handleBulkEnrich = () => {
    const notEnriched = filteredEntities.filter(e => !e.lastEnriched).map(e => e.id);
    if (notEnriched.length === 0) {
      toast.info('No entities need enrichment');
      return;
    }
    
    if (confirm(`Enrich ${notEnriched.length} entities?`)) {
      bulkEnrichMutation.mutate(notEnriched);
    }
  };

  const getQualityColor = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const getQualityBadge = (score) => {
    if (score >= 80) return 'bg-emerald-500/20 text-emerald-400';
    if (score >= 60) return 'bg-amber-500/20 text-amber-400';
    return 'bg-red-500/20 text-red-400';
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Entity Enrichment</h1>
            <p className="text-gray-400">AI-powered data quality and standardization</p>
          </div>
          <Button
            onClick={handleBulkEnrich}
            disabled={bulkEnriching || stats.notEnriched === 0}
            className="bg-purple-500 hover:bg-purple-600"
          >
            {bulkEnriching ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Enrich All ({stats.notEnriched})
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Database className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Total Entities</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Not Enriched</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.notEnriched}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-xs text-gray-400">Poor Quality</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.poorQuality}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-gray-400">Needs Review</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.needsVerification}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-purple-500/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-purple-400">Avg Quality</span>
              </div>
              <p className={`text-2xl font-bold ${getQualityColor(stats.avgQuality)}`}>
                {stats.avgQuality}%
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search entities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>

              <select
                value={entityTypeFilter}
                onChange={(e) => setEntityTypeFilter(e.target.value)}
                className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
              >
                <option value="all">All Types</option>
                <option value="Contact">Contacts</option>
                <option value="Participant">Participants</option>
              </select>

              <select
                value={qualityFilter}
                onChange={(e) => setQualityFilter(e.target.value)}
                className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
              >
                <option value="all">All Quality Levels</option>
                <option value="not_enriched">Not Enriched</option>
                <option value="poor">Poor Quality (&lt;60%)</option>
                <option value="fair">Fair Quality (60-79%)</option>
                <option value="good">Good Quality (≥80%)</option>
                <option value="needs_verification">Needs Verification</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Entities List */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">
              Entities ({filteredEntities.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {filteredEntities.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                No entities found
              </div>
            ) : (
              <div>
                {filteredEntities.map(entity => (
                  <div 
                    key={`${entity.type}-${entity.id}`}
                    className="border-b border-[#2d3748] last:border-0 p-4 hover:bg-[#1a2128]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5 text-purple-400" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-4 mb-2">
                          <div>
                            <h3 className="font-semibold text-white">{entity.name}</h3>
                            <p className="text-xs text-gray-500">{entity.type}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {entity.qualityScore > 0 ? (
                              <Badge className={getQualityBadge(entity.qualityScore)}>
                                <TrendingUp className="w-3 h-3 mr-1" />
                                {entity.qualityScore}% Quality
                              </Badge>
                            ) : (
                              <Badge className="bg-gray-500/20 text-gray-400">
                                Not Enriched
                              </Badge>
                            )}
                            {entity.needsVerification && (
                              <Badge className="bg-amber-500/20 text-amber-400">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Needs Review
                              </Badge>
                            )}
                            {entity.duplicateStatus === 'potential_duplicates' && (
                              <Badge className="bg-red-500/20 text-red-400">
                                Duplicates Found
                              </Badge>
                            )}
                          </div>
                        </div>

                        {entity.lastEnriched && (
                          <p className="text-xs text-gray-500 mb-2">
                            Last enriched: {new Date(entity.lastEnriched).toLocaleDateString()}
                          </p>
                        )}

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEnrichmentDialog({
                            entityType: entity.type,
                            entityId: entity.id,
                            entityName: entity.name
                          })}
                          className="text-purple-400 hover:text-purple-300"
                        >
                          <Sparkles className="w-4 h-4 mr-1" />
                          {entity.lastEnriched ? 'Re-enrich' : 'Enrich Now'}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {enrichmentDialog && (
        <EntityEnrichmentDialog
          isOpen={!!enrichmentDialog}
          onClose={() => setEnrichmentDialog(null)}
          entityType={enrichmentDialog.entityType}
          entityId={enrichmentDialog.entityId}
          entityName={enrichmentDialog.entityName}
        />
      )}
    </div>
  );
}