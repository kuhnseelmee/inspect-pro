import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Play, FileText } from 'lucide-react';
import { toast } from 'sonner';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function RunAuditDialog({ isOpen, onClose, checklists }) {
  const [auditName, setAuditName] = useState('');
  const [selectedChecklist, setSelectedChecklist] = useState('');
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [documentFilter, setDocumentFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: documents = [] } = useQuery({
    queryKey: ['documents-for-audit'],
    queryFn: () => dataClient.entities.Document.list('-created_date', 500),
    initialData: [],
    enabled: isOpen
  });

  const createAuditMutation = useMutation({
    mutationFn: async (auditData) => {
      const audit = await dataClient.entities.ComplianceAudit.create(auditData);
      await dataClient.functions.invoke('runComplianceAudit', { audit_id: audit.id });
      return audit;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance-audits'] });
      toast.success('Compliance audit started successfully');
      handleClose();
    },
    onError: (error) => {
      toast.error('Failed to start audit: ' + error.message);
    }
  });

  const handleClose = () => {
    setAuditName('');
    setSelectedChecklist('');
    setSelectedDocuments([]);
    setDocumentFilter('all');
    onClose();
  };

  const handleSubmit = () => {
    if (!auditName || !selectedChecklist || selectedDocuments.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    createAuditMutation.mutate({
      audit_name: auditName,
      checklist_id: selectedChecklist,
      audit_scope: {
        document_ids: selectedDocuments,
        document_types: documentFilter !== 'all' ? [documentFilter] : []
      }
    });
  };

  const handleToggleDocument = (docId) => {
    setSelectedDocuments(prev =>
      prev.includes(docId) ? prev.filter(id => id !== docId) : [...prev, docId]
    );
  };

  const handleSelectAll = () => {
    const filtered = getFilteredDocuments();
    setSelectedDocuments(filtered.map(d => d.id));
  };

  const getFilteredDocuments = () => {
    if (documentFilter === 'all') return documents;
    return documents.filter(d => d.document_type === documentFilter);
  };

  const filteredDocs = getFilteredDocuments();

  return (
    <MobileDialog isOpen={isOpen} onClose={handleClose} title="Run Compliance Audit">
      <div className="space-y-4">
        <div>
          <Label className="text-gray-300">Audit Name</Label>
          <Input
            value={auditName}
            onChange={(e) => setAuditName(e.target.value)}
            placeholder="e.g., Q4 2024 Compliance Review"
            className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
          />
        </div>

        <div>
          <Label className="text-gray-300">Compliance Checklist</Label>
          <select
            value={selectedChecklist}
            onChange={(e) => setSelectedChecklist(e.target.value)}
            className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white mt-1"
          >
            <option value="">Select checklist...</option>
            {checklists.map(checklist => (
              <option key={checklist.id} value={checklist.id}>
                {checklist.checklist_name} ({checklist.checklist_type})
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label className="text-gray-300">Filter Documents</Label>
          <select
            value={documentFilter}
            onChange={(e) => setDocumentFilter(e.target.value)}
            className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white mt-1"
          >
            <option value="all">All Document Types</option>
            <option value="contract">Contracts</option>
            <option value="certification">Certifications</option>
            <option value="license">Licenses</option>
            <option value="policy">Policies</option>
            <option value="compliance">Compliance Documents</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-gray-300">
              Select Documents ({selectedDocuments.length} selected)
            </Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSelectAll}
              className="text-emerald-500 hover:text-emerald-400"
            >
              Select All ({filteredDocs.length})
            </Button>
          </div>
          <div className="max-h-64 overflow-y-auto space-y-2 bg-[#0a0e14] p-3 rounded-lg border border-[#2d3748]">
            {filteredDocs.map(doc => (
              <div
                key={doc.id}
                onClick={() => handleToggleDocument(doc.id)}
                className={`p-3 rounded-lg cursor-pointer transition-all ${
                  selectedDocuments.includes(doc.id)
                    ? 'bg-emerald-500/20 border-2 border-emerald-500'
                    : 'bg-[#1a2128] border-2 border-[#2d3748] hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div className={`w-5 h-5 rounded border-2 mt-0.5 flex items-center justify-center ${
                    selectedDocuments.includes(doc.id)
                      ? 'bg-emerald-500 border-emerald-500'
                      : 'border-[#2d3748]'
                  }`}>
                    {selectedDocuments.includes(doc.id) && (
                      <FileText className="w-3 h-3 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{doc.title}</p>
                    <Badge className="bg-blue-500/20 text-blue-500 text-xs mt-1">
                      {doc.document_type}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-4">
          <Button
            onClick={handleClose}
            variant="outline"
            className="flex-1 border-[#2d3748] text-gray-400"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createAuditMutation.isPending || !auditName || !selectedChecklist || selectedDocuments.length === 0}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
          >
            <Play className="w-4 h-4 mr-2" />
            {createAuditMutation.isPending ? 'Starting...' : 'Start Audit'}
          </Button>
        </div>
      </div>
    </MobileDialog>
  );
}