import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Database, CheckCircle2, AlertCircle, Users, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function MigrateContactsButton() {
  const queryClient = useQueryClient();
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);

  const migrateMutation = useMutation({
    mutationFn: async () => {
      const response = await dataClient.functions.invoke('migrateWelcomePackContacts', {});
      return response.data;
    },
    onSuccess: (data) => {
      setResults(data);
      setShowResults(true);
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success('Migration complete');
    },
    onError: (error) => {
      toast.error('Migration failed: ' + error.message);
    }
  });

  return (
    <>
      <Button
        onClick={() => migrateMutation.mutate()}
        disabled={migrateMutation.isPending}
        variant="outline"
        className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
      >
        {migrateMutation.isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Migrating Contacts...
          </>
        ) : (
          <>
            <Database className="w-4 h-4 mr-2" />
            Migrate Contacts from Extracts
          </>
        )}
      </Button>

      <Dialog open={showResults} onOpenChange={setShowResults}>
        <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Migration Complete
            </DialogTitle>
          </DialogHeader>

          {results && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Database className="w-4 h-4 text-blue-500" />
                      <span className="text-xs text-gray-400">Total Extracts</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{results.summary?.total_extracts}</p>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs text-gray-400">Processed</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{results.summary?.processed}</p>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="w-4 h-4 text-purple-500" />
                      <span className="text-xs text-gray-400">Contacts Created</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{results.summary?.contacts_created}</p>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-amber-500" />
                      <span className="text-xs text-gray-400">Contacts Updated</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{results.summary?.contacts_updated}</p>
                  </CardContent>
                </Card>
              </div>

              {results.errors && results.errors.length > 0 && (
                <Card className="bg-red-500/10 border-red-500/30">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-4 h-4 text-red-400" />
                      <span className="text-sm font-semibold text-red-400">Errors ({results.errors.length})</span>
                    </div>
                    {results.errors.slice(0, 5).map((error, idx) => (
                      <p key={idx} className="text-xs text-red-300">{error}</p>
                    ))}
                    {results.errors.length > 5 && (
                      <p className="text-xs text-red-400">+{results.errors.length - 5} more errors</p>
                    )}
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-end">
                <Button onClick={() => setShowResults(false)} className="bg-emerald-500 hover:bg-emerald-600">
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}