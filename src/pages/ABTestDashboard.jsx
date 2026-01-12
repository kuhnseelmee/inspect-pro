import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  GitCompare, 
  Trophy, 
  TrendingUp,
  Pause,
  Play,
  BarChart3,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function ABTestDashboard() {
  const queryClient = useQueryClient();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newTest, setNewTest] = useState({
    test_name: '',
    module_name: '',
    variant_a: { name: 'Control', prompt_version: '1.0', confidence_threshold: 0.9, traffic_percentage: 50 },
    variant_b: { name: 'Variant', prompt_version: '2.0', confidence_threshold: 0.85, traffic_percentage: 50 }
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['ab-tests'],
    queryFn: () => dataClient.entities.ModuleABTest.list('-created_date'),
    refetchInterval: 30000
  });

  const createTestMutation = useMutation({
    mutationFn: async (testConfig) => {
      const result = await dataClient.functions.invoke('abTestRunner', {
        action: 'create_test',
        test_config: testConfig
      });
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ab-tests'] });
      setCreateDialogOpen(false);
      toast.success('A/B test created');
    }
  });

  const checkWinnerMutation = useMutation({
    mutationFn: async (testId) => {
      const result = await dataClient.functions.invoke('abTestRunner', {
        action: 'check_winner',
        test_id: testId
      });
      return result.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['ab-tests'] });
      if (data.has_winner) {
        toast.success(`Winner: ${data.winner} (${data.improvement.toFixed(1)}% improvement)`);
      } else {
        toast.info(data.message);
      }
    }
  });

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GitCompare className="w-8 h-8 text-indigo-500" />
            <div>
              <h1 className="text-3xl font-bold text-white">A/B Testing Dashboard</h1>
              <p className="text-gray-400">Optimize AI modules through controlled experiments</p>
            </div>
          </div>
          <Button
            onClick={() => setCreateDialogOpen(true)}
            className="bg-indigo-500 hover:bg-indigo-600"
          >
            Create Test
          </Button>
        </div>

        {/* Active Tests */}
        <div className="grid md:grid-cols-2 gap-6">
          {tests.map(test => {
            const metrics = test.metrics || {};
            const rateA = metrics.variant_a_executions > 0 
              ? (metrics.variant_a_accepted / metrics.variant_a_executions) * 100 
              : 0;
            const rateB = metrics.variant_b_executions > 0 
              ? (metrics.variant_b_accepted / metrics.variant_b_executions) * 100 
              : 0;

            const hasEnoughSamples = 
              metrics.variant_a_executions >= (test.min_sample_size || 50) &&
              metrics.variant_b_executions >= (test.min_sample_size || 50);

            return (
              <Card key={test.id} className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="border-b border-[#2d3748]">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-lg">{test.test_name}</CardTitle>
                    <Badge className={`${
                      test.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' :
                      test.status === 'completed' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {test.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-400">{test.module_name}</p>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  {/* Variant Comparison */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-[#1a2128] rounded-lg border border-blue-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="text-sm font-semibold text-blue-400">
                          {test.variant_a.name}
                        </div>
                        {test.winner === 'variant_a' && (
                          <Trophy className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <div className="text-2xl font-bold text-white mb-1">
                        {rateA.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-400">
                        {metrics.variant_a_accepted}/{metrics.variant_a_executions} accepted
                      </div>
                    </div>

                    <div className="p-3 bg-[#1a2128] rounded-lg border border-purple-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="text-sm font-semibold text-purple-400">
                          {test.variant_b.name}
                        </div>
                        {test.winner === 'variant_b' && (
                          <Trophy className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <div className="text-2xl font-bold text-white mb-1">
                        {rateB.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-400">
                        {metrics.variant_b_accepted}/{metrics.variant_b_executions} accepted
                      </div>
                    </div>
                  </div>

                  {/* Progress */}
                  {!hasEnoughSamples && test.status === 'active' && (
                    <div className="flex items-start gap-2 p-2 bg-amber-500/10 border border-amber-500/30 rounded text-xs">
                      <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5 shrink-0" />
                      <span className="text-amber-400">
                        Need {test.min_sample_size - metrics.variant_a_executions} more samples for A, 
                        {test.min_sample_size - metrics.variant_b_executions} for B
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  {test.status === 'active' && hasEnoughSamples && (
                    <Button
                      size="sm"
                      onClick={() => checkWinnerMutation.mutate(test.id)}
                      disabled={checkWinnerMutation.isPending}
                      className="w-full bg-indigo-500 hover:bg-indigo-600"
                    >
                      <Trophy className="w-4 h-4 mr-2" />
                      Determine Winner
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Create Test Dialog */}
        <MobileDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          title="Create A/B Test"
        >
          <div className="space-y-4 p-6">
            <Input
              placeholder="Test Name"
              value={newTest.test_name}
              onChange={(e) => setNewTest({ ...newTest, test_name: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
            <Input
              placeholder="Module Name"
              value={newTest.module_name}
              onChange={(e) => setNewTest({ ...newTest, module_name: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white"
            />
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Variant A Threshold</label>
                <Input
                  type="number"
                  step="0.05"
                  value={newTest.variant_a.confidence_threshold}
                  onChange={(e) => setNewTest({
                    ...newTest,
                    variant_a: { ...newTest.variant_a, confidence_threshold: parseFloat(e.target.value) }
                  })}
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Variant B Threshold</label>
                <Input
                  type="number"
                  step="0.05"
                  value={newTest.variant_b.confidence_threshold}
                  onChange={(e) => setNewTest({
                    ...newTest,
                    variant_b: { ...newTest.variant_b, confidence_threshold: parseFloat(e.target.value) }
                  })}
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
            </div>

            <Button
              onClick={() => createTestMutation.mutate(newTest)}
              disabled={createTestMutation.isPending || !newTest.test_name || !newTest.module_name}
              className="w-full bg-indigo-500 hover:bg-indigo-600"
            >
              Create Test
            </Button>
          </div>
        </MobileDialog>
      </div>
    </div>
  );
}