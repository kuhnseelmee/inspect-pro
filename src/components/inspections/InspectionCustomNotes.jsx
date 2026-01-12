import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MessageSquarePlus, FileText, AlertCircle, FileEdit, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { getAuthAccountType, getAuthUserFullName, getAuthUserRole } from '@/utils/authUser';

export default function InspectionCustomNotes({ inspection, user }) {
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState('general');
  const queryClient = useQueryClient();
  const userRole = getAuthUserRole(user);
  const accountType = getAuthAccountType(user);
  const userName = getAuthUserFullName(user);
  const userEmail = user?.email || '';

  const addNoteMutation = useMutation({
    mutationFn: async () => {
      const customReportNotes = inspection.custom_report_notes || [];
      customReportNotes.push({
        content: newNote,
        created_by: userEmail,
        author_name: userName,
        created_at: new Date().toISOString(),
        note_type: noteType
      });

      return dataClient.entities.Inspection.update(inspection.id, {
        custom_report_notes: customReportNotes
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspection', inspection.id] });
      setNewNote('');
      setNoteType('general');
      toast.success('Note added to report');
    },
    onError: (error) => {
      toast.error('Failed to add note: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newNote.trim()) {
      toast.error('Please enter a note');
      return;
    }
    addNoteMutation.mutate();
  };

  const noteTypeConfig = {
    summary: { icon: FileText, color: 'bg-blue-500/20 text-blue-400', label: 'Summary' },
    clarification: { icon: AlertCircle, color: 'bg-amber-500/20 text-amber-400', label: 'Clarification' },
    amendment: { icon: FileEdit, color: 'bg-purple-500/20 text-purple-400', label: 'Amendment' },
    general: { icon: MessageSquarePlus, color: 'bg-gray-500/20 text-gray-400', label: 'General' }
  };

  const customNotes = inspection.custom_report_notes || [];

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <MessageSquarePlus className="w-5 h-5 text-emerald-500" />
          Custom Report Notes ({customNotes.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Existing Notes */}
        {customNotes.length > 0 && (
          <div className="space-y-3 mb-4">
            {customNotes.map((note, idx) => {
              const config = noteTypeConfig[note.note_type] || noteTypeConfig.general;
              const Icon = config.icon;
              
              return (
                <div key={idx} className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-emerald-500" />
                      <span className="text-sm font-medium text-white">{note.author_name}</span>
                      <Badge className={config.color}>{config.label}</Badge>
                    </div>
                    <span className="text-xs text-gray-500">
                      {format(new Date(note.created_at), 'MMM d, yyyy h:mm a')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300 whitespace-pre-wrap">{note.content}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Add New Note */}
        {(userRole === 'admin' || accountType === 'inspector') && (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-2">
              <Select value={noteType} onValueChange={setNoteType}>
                <SelectTrigger className="w-40 bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="general">General Note</SelectItem>
                  <SelectItem value="summary">Summary</SelectItem>
                  <SelectItem value="clarification">Clarification</SelectItem>
                  <SelectItem value="amendment">Amendment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Textarea
              placeholder="Add a custom note to this inspection report..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="bg-[#1a2128] border-[#2d3748] text-white placeholder:text-gray-500 min-h-24"
            />
            
            <Button
              type="submit"
              disabled={addNoteMutation.isPending || !newNote.trim()}
              className="bg-emerald-500 hover:bg-emerald-600 w-full"
            >
              {addNoteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding Note...
                </>
              ) : (
                <>
                  <MessageSquarePlus className="w-4 h-4 mr-2" />
                  Add Note to Report
                </>
              )}
            </Button>
          </form>
        )}

        {customNotes.length === 0 && (
          <div className="text-center py-6 text-gray-500">
            <MessageSquarePlus className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No custom notes added yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
