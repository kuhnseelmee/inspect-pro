import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { getAuthUserFullName } from '@/utils/authUser';
import { MessageSquare, Send, User, Clock } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

export default function WorkOrderNotes({ workOrder }) {
  const [newNote, setNewNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userName = getAuthUserFullName(user);

  const notes = workOrder.notes_history || [];

  const addNoteMutation = useMutation({
    mutationFn: async (note) => {
      if (!user) {
        throw new Error('User not available');
      }
      const updatedNotes = [
        ...notes,
        {
          content: note,
          created_by: user.email,
          created_at: new Date().toISOString(),
          author_name: userName
        }
      ];
      return dataClient.entities.WorkOrder.update(workOrder.id, {
        notes_history: updatedNotes
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrder', workOrder.id] });
      setNewNote('');
      toast.success('Note added');
    },
    onError: (error) => {
      toast.error('Failed to add note: ' + error.message);
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    if (!user) {
      toast.error('User not available');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await addNoteMutation.mutateAsync(newNote);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-lg text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-emerald-500" />
          Notes & Comments
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {/* Notes List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {notes.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No notes yet. Add the first one below.</p>
            </div>
          ) : (
            notes.map((note, idx) => (
              <div
                key={idx}
                className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <User className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {note.author_name || note.created_by}
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {format(new Date(note.created_at), 'MMM d, yyyy • h:mm a')}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-300 whitespace-pre-wrap">{note.content}</p>
              </div>
            ))
          )}
        </div>

        {/* Add Note Form */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-3 border-t border-[#2d3748]">
          <Textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Add a note or comment..."
            className="bg-[#1a2128] border-[#2d3748] text-white min-h-24"
            disabled={isSubmitting}
          />
          <Button
            type="submit"
            disabled={!newNote.trim() || isSubmitting}
            className="bg-emerald-500 hover:bg-emerald-600 w-full"
          >
            <Send className="w-4 h-4 mr-2" />
            {isSubmitting ? 'Adding...' : 'Add Note'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
