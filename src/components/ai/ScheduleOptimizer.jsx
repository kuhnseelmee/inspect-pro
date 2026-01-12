import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, TrendingUp, CheckCircle2, Calendar, User, AlertTriangle, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function ScheduleOptimizer({ propertyIds = [] }) {
  const queryClient = useQueryClient();
  const [suggestions, setSuggestions] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [selectedSuggestions, setSelectedSuggestions] = useState([]);

  const generateOptimization = async () => {
    setIsOptimizing(true);
    try {
      const response = await dataClient.functions.invoke('optimizeMaintenanceSchedule', {
        property_ids: propertyIds.length > 0 ? propertyIds : undefined,
        days_ahead: 14
      });

      if (response.data.success) {
        setSuggestions(response.data);
        setSelectedSuggestions((response.data?.suggestions || []).map(s => s.work_order_id));
        toast.success('Schedule optimization generated');
      } else {
        toast.error(response.data.error || 'Failed to generate optimization');
      }
    } catch (error) {
      console.error('Error optimizing schedule:', error);
      toast.error('Failed to generate optimization');
    } finally {
      setIsOptimizing(false);
    }
  };

  const applyMutation = useMutation({
    mutationFn: async () => {
      const selectedItems = (suggestions?.suggestions || []).filter(s => 
        selectedSuggestions.includes(s.work_order_id)
      );

      const updates = [];
      for (const suggestion of selectedItems) {
        updates.push(
          dataClient.entities.WorkOrder.update(suggestion.work_order_id, {
            assigned_contractor_id: suggestion?.suggested_contractor?.contractor_id,
            scheduled_date: suggestion?.suggested_scheduled_date,
            status: 'approved',
            notes: (suggestion?.optimization_reasoning || '') + '\n\n[AI-optimized scheduling applied]'
          })
        );
      }

      await Promise.all(updates);
      return updates.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      toast.success(`${count} work order(s) updated with optimized schedule`);
      setSuggestions(null);
      setSelectedSuggestions([]);
    },
    onError: (error) => {
      toast.error('Failed to apply optimization: ' + error.message);
    }
  });

  const toggleSuggestion = (workOrderId) => {
    setSelectedSuggestions(prev => 
      prev.includes(workOrderId)
        ? prev.filter(id => id !== workOrderId)
        : [...prev, workOrderId]
    );
  };

  const priorityConfig = {
    critical: { color: 'bg-red-500/20 text-red-400', icon: '🚨' },
    high: { color: 'bg-orange-500/20 text-orange-400', icon: '⚡' },
    medium: { color: 'bg-amber-500/20 text-amber-400', icon: '📋' },
    low: { color: 'bg-blue-500/20 text-blue-400', icon: '📝' }
  };

  if (!suggestions) {
    return (
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-8 text-center">
          <TrendingUp className="w-16 h-16 text-purple-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">AI Schedule Optimization</h3>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            Analyze open work orders and get AI-powered recommendations for optimal contractor assignments and scheduling
          </p>
          <Button
            onClick={generateOptimization}
            disabled={isOptimizing}
            className="bg-purple-500 hover:bg-purple-600"
            size="lg"
          >
            {isOptimizing ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing Work Orders...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate Optimization Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
        <CardHeader className="border-b border-purple-500/20">
          <CardTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            Optimization Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{suggestions?.summary?.total_work_orders || 0}</p>
              <p className="text-sm text-gray-400">Work Orders</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-red-400">{suggestions?.summary?.critical_priority || 0}</p>
              <p className="text-sm text-gray-400">Critical</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-400">{suggestions?.summary?.available_contractors || 0}</p>
              <p className="text-sm text-gray-400">Contractors</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-400">
                {(suggestions?.summary?.average_contractor_workload || 0).toFixed(1)}
              </p>
              <p className="text-sm text-gray-400">Avg. Workload</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedSuggestions((suggestions?.suggestions || []).map(s => s.work_order_id))}
            className="border-[#2d3748] text-gray-300"
          >
            Select All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedSuggestions([])}
            className="border-[#2d3748] text-gray-300"
          >
            Deselect All
          </Button>
          <span className="text-sm text-gray-400">
            {selectedSuggestions.length} of {(suggestions?.suggestions || []).length} selected
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setSuggestions(null)}
            className="border-[#2d3748] text-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={() => applyMutation.mutate()}
            disabled={selectedSuggestions.length === 0 || applyMutation.isPending}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            {applyMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4 mr-2" />
            )}
            Apply {selectedSuggestions.length} Suggestion{selectedSuggestions.length !== 1 ? 's' : ''}
          </Button>
        </div>
      </div>

      {/* Suggestions List */}
      <div className="space-y-4">
        {(suggestions?.suggestions || []).map((suggestion, idx) => {
          const priority = priorityConfig[suggestion.priority] || priorityConfig.medium;
          const isSelected = selectedSuggestions.includes(suggestion.work_order_id);

          return (
            <Card
              key={suggestion.work_order_id}
              className={`border transition-all cursor-pointer ${
                isSelected 
                  ? 'bg-purple-500/10 border-purple-500/30' 
                  : 'bg-[#151b23] border-[#2d3748] hover:border-purple-500/20'
              }`}
              onClick={() => toggleSuggestion(suggestion.work_order_id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="shrink-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSuggestion(suggestion.work_order_id)}
                      className="w-5 h-5 mt-1"
                    />
                  </div>

                  <div className="flex-1 space-y-3">
                    {/* Header */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={priority.color}>
                          {priority.icon} {suggestion.priority}
                        </Badge>
                        <Badge className="bg-blue-500/20 text-blue-400">
                          {suggestion.category}
                        </Badge>
                        <Badge className="bg-emerald-500/20 text-emerald-400">
                          Score: {suggestion.urgency_score}/100
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-white text-lg mb-1">
                        {suggestion.work_order_title}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {suggestion.work_order_number} • {suggestion.property_address}
                      </p>
                    </div>

                    {/* Suggested Assignment */}
                    <div className="p-4 bg-[#1a2128] rounded-lg border border-emerald-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-emerald-500" />
                        <h4 className="font-medium text-emerald-400">Recommended Assignment</h4>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Contractor</p>
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-white">{suggestion.suggested_contractor.contractor_name}</span>
                            <Badge className="bg-amber-500/20 text-amber-400 text-xs">
                              ⭐ {suggestion.suggested_contractor.rating.toFixed(1)}
                            </Badge>
                          </div>
                          <div className="mt-1 text-xs text-gray-400">
                            {suggestion.suggested_contractor.active_jobs} active job{suggestion.suggested_contractor.active_jobs !== 1 ? 's' : ''}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Schedule</p>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-white">
                              {format(new Date(suggestion.suggested_scheduled_date), 'MMM d, yyyy h:mm a')}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-gray-400">
                            Est. {suggestion.estimated_completion_days} day{suggestion.estimated_completion_days !== 1 ? 's' : ''} to complete
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-[#2d3748]">
                        <p className="text-xs text-gray-400">
                          <strong className="text-emerald-400">Why:</strong> {suggestion.optimization_reasoning}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {suggestion.suggested_contractor.reasons.map((reason, idx) => (
                            <Badge key={idx} className="bg-emerald-500/10 text-emerald-400 text-xs">
                              {reason}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Alternative Options */}
                    {suggestion.alternative_contractors?.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-500 mb-2">Alternative Contractors:</p>
                        <div className="space-y-2">
                          {suggestion.alternative_contractors.map((alt, idx) => (
                            <div key={idx} className="p-3 bg-[#1a2128] rounded border border-[#2d3748] text-sm">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-300">{alt.contractor_name}</span>
                                  <Badge className="bg-gray-500/20 text-gray-400 text-xs">
                                    Score: {alt.score.toFixed(0)}
                                  </Badge>
                                  <Badge className="bg-amber-500/20 text-amber-400 text-xs">
                                    ⭐ {alt.rating.toFixed(1)}
                                  </Badge>
                                </div>
                                <span className="text-xs text-gray-500">{alt.active_jobs} jobs</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded text-sm text-blue-400">
        <AlertTriangle className="w-4 h-4 inline mr-2" />
        Review each suggestion before applying. AI recommendations are based on current data and should be verified.
      </div>
    </div>
  );
}