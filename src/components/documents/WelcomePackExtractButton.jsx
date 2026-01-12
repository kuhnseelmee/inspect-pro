import React from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function WelcomePackExtractButton({ document }) {
  const queryClient = useQueryClient();

  const extractMutation = useMutation({
    mutationFn: async () => {
      const response = await dataClient.functions.invoke('extractWelcomePack', { 
        document_id: document.id 
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['welcome-pack-extracts'] });
      toast.success(`Extraction complete (${Math.round(data.confidence * 100)}% confidence)`, {
        description: `${data.warnings?.length || 0} warnings, ${data.errors?.length || 0} errors`
      });
    },
    onError: (error) => {
      toast.error('Extraction failed: ' + error.message);
    }
  });

  const isWelcomePack = document.document_type === 'welcome_pack';
  const hasExtraction = document.ai_analysis?.extraction_id;

  if (!isWelcomePack) return null;

  return (
    <Button
      size="sm"
      onClick={() => extractMutation.mutate()}
      disabled={extractMutation.isPending}
      className="bg-purple-500 hover:bg-purple-600"
    >
      {extractMutation.isPending ? (
        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
      ) : (
        <Sparkles className="w-4 h-4 mr-1" />
      )}
      {hasExtraction ? 'Re-extract Data' : 'Extract Data'}
    </Button>
  );
}