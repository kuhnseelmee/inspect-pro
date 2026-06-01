import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  FileText,
  ClipboardList,
  Calendar,
  Filter,
  Search,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import WorkOrderDraftCard from './WorkOrderDraftCard';
import DraftReviewDialog from './DraftReviewDialog';

const sourceTypeLabels = {
  inspection: { label: 'Inspection', icon: ClipboardList, color: 'text-blue-600' },
  document: { label: 'Document', icon: FileText, color: 'text-green-600' },
  maintenance_schedule: { label: 'Maintenance', icon: Calendar, color: 'text-purple-600' }
};

const statusConfig = {
  pending: { label: 'Pending Review', icon: Clock, variant: 'default' },
  approved: { label: 'Approved', icon: CheckCircle2, variant: 'success' },
  rejected: { label: 'Rejected', icon: XCircle, variant: 'destructive' },
  merged: { label: 'Created', icon: CheckCircle2, variant: 'secondary' }
};

export default function WorkOrderDraftsList() {
  const [selectedDraft, setSelectedDraft] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [sourceFilter, setSourceFilter] = useState('all');

  // Fetch work order drafts
  const { data: drafts, isLoading, error, refetch } = useQuery({
    queryKey: ['work-order-drafts', statusFilter, sourceFilter],
    queryFn: async () => {
      let query = dataClient
        .from('work_order_drafts')
        .select('*')
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      if (sourceFilter !== 'all') {
        query = query.eq('source_type', sourceFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }
  });

  // Filter drafts by search query
  const filteredDrafts = React.useMemo(() => {
    if (!drafts) return [];
    if (!searchQuery) return drafts;

    const query = searchQuery.toLowerCase();
    return drafts.filter(draft => {
      const title = draft.draft_data?.title?.toLowerCase() || '';
      const description = draft.draft_data?.description?.toLowerCase() || '';
      const category = draft.draft_data?.category?.toLowerCase() || '';
      return title.includes(query) || description.includes(query) || category.includes(query);
    });
  }, [drafts, searchQuery]);

  const handleReviewComplete = () => {
    setSelectedDraft(null);
    refetch();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Clock className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p className="text-muted-foreground">Loading drafts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <p>Error loading drafts: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const pendingCount = drafts?.filter(d => d.status === 'pending').length || 0;

  return (
    <>
      <div className="space-y-4">
        {/* Header with stats */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Work Order Drafts</h2>
            <p className="text-muted-foreground">
              AI-generated work orders pending review
            </p>
          </div>
          {pendingCount > 0 && (
            <Badge variant="default" className="text-sm">
              {pendingCount} pending review
            </Badge>
          )}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search drafts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Status filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="merged">Created</SelectItem>
                </SelectContent>
              </Select>

              {/* Source filter */}
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="inspection">Inspection</SelectItem>
                  <SelectItem value="document">Document</SelectItem>
                  <SelectItem value="maintenance_schedule">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Drafts list */}
        {filteredDrafts.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No drafts found</h3>
                <p className="text-muted-foreground">
                  {searchQuery
                    ? 'Try adjusting your search or filters'
                    : 'Work order drafts will appear here when generated by AI'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredDrafts.map((draft) => (
              <WorkOrderDraftCard
                key={draft.id}
                draft={draft}
                onReview={() => setSelectedDraft(draft)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Review dialog */}
      {selectedDraft && (
        <DraftReviewDialog
          isOpen={!!selectedDraft}
          onClose={() => setSelectedDraft(null)}
          draft={selectedDraft}
          onComplete={handleReviewComplete}
        />
      )}
    </>
  );
}
