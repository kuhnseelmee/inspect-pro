import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Link as LinkIcon,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  FileText,
  Users,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Building2,
  Sparkles,
  Edit,
  UserPlus,
  Check,
  Loader2,
  Settings,
  Package
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import MobileSelect from '@/components/mobile/MobileSelect';
import AIMatchSuggestions from '@/components/entityLinking/AIMatchSuggestions';
import BatchApprovalPanel from '@/components/entityLinking/BatchApprovalPanel';
import FuzzyMatchScoreBar from '@/components/entityLinking/FuzzyMatchScoreBar';
import CustomEntityManager from '@/components/entityLinking/CustomEntityManager';
import AutoLinkSettings from '@/components/entityLinking/AutoLinkSettings';

export default function EntityLinking() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [entityTypeFilter, setEntityTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEntities, setSelectedEntities] = useState([]);
  const [manualLinkDialog, setManualLinkDialog] = useState(null);
  const [editDialog, setEditDialog] = useState(null);
  const [createEntityDialog, setCreateEntityDialog] = useState(null);
  const [isLinking, setIsLinking] = useState(false);
  const [customEntityManagerOpen, setCustomEntityManagerOpen] = useState(false);
  const [autoLinkSettingsOpen, setAutoLinkSettingsOpen] = useState(false);

  const { data: extractedEntities = [], isLoading } = useQuery({
    queryKey: ['extracted-entities', statusFilter],
    queryFn: () => statusFilter === 'all' 
      ? dataClient.entities.ExtractedEntity.list('-created_date')
      : dataClient.entities.ExtractedEntity.filter({ link_status: statusFilter }, '-created_date'),
    initialData: [],
    refetchInterval: 5000 // Refresh every 5 seconds to show new extractions
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['all-documents'],
    queryFn: () => dataClient.entities.Document.list(),
    initialData: []
  });

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataClient.entities.Participant.list(),
    initialData: []
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: () => dataClient.entities.Staff.list(),
    initialData: []
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const { data: providers = [] } = useQuery({
    queryKey: ['providers'],
    queryFn: () => dataClient.entities.ServiceProvider.list(),
    initialData: []
  });

  const { data: contacts = [] } = useQuery({
    queryKey: ['contacts'],
    queryFn: () => dataClient.entities.ParticipantContact.list(),
    initialData: []
  });

  const { data: generalContacts = [] } = useQuery({
    queryKey: ['general-contacts'],
    queryFn: () => dataClient.entities.Contact.list(),
    initialData: []
  });

  const approveLinkMutation = useMutation({
    mutationFn: async ({ entityId, linkedToType, linkedToId }) => {
      return await dataClient.entities.ExtractedEntity.update(entityId, {
        linked_to_type: linkedToType,
        linked_to_id: linkedToId,
        link_status: 'approved',
        reviewed_by: user?.email,
        reviewed_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
      toast.success('Entity link approved');
    }
  });

  const rejectLinkMutation = useMutation({
    mutationFn: async (entityId) => {
      return await dataClient.entities.ExtractedEntity.update(entityId, {
        link_status: 'rejected',
        reviewed_by: user?.email,
        reviewed_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
      toast.success('Entity link rejected');
    }
  });

  const updateEntityMutation = useMutation({
    mutationFn: async ({ entityId, value, normalizedValue }) => {
      return await dataClient.entities.ExtractedEntity.update(entityId, {
        value,
        normalized_value: normalizedValue
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
      toast.success('Entity updated');
      setEditDialog(null);
    }
  });

  const bulkApproveMutation = useMutation({
    mutationFn: async (entityIds) => {
      console.log('Starting bulk approve for', entityIds.length, 'entities');
      
      // Check if entities need linking first
      const entitiesNeedingLink = entityIds.filter(id => {
        const entity = extractedEntities.find(e => e.id === id);
        return !entity?.match_candidates || entity.match_candidates.length === 0;
      });

      // Run linking for entities missing candidates
      if (entitiesNeedingLink.length > 0) {
        console.log('Running linking for', entitiesNeedingLink.length, 'entities missing candidates');
        const documentIds = [...new Set(
          entitiesNeedingLink.map(id => extractedEntities.find(e => e.id === id)?.document_id).filter(Boolean)
        )];
        
        for (const docId of documentIds) {
          try {
            await dataClient.functions.invoke('linkExtractedEntities', { document_id: docId });
          } catch (linkError) {
            console.error('Linking failed for document', docId, linkError);
          }
        }
        
        // Refresh entities to get updated match_candidates
        queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
        await new Promise(resolve => setTimeout(resolve, 500)); // Brief delay for query refresh
      }

      const updates = [];
      
      for (const id of entityIds) {
        const entity = extractedEntities.find(e => e.id === id);
        console.log('Entity:', id, 'has match_candidates:', entity?.match_candidates?.length || 0);
        
        if (entity?.match_candidates?.[0]) {
          updates.push({
            id,
            linked_to_type: entity.match_candidates[0].entity_type,
            linked_to_id: entity.match_candidates[0].entity_id,
            link_status: 'approved',
            reviewed_by: user?.email,
            reviewed_at: new Date().toISOString()
          });
        }
      }
      
      console.log('Prepared', updates.length, 'updates out of', entityIds.length, 'entities');
      
      if (updates.length === 0) {
        throw new Error('No entities with valid matches found. Try running entity linking first or create manual links.');
      }
      
      const results = await Promise.allSettled(
        updates.map(({ id, ...data }) => 
          dataClient.entities.ExtractedEntity.update(id, data)
        )
      );
      
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      const errors = results.filter(r => r.status === 'rejected').map(r => r.reason?.message);
      
      console.log('Results:', { successful, failed, errors });
      
      return { successful, failed, total: updates.length, errors };
    },
    onSuccess: ({ successful, failed, errors }) => {
      queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
      if (failed > 0) {
        console.error('Failed approvals:', errors);
        toast.warning(`${successful} approved, ${failed} failed. Check console for details.`);
      } else {
        toast.success(`${successful} entities approved`);
      }
      setSelectedEntities([]);
    },
    onError: (error) => {
      console.error('Bulk approve error:', error);
      toast.error(error.message || 'Failed to approve entities');
    }
  });

  const bulkRejectMutation = useMutation({
    mutationFn: async (entityIds) => {
      await Promise.all(
        entityIds.map(id =>
          dataClient.entities.ExtractedEntity.update(id, {
            link_status: 'rejected',
            reviewed_by: user?.email,
            reviewed_at: new Date().toISOString()
          })
        )
      );
    },
    onSuccess: (_, entityIds) => {
      queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
      toast.success(`${entityIds.length} entities rejected`);
      setSelectedEntities([]);
    }
  });

  const filteredEntities = extractedEntities.filter(e => {
    const matchesType = entityTypeFilter === 'all' || e.entity_type === entityTypeFilter;
    const matchesSearch = e.value.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         e.context?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const stats = {
    total: extractedEntities.length,
    pending: extractedEntities.filter(e => e.link_status === 'pending_review').length,
    autoLinked: extractedEntities.filter(e => e.link_status === 'auto_linked').length,
    approved: extractedEntities.filter(e => e.link_status === 'approved').length,
    rejected: extractedEntities.filter(e => e.link_status === 'rejected').length,
    noMatch: extractedEntities.filter(e => e.link_status === 'no_match').length
  };

  const getEntityIcon = (type) => {
    const icons = {
      person: Users,
      ndis_number: FileText,
      organization: Building2,
      phone: Phone,
      email: Mail,
      address: MapPin,
      date: Calendar
    };
    return icons[type] || FileText;
  };

  const getStatusBadge = (status) => {
    const config = {
      auto_linked: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Auto-Linked', icon: CheckCircle2 },
      pending_review: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Pending Review', icon: AlertCircle },
      approved: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Approved', icon: CheckCircle2 },
      rejected: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Rejected', icon: XCircle },
      no_match: { bg: 'bg-gray-500/20', text: 'text-gray-400', label: 'No Match', icon: AlertCircle }
    };
    const { bg, text, label, icon: Icon } = config[status] || config.pending_review;
    return (
      <Badge className={`${bg} ${text} flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {label}
      </Badge>
    );
  };

  const toggleSelection = (entityId) => {
    setSelectedEntities(prev =>
      prev.includes(entityId)
        ? prev.filter(id => id !== entityId)
        : [...prev, entityId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedEntities.length === filteredEntities.length) {
      setSelectedEntities([]);
    } else {
      setSelectedEntities(filteredEntities.map(e => e.id));
    }
  };

  const runLinkingMutation = useMutation({
    mutationFn: async () => {
      setIsLinking(true);
      const documentIds = [...new Set(extractedEntities.map(e => e.document_id).filter(Boolean))];
      
      const results = await Promise.allSettled(
        documentIds.map(docId => 
          dataClient.functions.invoke('linkExtractedEntities', { document_id: docId })
        )
      );
      
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      
      return { successful, failed, total: documentIds.length };
    },
    onSuccess: ({ successful, failed }) => {
      queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
      setIsLinking(false);
      if (failed > 0) {
        toast.warning(`Linked ${successful} documents, ${failed} failed`);
      } else {
        toast.success(`Linked entities from ${successful} documents`);
      }
    },
    onError: (error) => {
      setIsLinking(false);
      toast.error('Linking failed: ' + error.message);
    }
  });

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Entity Linking</h1>
            <p className="text-gray-400">Review and approve AI-extracted entities from documents</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setAutoLinkSettingsOpen(true)}
              variant="outline"
              className="border-emerald-500/30 text-emerald-400"
            >
              <Settings className="w-4 h-4 mr-2" />
              Auto-Link Settings
            </Button>
            <Button
              onClick={() => setCustomEntityManagerOpen(true)}
              variant="outline"
              className="border-purple-500/30 text-purple-400"
            >
              <Package className="w-4 h-4 mr-2" />
              Custom Types
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Total</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-gray-400">Pending</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.pending}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <LinkIcon className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Auto-Linked</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.autoLinked}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Approved</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.approved}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="w-4 h-4 text-red-500" />
                <span className="text-xs text-gray-400">Rejected</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.rejected}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-gray-500" />
                <span className="text-xs text-gray-400">No Match</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.noMatch}</p>
            </CardContent>
          </Card>
        </div>

        {/* Batch Approval Panel */}
        {selectedEntities.length > 0 && (
          <BatchApprovalPanel
            selectedEntities={selectedEntities}
            allEntities={filteredEntities}
            onBulkApprove={(ids) => bulkApproveMutation.mutate(ids)}
            onBulkReject={(ids) => bulkRejectMutation.mutate(ids)}
            onClear={() => setSelectedEntities([])}
            isProcessing={bulkApproveMutation.isPending || bulkRejectMutation.isPending}
          />
        )}

        {/* Filters */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-400">Filter and search extracted entities</p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => setAutoLinkSettingsOpen(true)}
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-400"
                >
                  <Settings className="w-4 h-4 mr-1" />
                  Settings
                </Button>
                <Button
                  size="sm"
                  onClick={() => runLinkingMutation.mutate()}
                  disabled={isLinking || extractedEntities.length === 0}
                  className="bg-purple-500 hover:bg-purple-600"
                >
                  {isLinking ? (
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 mr-1" />
                  )}
                  Run Linking
                </Button>
              </div>
            </div>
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
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending_review">Pending Review</option>
                <option value="auto_linked">Auto-Linked</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="no_match">No Match</option>
              </select>

              <select
                value={entityTypeFilter}
                onChange={(e) => setEntityTypeFilter(e.target.value)}
                className="px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
              >
                <option value="all">All Types</option>
                <option value="person">People</option>
                <option value="ndis_number">NDIS Numbers</option>
                <option value="organization">Organizations</option>
                <option value="phone">Phone Numbers</option>
                <option value="email">Emails</option>
                <option value="address">Addresses</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Entities List */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white">
                Extracted Entities ({filteredEntities.length})
              </CardTitle>
              {filteredEntities.length > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={toggleSelectAll}
                  className="text-emerald-400 hover:text-emerald-300"
                >
                  <Check className="w-4 h-4 mr-1" />
                  {selectedEntities.length === filteredEntities.length ? 'Deselect All' : 'Select All'}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
              </div>
            ) : filteredEntities.length === 0 ? (
              <div className="p-8 text-center">
                <Sparkles className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">
                  {statusFilter !== 'all' 
                    ? `No entities with status "${statusFilter.replace('_', ' ')}"`
                    : 'No extracted entities yet'}
                </p>
                {statusFilter === 'all' && extractedEntities.length === 0 && (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-500">
                      Upload documents with AI analysis enabled to extract entities automatically.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.location.href = createPageUrl('Documents')}
                      className="border-purple-500/30 text-purple-400"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Go to Documents
                    </Button>
                  </div>
                )}
                {statusFilter !== 'all' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setStatusFilter('all')}
                    className="border-emerald-500/30 text-emerald-400"
                  >
                    View All Entities
                  </Button>
                )}
              </div>
            ) : (
              <div>
                {filteredEntities.map((entity) => {
                  const Icon = getEntityIcon(entity.entity_type);
                  const doc = documents.find(d => d.id === entity.document_id);

                  return (
                    <div key={entity.id} className="border-b border-[#2d3748] last:border-0 p-4 hover:bg-[#1a2128]">
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer shrink-0 mt-1 ${
                            selectedEntities.includes(entity.id)
                              ? 'bg-emerald-500 border-emerald-500'
                              : 'border-[#2d3748] hover:border-emerald-500/50'
                          }`}
                          onClick={() => toggleSelection(entity.id)}
                        >
                          {selectedEntities.includes(entity.id) && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </div>
                        <Icon className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <div className="flex-1">
                              <h3 className="font-semibold text-white">{entity.value}</h3>
                              <p className="text-xs text-gray-500 mt-1">
                                From: {doc?.title || 'Unknown document'}
                              </p>
                              <div className="mt-2 max-w-xs">
                                <FuzzyMatchScoreBar score={entity.confidence} size="sm" />
                              </div>
                            </div>
                            <div className="shrink-0">
                              {getStatusBadge(entity.link_status)}
                            </div>
                          </div>

                          {entity.context && (
                            <div className="p-3 bg-[#0a0e14] rounded text-xs text-gray-400 mb-3 italic">
                              "...{entity.context}..."
                            </div>
                          )}

                          {/* AI Match Suggestions */}
                          {entity.match_candidates?.length > 0 && entity.link_status === 'pending_review' && (
                            <div className="mb-3">
                              <AIMatchSuggestions 
                                entity={entity}
                                onAccepted={() => {
                                  // Refresh entities
                                }}
                                onRejected={(data) => {
                                  // Handle rejection
                                  if (data.action === 'rejected_all') {
                                    // All suggestions rejected
                                  }
                                }}
                              />
                            </div>
                          )}

                          {/* Match Candidates (read-only view for approved/auto-linked) */}
                          {entity.match_candidates?.length > 0 && entity.link_status !== 'pending_review' && (
                            <div className="space-y-2 mb-3">
                              <p className="text-xs font-semibold text-gray-400">
                                {entity.match_candidates.length} potential match{entity.match_candidates.length !== 1 ? 'es' : ''}:
                              </p>
                              {entity.match_candidates.map((candidate, idx) => (
                                <div 
                                  key={idx}
                                  className="p-3 bg-[#0a0e14] rounded border border-[#2d3748]"
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex-1">
                                      <p className="text-sm text-white font-medium">{candidate.entity_name}</p>
                                      <p className="text-xs text-gray-500">
                                        {candidate.entity_type} • {candidate.match_reason}
                                      </p>
                                    </div>
                                  </div>
                                  <FuzzyMatchScoreBar score={candidate.match_score} size="sm" />
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Linked Entity Display */}
                          {entity.linked_to_id && (
                            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded">
                              <p className="text-sm text-emerald-400">
                                <LinkIcon className="w-3 h-3 inline mr-1" />
                                Linked to {entity.linked_to_type}: {entity.linked_to_id}
                                {entity.auto_linked && <span className="ml-2 text-xs">(Auto-linked)</span>}
                              </p>
                            </div>
                          )}

                          {/* Actions */}
                          {entity.link_status === 'pending_review' && (
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setManualLinkDialog(entity)}
                                className="border-blue-500/30 text-blue-400"
                              >
                                <LinkIcon className="w-4 h-4 mr-1" />
                                Manual Link
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditDialog(entity)}
                                className="border-purple-500/30 text-purple-400"
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Edit Value
                              </Button>
                              {entity.entity_type === 'person' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setCreateEntityDialog(entity)}
                                  className="border-emerald-500/30 text-emerald-400"
                                >
                                  <UserPlus className="w-4 h-4 mr-1" />
                                  Create Participant
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => rejectLinkMutation.mutate(entity.id)}
                                className="border-red-500/30 text-red-400"
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </div>
                          )}

                          {entity.reviewed_by && entity.reviewed_at && (
                            <p className="text-xs text-gray-500 mt-2">
                              Reviewed by {entity.reviewed_by} on {format(new Date(entity.reviewed_at), 'MMM d, yyyy')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Manual Link Dialog */}
        {manualLinkDialog && (
          <ManualLinkDialog
            entity={manualLinkDialog}
            participants={participants}
            staff={staff}
            properties={properties}
            providers={providers}
            contacts={contacts}
            onClose={() => setManualLinkDialog(null)}
            onLink={(linkedToType, linkedToId) => {
              approveLinkMutation.mutate({
                entityId: manualLinkDialog.id,
                linkedToType,
                linkedToId
              });
              setManualLinkDialog(null);
            }}
          />
        )}

        {/* Edit Entity Dialog */}
        {editDialog && (
          <EditEntityDialog
            entity={editDialog}
            onClose={() => setEditDialog(null)}
            onSave={(value, normalizedValue) => {
              updateEntityMutation.mutate({
                entityId: editDialog.id,
                value,
                normalizedValue
              });
            }}
          />
        )}

        {/* Create Entity Dialog */}
        {createEntityDialog && (
          <CreateParticipantDialog
            entity={createEntityDialog}
            onClose={() => setCreateEntityDialog(null)}
            user={user}
            onCreated={() => {
              queryClient.invalidateQueries({ queryKey: ['participants'] });
              setCreateEntityDialog(null);
              toast.success('Participant created successfully');
            }}
          />
        )}

        <CustomEntityManager
          isOpen={customEntityManagerOpen}
          onClose={() => setCustomEntityManagerOpen(false)}
        />

        <AutoLinkSettings
          isOpen={autoLinkSettingsOpen}
          onClose={() => setAutoLinkSettingsOpen(false)}
        />
      </div>
    </div>
  );
}

// Manual Link Dialog Component
function ManualLinkDialog({ entity, participants, staff, properties, providers, contacts, onClose, onLink }) {
  const queryClient = useQueryClient();
  const { data: customEntities = [] } = useQuery({
    queryKey: ['custom-entities'],
    queryFn: () => dataClient.entities.CustomEntity.list(),
    initialData: []
  });
  const { data: generalContacts = [] } = useQuery({
    queryKey: ['general-contacts'],
    queryFn: () => dataClient.entities.Contact.list(),
    initialData: []
  });
  
  const [entityType, setEntityType] = useState('Participant');
  const [entityId, setEntityId] = useState('');

  const getEntityOptions = () => {
    if (entityType === 'Participant') {
      return participants.map(p => ({
        value: p.id,
        label: `${p.first_name} ${p.last_name} ${p.ndis_number ? `(NDIS: ${p.ndis_number})` : ''}`
      }));
    }
    if (entityType === 'Staff') {
      return staff.map(s => ({
        value: s.id,
        label: s.staff_name || s.email
      }));
    }
    if (entityType === 'Property') {
      return properties.map(p => ({
        value: p.id,
        label: p.name || p.address || `Property ${p.id}`
      }));
    }
    if (entityType === 'ServiceProvider') {
      return providers.map(p => ({
        value: p.id,
        label: `${p.provider_name}${p.abn ? ` (${p.abn})` : ''}`
      }));
    }
    if (entityType === 'ParticipantContact') {
      return contacts.map(c => ({
        value: c.id,
        label: `${c.name}${c.relationship ? ` (${c.relationship})` : ''}`
      }));
    }
    if (entityType === 'Contact') {
      return generalContacts.map(c => ({
        value: c.id,
        label: `${c.first_name} ${c.last_name}${c.contact_type ? ` (${c.contact_type})` : ''}`
      }));
    }
    if (entityType === 'CustomEntity') {
      return customEntities.map(c => ({
        value: c.id,
        label: `${c.display_name} (${c.type_name})`
      }));
    }
    return [];
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-md">
        <DialogHeader>
          <DialogTitle>Manually Link Entity</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-400 mb-2">Entity Value:</p>
            <p className="font-semibold text-white">{entity.value}</p>
          </div>

          <MobileSelect
            label="Link To Type"
            value={entityType}
            onChange={(value) => {
              setEntityType(value);
              setEntityId('');
            }}
            options={[
              { value: 'Participant', label: 'Participant' },
              { value: 'Contact', label: 'Contact' },
              { value: 'Staff', label: 'Staff' },
              { value: 'Property', label: 'Property' },
              { value: 'ServiceProvider', label: 'Service Provider' },
              { value: 'ParticipantContact', label: 'Participant Contact (Legacy)' },
              { value: 'CustomEntity', label: 'Custom Entity' }
            ]}
          />

          <MobileSelect
            label="Select Entity"
            value={entityId}
            onChange={setEntityId}
            options={getEntityOptions()}
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              onClick={() => entityId && onLink(entityType, entityId)}
              disabled={!entityId}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <LinkIcon className="w-4 h-4 mr-1" />
              Link Entity
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Edit Entity Dialog Component
function EditEntityDialog({ entity, onClose, onSave }) {
  const [value, setValue] = useState(entity.value);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Entity Value</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-2">Entity Value:</label>
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          {entity.context && (
            <div>
              <label className="text-sm text-gray-400 block mb-2">Context:</label>
              <p className="text-xs text-gray-500 p-3 bg-[#0a0e14] rounded italic">
                "...{entity.context}..."
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              onClick={() => onSave(value, value.toLowerCase().trim())}
              disabled={!value.trim()}
              className="bg-purple-500 hover:bg-purple-600"
            >
              <Edit className="w-4 h-4 mr-1" />
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Create Participant Dialog Component
function CreateParticipantDialog({ entity, onClose, onCreated, user }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    ndis_number: entity.entity_type === 'ndis_number' ? entity.value : '',
    email: entity.entity_type === 'email' ? entity.value : '',
    mobile_phone: entity.entity_type === 'phone' ? entity.value : '',
    status: 'active',
    care_level: 'medium'
  });

  // Parse name if entity is a person
  React.useEffect(() => {
    if (entity.entity_type === 'person') {
      const parts = entity.value.split(' ');
      if (parts.length >= 2) {
        setFormData(prev => ({
          ...prev,
          first_name: parts[0],
          last_name: parts.slice(1).join(' ')
        }));
      } else {
        setFormData(prev => ({ ...prev, first_name: entity.value }));
      }
    }
  }, [entity]);

  const createMutation = useMutation({
    mutationFn: async () => {
      const participant = await dataClient.entities.Participant.create(formData);
      // Link the entity to the newly created participant
      await dataClient.entities.ExtractedEntity.update(entity.id, {
        linked_to_type: 'Participant',
        linked_to_id: participant.id,
        link_status: 'approved',
        reviewed_by: user?.email,
        reviewed_at: new Date().toISOString()
      });
      return participant;
    },
    onSuccess: onCreated
  });

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Participant</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 block mb-2">First Name *</label>
              <Input
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-2">Last Name *</label>
              <Input
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                className="bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">NDIS Number</label>
            <Input
              value={formData.ndis_number}
              onChange={(e) => setFormData({ ...formData, ndis_number: e.target.value })}
              placeholder="9-digit NDIS number"
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 block mb-2">Email</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-2">Mobile Phone</label>
              <Input
                value={formData.mobile_phone}
                onChange={(e) => setFormData({ ...formData, mobile_phone: e.target.value })}
                className="bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <MobileSelect
              label="Status"
              value={formData.status}
              onChange={(value) => setFormData({ ...formData, status: value })}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'discharged', label: 'Discharged' },
                { value: 'on_hold', label: 'On Hold' }
              ]}
            />

            <MobileSelect
              label="Care Level"
              value={formData.care_level}
              onChange={(value) => setFormData({ ...formData, care_level: value })}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'intensive', label: 'Intensive' }
              ]}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={!formData.first_name || !formData.last_name || createMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {createMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4 mr-1" />
              )}
              Create & Link
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
