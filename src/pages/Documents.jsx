import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin } from '@/components/utils/permissions';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  FileText,
  Search,
  Upload,
  Download,
  Eye,
  Trash2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Share2,
  FileCheck2,
  History,
  Files,
  Sparkles,
  RefreshCw,
  MessageSquare,
  Scale,
  GitCompare,
  Check,
  ChevronRight,
  Tag,
  Settings,
  TrendingUp,
  X
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { toast } from 'sonner';
import AIDocumentSuggestions from '@/components/documents/AIDocumentSuggestions';
import { motion, AnimatePresence } from 'framer-motion';
import DocumentUploadDialog from '@/components/documents/DocumentUploadDialog';
import BulkDocumentUploadDialog from '@/components/documents/BulkDocumentUploadDialog';
import DocumentExtractionDialog from '@/components/documents/DocumentExtractionDialog';
import DocumentShareDialog from '@/components/documents/DocumentShareDialog';
import DocumentVersionHistory from '@/components/documents/DocumentVersionHistory';
import AIDocumentAnalysis from '@/components/documents/AIDocumentAnalysis';
import AIDocumentSearch from '@/components/documents/AIDocumentSearch';
import DocumentQandA from '@/components/rag/DocumentQandA';
import RAGProcessButton from '@/components/rag/RAGProcessButton';
import MultiModalDataDisplay from '@/components/rag/MultiModalDataDisplay';
import ContractAnalysisDialog from '@/components/documents/ContractAnalysisDialog';
import DocumentComparisonDialog from '@/components/documents/DocumentComparisonDialog';
import BulkActionsToolbar from '@/components/documents/BulkActionsToolbar';
import TagManagementDialog from '@/components/documents/TagManagementDialog';
import WelcomePackExtractButton from '@/components/documents/WelcomePackExtractButton';
import ReprocessDocumentsDialog from '@/components/documents/ReprocessDocumentsDialog';
import MultiDocumentQnA from '@/components/rag/MultiDocumentQnA';
import DocumentAISettings from '@/components/documents/DocumentAISettings';
import AIQuickActions from '@/components/documents/AIQuickActions';
import AIFeatureGuide from '@/components/documents/AIFeatureGuide';

export default function Documents() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [expiryFilter, setExpiryFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [bulkUploadDialogOpen, setBulkUploadDialogOpen] = useState(false);
  const [extractionDialog, setExtractionDialog] = useState(null);
  const [shareDialog, setShareDialog] = useState(null);
  const [versionHistoryDialog, setVersionHistoryDialog] = useState(null);
  const [aiSearchExpanded, setAiSearchExpanded] = useState(false);
  const [selectedDocForAnalysis, setSelectedDocForAnalysis] = useState(null);
  const [qnaDialog, setQnaDialog] = useState(null);
  const [contractAnalysisDialog, setContractAnalysisDialog] = useState(null);
  const [comparisonDocuments, setComparisonDocuments] = useState({ current: null, previous: null });
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [expandedDocIds, setExpandedDocIds] = useState([]);
  const [tagManagementOpen, setTagManagementOpen] = useState(false);
  const [reprocessDialogOpen, setReprocessDialogOpen] = useState(false);
  const [multiDocQnAOpen, setMultiDocQnAOpen] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [showAIGuide, setShowAIGuide] = useState(false);

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['all-documents'],
    queryFn: () => dataClient.entities.Document.list('-uploaded_at'),
    initialData: [],
    staleTime: 60000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: [],
    staleTime: 300000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const { data: workOrders = [] } = useQuery({
    queryKey: ['work-orders'],
    queryFn: () => dataClient.entities.WorkOrder.list(),
    initialData: [],
    staleTime: 300000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: () => dataClient.entities.Staff.list(),
    initialData: [],
    staleTime: 300000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.Document.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
      toast.success('Document deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete document: ' + error.message);
    },
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: async ({ docIds, updateData }) => {
      await Promise.all(
        docIds.map(id => dataClient.entities.Document.update(id, updateData))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
      setSelectedDocIds([]);
      toast.success('Documents updated successfully');
    },
    onError: (error) => {
      toast.error('Bulk update failed: ' + error.message);
    }
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (docIds) => {
      await Promise.all(docIds.map(id => dataClient.entities.Document.delete(id)));
    },
    onSuccess: (_, docIds) => {
      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
      setSelectedDocIds([]);
      toast.success(`${docIds.length} document${docIds.length !== 1 ? 's' : ''} deleted`);
    },
    onError: (error) => {
      toast.error('Bulk delete failed: ' + error.message);
    }
  });

  const bulkRAGMutation = useMutation({
    mutationFn: async (docIds) => {
      const docs = documents.filter(d => docIds.includes(d.id));
      const results = [];

      // Process sequentially with delays to avoid rate limiting
      for (const doc of docs) {
        try {
          await dataClient.functions.invoke('invokeRAG', {
            action: 'ingest',
            document_id: doc.id,
            file_url: doc.file_url,
            file_name: doc.file_name,
            document_meta: {
              title: doc.title,
              document_type: doc.document_type,
              uploaded_by: doc.uploaded_by,
              created_date: doc.created_date || doc.uploaded_at,
              related_entity_type: doc.related_entity_type,
              related_entity_id: doc.related_entity_id,
            },
          });
          results.push({ id: doc.id, success: true });

          // Wait 2 seconds between each document to avoid rate limits
          if (docs.indexOf(doc) < docs.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 2000));
          }
        } catch (error) {
          results.push({ id: doc.id, success: false, error: error.message });
        }
      }

      return results;
    },
    onSuccess: (results, docIds) => {
      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
      setSelectedDocIds([]);
      const successful = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;

      if (failed === 0) {
        toast.success(`RAG processing started for ${successful} document${successful !== 1 ? 's' : ''}`);
      } else {
        toast.warning(`Processed ${successful} documents, ${failed} failed`);
      }
    },
    onError: (error) => {
      toast.error('Bulk RAG processing failed: ' + error.message);
    }
  });

  const handleDelete = (doc) => {
    if (confirm(`Delete "${doc.title}"?`)) {
      deleteMutation.mutate(doc.id);
    }
  };

  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate) return null;
    try {
      const expiry = new Date(expiryDate);
      if (isNaN(expiry.getTime())) return null;
      const days = differenceInDays(expiry, new Date());
      if (days < 0) return { label: 'Expired', color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertTriangle };
      if (days <= 7) return { label: 'Expires Soon', color: 'text-orange-500', bg: 'bg-orange-500/10', icon: Clock };
      if (days <= 30) return { label: 'Expiring', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Clock };
      return { label: 'Valid', color: 'text-green-500', bg: 'bg-green-500/10', icon: CheckCircle2 };
    } catch (error) {
      console.debug('Failed to parse expiry date', error);
      return null;
    }
  };

  const getFileIcon = (fileType) => {
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('image')) return '🖼️';
    if (fileType?.includes('word') || fileType?.includes('document')) return '📝';
    if (fileType?.includes('excel') || fileType?.includes('sheet')) return '📊';
    return '📁';
  };

  const getEntityName = (doc) => {
    if (doc.related_entity_type === 'Property') {
      const prop = properties.find(p => p.id === doc.related_entity_id);
      return prop?.name || prop?.address || 'Unknown Property';
    }
    if (doc.related_entity_type === 'WorkOrder') {
      const wo = workOrders.find(w => w.id === doc.related_entity_id);
      return wo?.work_order_number || wo?.title || 'Unknown Work Order';
    }
    if (doc.related_entity_type === 'Staff') {
      const s = staff.find(st => st.id === doc.related_entity_id);
      return s?.staff_name || 'Unknown Staff';
    }
    return doc.related_entity_type || 'Unknown';
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getEntityName(doc).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || doc.document_type === typeFilter;
    const matchesEntity = entityFilter === 'all' || doc.related_entity_type === entityFilter;

    let matchesExpiry = true;
    if (expiryFilter !== 'all') {
      const status = getExpiryStatus(doc.expiry_date);
      if (expiryFilter === 'expired') matchesExpiry = status?.label === 'Expired';
      if (expiryFilter === 'expiring') matchesExpiry = status?.label === 'Expiring' || status?.label === 'Expires Soon';
      if (expiryFilter === 'valid') matchesExpiry = status?.label === 'Valid' || !status;
    }

    return matchesSearch && matchesType && matchesEntity && matchesExpiry;
  });

  const typeColors = {
    welcome_pack: 'bg-purple-500/20 text-purple-400',
    service_agreement: 'bg-blue-500/20 text-blue-400',
    consent_form: 'bg-emerald-500/20 text-emerald-400',
    ndis_plan: 'bg-indigo-500/20 text-indigo-400',
    certification: 'bg-blue-500/20 text-blue-400',
    contract: 'bg-purple-500/20 text-purple-400',
    insurance: 'bg-green-500/20 text-green-400',
    identification: 'bg-amber-500/20 text-amber-400',
    license: 'bg-cyan-500/20 text-cyan-400',
    policy: 'bg-pink-500/20 text-pink-400',
    compliance: 'bg-red-500/20 text-red-400',
    other: 'bg-gray-500/20 text-gray-400',
  };

  const handleReanalyzeDocument = async (doc) => {
    try {
      await dataClient.functions.invoke('analyzeDocument', {
        document_id: doc.id,
        file_url: doc.file_url
      });
      toast.success('AI analysis started');
      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
    } catch (error) {
      toast.error('Failed to start analysis');
    }
  };

  const handleContractAnalysis = async (doc) => {
    try {
      toast.info('Starting deep contract analysis...');
      await dataClient.functions.invoke('analyzeContract', {
        document_id: doc.id,
        file_url: doc.file_url
      });
      toast.success('Contract analysis completed');
      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
      // Wait a moment for data to refresh, then show dialog
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['all-documents'] }).then(() => {
          const updatedDocs = queryClient.getQueryData(['all-documents']);
          const updatedDoc = updatedDocs?.find(d => d.id === doc.id);
          if (updatedDoc) {
            setContractAnalysisDialog(updatedDoc);
          }
        });
      }, 1000);
    } catch (error) {
      toast.error('Contract analysis failed: ' + error.message);
    }
  };

  const handleToggleSelection = (docId) => {
    setSelectedDocIds(prev =>
      prev.includes(docId)
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDocIds.length === filteredDocuments.length) {
      setSelectedDocIds([]);
    } else {
      setSelectedDocIds(filteredDocuments.map(d => d.id));
    }
  };

  const handleBulkTag = (docIds, tags) => {
    const docs = documents.filter(d => docIds.includes(d.id));
    const updates = docs.map(doc => {
      const existingTags = doc.tags || [];
      const uniqueTags = [...new Set([...existingTags, ...tags])];
      return { id: doc.id, tags: uniqueTags };
    });

    Promise.all(
      updates.map(u => dataClient.entities.Document.update(u.id, { tags: u.tags }))
    ).then(() => {
      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
      setSelectedDocIds([]);
      toast.success(`Tags added to ${docIds.length} document${docIds.length !== 1 ? 's' : ''}`);
    }).catch(error => {
      toast.error('Failed to add tags: ' + error.message);
    });
  };

  const handleBulkAccessLevel = (docIds, accessLevel) => {
    bulkUpdateMutation.mutate({
      docIds,
      updateData: { access_level: accessLevel }
    });
  };

  const handleBulkRAG = (docIds) => {
    bulkRAGMutation.mutate(docIds);
  };

  const handleBulkDelete = (docIds) => {
    bulkDeleteMutation.mutate(docIds);
  };

  const handleMultiDocQnA = () => {
    const selectedDocs = documents.filter(d => selectedDocIds.includes(d.id));
    if (selectedDocs.length === 0) {
      toast.error('Please select at least one document');
      return;
    }
    setMultiDocQnAOpen(true);
  };

  const toggleDocExpand = (docId) => {
    setExpandedDocIds(prev =>
      prev.includes(docId)
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const stats = {
    total: documents.length,
    expired: documents.filter(d => getExpiryStatus(d.expiry_date)?.label === 'Expired').length,
    expiring: documents.filter(d => {
      const status = getExpiryStatus(d.expiry_date);
      return status?.label === 'Expiring' || status?.label === 'Expires Soon';
    }).length,
    valid: documents.filter(d => {
      const status = getExpiryStatus(d.expiry_date);
      return status?.label === 'Valid';
    }).length,
    aiEnabled: documents.filter(d => d.ai_enabled).length
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Document Management</h1>
            <p className="text-gray-400">Centralized document storage and AI-powered extraction</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setUploadDialogOpen(true)}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>
            {isAdmin(user) && (
              <>
                <Button
                  onClick={() => setBulkUploadDialogOpen(true)}
                  variant="outline"
                  className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                >
                  <Files className="w-4 h-4 mr-2" />
                  Bulk Upload
                </Button>
                <Button
                  onClick={() => setTagManagementOpen(true)}
                  variant="outline"
                  className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                >
                  <Tag className="w-4 h-4 mr-2" />
                  Manage Tags
                </Button>
                <Button
                  onClick={() => setReprocessDialogOpen(true)}
                  variant="outline"
                  className="border-indigo-500/50 text-indigo-400 hover:bg-indigo-500/10"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Batch Analysis
                </Button>
                <Button
                  onClick={() => setAiSettingsOpen(true)}
                  variant="outline"
                  className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  AI Settings
                </Button>
              </>
            )}
          </div>
        </div>

        {/* AI Feature Guide */}
        {showAIGuide && (
          <AIFeatureGuide
            onClose={() => setShowAIGuide(false)}
            onOpenSettings={() => {
              setShowAIGuide(false);
              setAiSettingsOpen(true);
            }}
            onStartBatchAnalysis={() => {
              setShowAIGuide(false);
              setReprocessDialogOpen(true);
            }}
          />
        )}

        {/* AI Quick Actions */}
        <AIQuickActions
          aiAnalyzedCount={stats.aiEnabled}
          totalCount={stats.total}
          onOpenSettings={() => setAiSettingsOpen(true)}
          onBatchAnalyze={() => setReprocessDialogOpen(true)}
          onAISearch={() => setAiSearchExpanded(!aiSearchExpanded)}
          onShowGuide={() => setShowAIGuide(!showAIGuide)}
        />

        {/* AI Search */}
        {aiSearchExpanded && (
          <AIDocumentSearch
            onDocumentSelect={(doc) => {
              setSelectedDocForAnalysis(doc);
              setAiSearchExpanded(false);
            }}
          />
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Total Documents</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-xs text-gray-400">Expired</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.expired}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-gray-400">Expiring Soon</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.expiring}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-xs text-gray-400">Valid</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.valid}</p>
            </CardContent>
          </Card>

          <Card
            className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30 cursor-pointer hover:border-purple-500/50 transition-all"
            onClick={() => setAiSearchExpanded(!aiSearchExpanded)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-purple-400">AI Analyzed</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.aiEnabled}</p>
            </CardContent>
          </Card>
        </div>

        {/* AI Search */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setAiSearchExpanded(!aiSearchExpanded)}
            variant="outline"
            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            AI Search ({stats.aiEnabled} analyzed)
          </Button>
        </div>

        {aiSearchExpanded && (
          <AIDocumentSearch
            onDocumentSelect={(doc) => {
              setSelectedDocForAnalysis(doc);
              setAiSearchExpanded(false);
            }}
          />
        )}

        {/* Filters */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue placeholder="Document Type" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="welcome_pack">Welcome Pack</SelectItem>
                  <SelectItem value="service_agreement">Service Agreement</SelectItem>
                  <SelectItem value="consent_form">Consent Form</SelectItem>
                  <SelectItem value="ndis_plan">NDIS Plan</SelectItem>
                  <SelectItem value="certification">Certification</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="insurance">Insurance</SelectItem>
                  <SelectItem value="identification">Identification</SelectItem>
                  <SelectItem value="license">License</SelectItem>
                  <SelectItem value="policy">Policy</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>

              <Select value={expiryFilter} onValueChange={setExpiryFilter}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue placeholder="Expiry Status" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="all">All Documents</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="expiring">Expiring Soon</SelectItem>
                  <SelectItem value="valid">Valid</SelectItem>
                </SelectContent>
              </Select>

              <Select value={entityFilter} onValueChange={setEntityFilter}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue placeholder="Entity Type" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="all">All Entities</SelectItem>
                  <SelectItem value="Property">Properties</SelectItem>
                  <SelectItem value="WorkOrder">Work Orders</SelectItem>
                  <SelectItem value="Staff">Staff</SelectItem>
                  <SelectItem value="Contract">Contracts</SelectItem>
                  <SelectItem value="Inspection">Inspections</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Documents List */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white">
                Documents ({filteredDocuments.length})
              </CardTitle>
              {filteredDocuments.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSelectAll}
                  className="text-emerald-400 hover:text-emerald-300"
                >
                  <Check className="w-4 h-4 mr-1" />
                  {selectedDocIds.length === filteredDocuments.length ? 'Deselect All' : 'Select All'}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="p-8 text-center">
                <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">No documents found</p>
                <Button
                  onClick={() => setUploadDialogOpen(true)}
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-500"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload First Document
                </Button>
              </div>
            ) : (
              <div>
                {filteredDocuments.map((doc) => {
                  const expiryStatus = getExpiryStatus(doc.expiry_date);
                  const StatusIcon = expiryStatus?.icon;
                  const isExpanded = expandedDocIds.includes(doc.id);

                  return (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-b border-[#2d3748] last:border-0"
                    >
                      <div className="p-4 hover:bg-[#1a2128] transition-colors">
                        <div className="flex items-start gap-4">
                          <div
                            className={`w-6 h-6 rounded border-2 flex items-center justify-center cursor-pointer shrink-0 mt-1 ${selectedDocIds.includes(doc.id)
                              ? 'bg-emerald-500 border-emerald-500'
                              : 'border-[#2d3748] hover:border-emerald-500/50'
                              }`}
                            onClick={() => handleToggleSelection(doc.id)}
                          >
                            {selectedDocIds.includes(doc.id) && (
                              <Check className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div className="text-3xl">{getFileIcon(doc.file_type)}</div>

                          <div className="flex-1 min-w-0">
                            <div
                              className="flex items-start justify-between gap-4 mb-2 cursor-pointer"
                              onClick={() => toggleDocExpand(doc.id)}
                            >
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-white truncate hover:text-emerald-400 transition-colors">
                                  {doc.title}
                                </h3>
                                <p className="text-sm text-gray-400 truncate">
                                  {doc.description || 'No description'}
                                </p>
                              </div>
                              <motion.div
                                animate={{ rotate: isExpanded ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                                className="shrink-0"
                              >
                                <ChevronRight className="w-5 h-5 text-gray-500" />
                              </motion.div>
                            </div>

                            <div className="flex flex-wrap gap-2 mb-3">
                              <Badge className={typeColors[doc.document_type] || typeColors.other}>
                                {doc.document_type}
                              </Badge>
                              <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                                {doc.related_entity_type}: {getEntityName(doc)}
                              </Badge>
                              {expiryStatus && (
                                <Badge className={`${expiryStatus.bg} ${expiryStatus.color} flex items-center gap-1`}>
                                  <StatusIcon className="w-3 h-3" />
                                  {expiryStatus.label}
                                </Badge>
                              )}
                              {doc.verified && (
                                <Badge className="bg-blue-500/20 text-blue-400">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                              {doc.version > 1 && (
                                <Badge variant="outline" className="border-purple-500/30 text-purple-400">
                                  v{doc.version}
                                </Badge>
                              )}
                              {doc.ai_enabled && (
                                <Badge className="bg-purple-500/20 text-purple-400">
                                  <Sparkles className="w-3 h-3 mr-1" />
                                  AI Analyzed
                                </Badge>
                              )}
                              {doc.ai_analysis?.potential_issues?.length > 0 && (
                                <Badge className="bg-red-500/20 text-red-400">
                                  {doc.ai_analysis.potential_issues.length} Issue{doc.ai_analysis.potential_issues.length !== 1 ? 's' : ''}
                                </Badge>
                              )}
                              {doc.ai_analysis?.potential_issues?.length > 0 && (
                                <Badge className="bg-red-500/20 text-red-400">
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  {doc.ai_analysis.potential_issues.length} Issue{doc.ai_analysis.potential_issues.length !== 1 ? 's' : ''}
                                </Badge>
                              )}
                            </div>

                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                                  className="overflow-hidden"
                                >
                                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-3">
                                    {(doc.uploaded_at || doc.created_date) && (() => {
                                      try {
                                        const date = new Date(doc.uploaded_at || doc.created_date);
                                        if (!isNaN(date.getTime())) {
                                          return (
                                            <div className="flex items-center gap-1">
                                              <Calendar className="w-3 h-3" />
                                              <span>Uploaded {format(date, 'MMM d, yyyy')}</span>
                                            </div>
                                          );
                                        }
                                      } catch (error) {
                                        console.debug('Failed to format uploaded date', error);
                                      }
                                      return null;
                                    })()}
                                    {doc.expiry_date && (() => {
                                      try {
                                        const date = new Date(doc.expiry_date);
                                        if (!isNaN(date.getTime())) {
                                          return (
                                            <div className="flex items-center gap-1">
                                              <Clock className="w-3 h-3" />
                                              <span>Expires {format(date, 'MMM d, yyyy')}</span>
                                            </div>
                                          );
                                        }
                                      } catch (error) {
                                        console.debug('Failed to format expiry date', error);
                                      }
                                      return null;
                                    })()}
                                    {doc.uploaded_by && (
                                      <span>By: {doc.uploaded_by}</span>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap gap-2 mt-3">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => window.open(doc.file_url, '_blank')}
                                      className="text-blue-500 hover:text-blue-400"
                                    >
                                      <Eye className="w-4 h-4 mr-1" />
                                      View
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => {
                                        const a = document.createElement('a');
                                        a.href = doc.file_url;
                                        a.download = doc.file_name || 'document';
                                        a.click();
                                      }}
                                      className="text-emerald-500 hover:text-emerald-400"
                                    >
                                      <Download className="w-4 h-4 mr-1" />
                                      Download
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => setShareDialog(doc)}
                                      className="text-purple-500 hover:text-purple-400"
                                    >
                                      <Share2 className="w-4 h-4 mr-1" />
                                      Share
                                    </Button>
                                    {!doc.ai_enabled && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleReanalyzeDocument(doc)}
                                        className="text-purple-500 hover:text-purple-400"
                                      >
                                        <Sparkles className="w-4 h-4 mr-1" />
                                        Analyze with AI
                                      </Button>
                                    )}
                                    <WelcomePackExtractButton document={doc} />
                                    {doc.ai_enabled && (
                                      <>
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => handleReanalyzeDocument(doc)}
                                          className="text-purple-500 hover:text-purple-400"
                                        >
                                          <RefreshCw className="w-4 h-4 mr-1" />
                                          Re-analyze
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => setQnaDialog(doc)}
                                          className="text-emerald-500 hover:text-emerald-400"
                                        >
                                          <MessageSquare className="w-4 h-4 mr-1" />
                                          Ask AI
                                        </Button>
                                        {doc.document_type === 'contract' && (
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => doc.ai_analysis?.contract_analysis ?
                                              setContractAnalysisDialog(doc) :
                                              handleContractAnalysis(doc)
                                            }
                                            className="text-blue-500 hover:text-blue-400"
                                          >
                                            <Scale className="w-4 h-4 mr-1" />
                                            {doc.ai_analysis?.contract_analysis ? 'View' : 'Analyze'} Contract
                                          </Button>
                                        )}
                                      </>
                                    )}
                                    <div className="ml-auto">
                                      <RAGProcessButton
                                        document={doc}
                                        onProcessComplete={() => queryClient.invalidateQueries({ queryKey: ['all-documents'] })}
                                      />
                                    </div>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => setVersionHistoryDialog(doc)}
                                      className="text-amber-500 hover:text-amber-400"
                                    >
                                      <History className="w-4 h-4 mr-1" />
                                      History
                                    </Button>
                                    {doc.replaces_document_id && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                          const prevDoc = documents.find(d => d.id === doc.replaces_document_id);
                                          if (prevDoc) {
                                            setComparisonDocuments({ current: doc, previous: prevDoc });
                                          }
                                        }}
                                        className="text-cyan-500 hover:text-cyan-400"
                                      >
                                        <GitCompare className="w-4 h-4 mr-1" />
                                        Compare
                                      </Button>
                                    )}
                                    {isAdmin(user) && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleDelete(doc)}
                                        className="text-red-500 hover:text-red-400"
                                      >
                                        <Trash2 className="w-4 h-4 mr-1" />
                                        Delete
                                      </Button>
                                    )}
                                  </div>

                                  {/* AI Analysis Section */}
                                  {doc.ai_enabled && doc.ai_analysis && (
                                    <div className="mt-4 pt-4 border-t border-[#2d3748]">
                                      <AIDocumentAnalysis
                                        document={doc}
                                        onReanalyze={() => handleReanalyzeDocument(doc)}
                                      />
                                    </div>
                                  )}

                                  {/* RAG Multi-Modal Data */}
                                  {doc.ai_analysis?.extracted_multi_modal_data && (
                                    <div className="mt-4">
                                      <MultiModalDataDisplay
                                        extractedData={doc.ai_analysis.extracted_multi_modal_data}
                                      />
                                    </div>
                                  )}

                                  {/* RAG Semantic Summary */}
                                  {doc.ai_analysis?.semantic_summary && (
                                    <div className="mt-4 pt-4 border-t border-[#2d3748]">
                                      <Card className="bg-[#1a2128] border-emerald-500/30">
                                        <CardHeader>
                                          <CardTitle className="text-sm text-white flex items-center gap-2">
                                            <Sparkles className="w-4 h-4 text-emerald-500" />
                                            RAG Semantic Summary
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <p className="text-sm text-gray-300">{doc.ai_analysis.semantic_summary}</p>
                                        </CardContent>
                                      </Card>
                                    </div>
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DocumentUploadDialog
        isOpen={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
      />

      <BulkDocumentUploadDialog
        isOpen={bulkUploadDialogOpen}
        onClose={() => setBulkUploadDialogOpen(false)}
        relatedEntityType="Property"
        relatedEntityId={null}
      />

      {extractionDialog && (
        <DocumentExtractionDialog
          document={extractionDialog}
          isOpen={!!extractionDialog}
          onClose={() => setExtractionDialog(null)}
        />
      )}

      {shareDialog && (
        <DocumentShareDialog
          document={shareDialog}
          isOpen={!!shareDialog}
          onClose={() => setShareDialog(null)}
        />
      )}

      {versionHistoryDialog && (
        <DocumentVersionHistory
          document={versionHistoryDialog}
          isOpen={!!versionHistoryDialog}
          onClose={() => setVersionHistoryDialog(null)}
        />
      )}

      {qnaDialog && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="max-w-3xl w-full max-h-[80vh] overflow-y-auto">
            <div className="mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setQnaDialog(null)}
                className="text-gray-400 hover:text-white"
              >
                Close
              </Button>
            </div>
            <DocumentQandA
              documentId={qnaDialog.id}
              documentTitle={qnaDialog.title}
            />
          </div>
        </div>
      )}

      {contractAnalysisDialog && (
        <ContractAnalysisDialog
          document={contractAnalysisDialog}
          isOpen={!!contractAnalysisDialog}
          onClose={() => setContractAnalysisDialog(null)}
        />
      )}

      {comparisonDocuments.current && comparisonDocuments.previous && (
        <DocumentComparisonDialog
          isOpen={!!(comparisonDocuments.current && comparisonDocuments.previous)}
          onClose={() => setComparisonDocuments({ current: null, previous: null })}
          currentDocument={comparisonDocuments.current}
          previousDocument={comparisonDocuments.previous}
        />
      )}

      {selectedDocIds.length > 0 && (
        <BulkActionsToolbar
          selectedDocs={selectedDocIds}
          onClearSelection={() => setSelectedDocIds([])}
          onBulkTag={handleBulkTag}
          onBulkAccessLevel={handleBulkAccessLevel}
          onBulkRAG={handleBulkRAG}
          onBulkDelete={handleBulkDelete}
          onReprocess={() => setReprocessDialogOpen(true)}
          onMultiDocQnA={handleMultiDocQnA}
        />
      )}

      <TagManagementDialog
        isOpen={tagManagementOpen}
        onClose={() => setTagManagementOpen(false)}
      />

      <ReprocessDocumentsDialog
        isOpen={reprocessDialogOpen}
        onClose={() => setReprocessDialogOpen(false)}
        selectedDocuments={documents.filter(d => selectedDocIds.includes(d.id))}
      />

      <DocumentAISettings
        isOpen={aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
      />

      {multiDocQnAOpen && (
        <div className="fixed inset-0 bg-[#0a0e14] z-50">
          <div className="h-full flex flex-col">
            <div className="p-4 bg-[#151b23] border-b border-[#2d3748] flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Multi-Document Q&A ({selectedDocIds.length} documents)
              </h2>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setMultiDocQnAOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-hidden">
              <MultiDocumentQnA
                selectedDocuments={documents.filter(d => selectedDocIds.includes(d.id))}
                onClose={() => setMultiDocQnAOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
