import React from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';
import { toast } from 'sonner';

export default function SeedTemplatesButton() {
  const queryClient = useQueryClient();

  const seedMutation = useMutation({
    mutationFn: async () => {
      const response = await dataClient.functions.invoke('seedInitialTemplates', {});
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['document-templates'] });
      queryClient.invalidateQueries({ queryKey: ['content-blocks'] });
      
      const message = `Successfully seeded ${data.stats.content_blocks_created} content blocks and ${data.stats.templates_created} templates`;
      toast.success(message);
      
      if (data.stats.errors.length > 0) {
        console.error('Seeding errors:', data.stats.errors);
      }
    },
    onError: (error) => {
      toast.error('Failed to seed templates: ' + error.message);
    }
  });

  return (
    <Button
      onClick={() => seedMutation.mutate()}
      disabled={seedMutation.isPending}
      size="sm"
      variant="outline"
      className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
    >
      <Zap className="w-4 h-4 mr-2" />
      {seedMutation.isPending ? 'Creating...' : 'Seed Sample Templates'}
    </Button>
  );
}