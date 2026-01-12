import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare,
  Search,
  Pin,
  PinOff,
  Trash2,
  FileText,
  Calendar,
  Download,
  Eye,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import MultiDocumentQnA from '@/components/rag/MultiDocumentQnA';

export default function QASessions() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionDocuments, setSessionDocuments] = useState([]);

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['qa-sessions'],
    queryFn: () => dataClient.entities.QASession.list('-last_activity'),
    retry: 3
  });

  const { data: allDocuments = [] } = useQuery({
    queryKey: ['all-documents'],
    queryFn: () => dataClient.entities.Document.list(),
    retry: 3
  });

  const pinMutation = useMutation({
    mutationFn: ({ id, isPinned }) => 
      dataClient.entities.QASession.update(id, { is_pinned: !isPinned }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qa-sessions'] });
      toast.success('Session updated');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.QASession.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qa-sessions'] });
      toast.success('Session deleted');
      setSelectedSession(null);
    }
  });

  const handleViewSession = (session) => {
    const docs = allDocuments.filter(d => session.document_ids?.includes(d.id));
    setSessionDocuments(docs);
    setSelectedSession(session);
  };

  const handleExportSession = (session) => {
    const exportData = {
      session_name: session.session_name,
      documents: session.document_titles || [],
      conversation: session.conversation || [],
      created_date: session.created_date,
      exported_at: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.session_name.replace(/\s+/g, '-')}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Session exported');
  };

  const filteredSessions = sessions.filter(s =>
    s.session_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.document_titles?.some(title => title.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const pinnedSessions = filteredSessions.filter(s => s.is_pinned);
  const regularSessions = filteredSessions.filter(s => !s.is_pinned);

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Q&A Sessions</h1>
          <p className="text-gray-400">Saved multi-document question & answer sessions</p>
        </div>

        {/* Search */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search sessions..."
                className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pinned Sessions */}
        {pinnedSessions.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <Pin className="w-4 h-4 text-amber-500" />
              Pinned Sessions
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {pinnedSessions.map(session => (
                <SessionCard
                  key={session.id}
                  session={session}
                  onView={handleViewSession}
                  onPin={pinMutation.mutate}
                  onDelete={deleteMutation.mutate}
                  onExport={handleExportSession}
                />
              ))}
            </div>
          </div>
        )}

        {/* Regular Sessions */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-3">
            All Sessions ({regularSessions.length})
          </h2>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
            </div>
          ) : regularSessions.length === 0 ? (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardContent className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No saved sessions yet</p>
                <p className="text-sm text-gray-500 mt-2">
                  Start asking questions in the Documents page and save your sessions
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {regularSessions.map(session => (
                <SessionCard
                  key={session.id}
                  session={session}
                  onView={handleViewSession}
                  onPin={pinMutation.mutate}
                  onDelete={deleteMutation.mutate}
                  onExport={handleExportSession}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Session Viewer */}
      {selectedSession && (
        <div className="fixed inset-0 bg-[#0a0e14] z-50 overflow-y-auto">
          <div className="sticky top-0 bg-[#151b23] border-b border-[#2d3748] p-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">{selectedSession.session_name}</h2>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedSession(null)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="h-[calc(100vh-80px)]">
            <MultiDocumentQnA
              selectedDocuments={sessionDocuments}
              onClose={() => setSelectedSession(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function SessionCard({ session, onView, onPin, onDelete, onExport }) {
  return (
    <Card className="bg-[#151b23] border-[#2d3748] hover:border-purple-500/30 transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-white text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-purple-500" />
            {session.session_name}
          </CardTitle>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onPin({ id: session.id, isPinned: session.is_pinned })}
            className="p-1 h-auto"
          >
            {session.is_pinned ? (
              <Pin className="w-4 h-4 text-amber-500" />
            ) : (
              <PinOff className="w-4 h-4 text-gray-500" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          {format(new Date(session.last_activity || session.created_date), 'MMM d, yyyy')}
        </div>

        <div className="flex flex-wrap gap-1">
          {session.document_titles?.slice(0, 3).map((title, idx) => (
            <Badge key={idx} variant="outline" className="text-xs border-[#2d3748] text-gray-400">
              <FileText className="w-3 h-3 mr-1" />
              {title.length > 20 ? title.slice(0, 20) + '...' : title}
            </Badge>
          ))}
          {session.document_titles?.length > 3 && (
            <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
              +{session.document_titles.length - 3} more
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-purple-500/20 text-purple-400">
            {session.total_questions || 0} questions
          </Badge>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onView(session)}
            className="flex-1 border-purple-500/30 text-purple-400"
          >
            <Eye className="w-3 h-3 mr-1" />
            View
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onExport(session)}
            className="border-blue-500/30 text-blue-400"
          >
            <Download className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (confirm(`Delete session "${session.session_name}"?`)) {
                onDelete(session.id);
              }
            }}
            className="border-red-500/30 text-red-400"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}