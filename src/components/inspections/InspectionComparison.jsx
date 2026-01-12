import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  X,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Calendar,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { format } from 'date-fns';

export default function InspectionComparison({ 
  currentInspection,
  comparisonInspection,
  onClose 
}) {
  const [expandedAreas, setExpandedAreas] = useState({});

  const toggleArea = (areaName) => {
    setExpandedAreas(prev => ({
      ...prev,
      [areaName]: !prev[areaName]
    }));
  };

  const getConditionScore = (condition) => {
    const scores = { ok: 3, minor_issue: 2, major_issue: 1, null: 0 };
    return scores[condition] || 0;
  };

  const compareConditions = (current, previous) => {
    const currentScore = getConditionScore(current);
    const previousScore = getConditionScore(previous);
    
    if (currentScore > previousScore) return 'improved';
    if (currentScore < previousScore) return 'worsened';
    return 'unchanged';
  };

  const conditionIcons = {
    ok: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    minor_issue: { icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    major_issue: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
  };

  const trendIcons = {
    improved: { icon: TrendingUp, color: 'text-green-500', label: 'Improved' },
    worsened: { icon: TrendingDown, color: 'text-red-500', label: 'Worsened' },
    unchanged: { icon: Minus, color: 'text-gray-500', label: 'No Change' }
  };

  // Build comparison data
  const comparisonData = currentInspection.areas_data?.map(currentArea => {
    const previousArea = comparisonInspection.areas_data?.find(a => a.area_name === currentArea.area_name);
    
    const items = currentArea.items?.map(currentItem => {
      const previousItem = previousArea?.items?.find(i => i.item_name === currentItem.item_name);
      const trend = previousItem ? compareConditions(currentItem.condition, previousItem.condition) : 'unchanged';
      
      return {
        item_name: currentItem.item_name,
        current: currentItem,
        previous: previousItem,
        trend
      };
    });

    const stats = {
      improved: items?.filter(i => i.trend === 'improved').length || 0,
      worsened: items?.filter(i => i.trend === 'worsened').length || 0,
      unchanged: items?.filter(i => i.trend === 'unchanged').length || 0
    };

    return {
      area_name: currentArea.area_name,
      items,
      stats
    };
  });

  const overallStats = comparisonData?.reduce((acc, area) => ({
    improved: acc.improved + area.stats.improved,
    worsened: acc.worsened + area.stats.worsened,
    unchanged: acc.unchanged + area.stats.unchanged
  }), { improved: 0, worsened: 0, unchanged: 0 });

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-[#151b23] border-b border-[#2d3748] p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">Inspection Comparison</h2>
            <p className="text-sm text-gray-400">Compare inspection changes over time</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Comparison Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Previous Inspection */}
            <Card className="bg-[#151b23] border-purple-500/30">
              <CardContent className="p-4">
                <Badge className="bg-purple-500/20 text-purple-400 mb-3">Previous</Badge>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {comparisonInspection.completed_date 
                        ? format(new Date(comparisonInspection.completed_date), 'MMMM d, yyyy')
                        : format(new Date(comparisonInspection.scheduled_date), 'MMMM d, yyyy')}
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Inspector: {comparisonInspection.inspector_email || 'N/A'}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Inspection */}
            <Card className="bg-[#151b23] border-emerald-500/30">
              <CardContent className="p-4">
                <Badge className="bg-emerald-500/20 text-emerald-500 mb-3">Current</Badge>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {currentInspection.completed_date 
                        ? format(new Date(currentInspection.completed_date), 'MMMM d, yyyy')
                        : format(new Date(currentInspection.scheduled_date), 'MMMM d, yyyy')}
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Inspector: {currentInspection.inspector_email || 'N/A'}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Overall Stats */}
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-lg text-white">Overall Changes</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-500/10 rounded-lg border border-green-500/30">
                  <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{overallStats.improved}</p>
                  <p className="text-sm text-gray-400">Improved</p>
                </div>
                <div className="text-center p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                  <TrendingDown className="w-8 h-8 text-red-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{overallStats.worsened}</p>
                  <p className="text-sm text-gray-400">Worsened</p>
                </div>
                <div className="text-center p-4 bg-gray-500/10 rounded-lg border border-gray-500/30">
                  <Minus className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{overallStats.unchanged}</p>
                  <p className="text-sm text-gray-400">No Change</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Area-by-Area Comparison */}
          {comparisonData?.map((area, idx) => (
            <Card key={idx} className="bg-[#151b23] border-[#2d3748]">
              <CardHeader 
                className="border-b border-[#2d3748] cursor-pointer hover:bg-[#1a2128] transition-colors"
                onClick={() => toggleArea(area.area_name)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-lg text-white">{area.area_name}</CardTitle>
                    <div className="flex gap-2 text-xs">
                      {area.stats.improved > 0 && (
                        <Badge className="bg-green-500/20 text-green-500">
                          {area.stats.improved} improved
                        </Badge>
                      )}
                      {area.stats.worsened > 0 && (
                        <Badge className="bg-red-500/20 text-red-500">
                          {area.stats.worsened} worsened
                        </Badge>
                      )}
                    </div>
                  </div>
                  {expandedAreas[area.area_name] ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </CardHeader>

              {expandedAreas[area.area_name] && (
                <CardContent className="p-6 space-y-3">
                  {area.items?.map((item, itemIdx) => {
                    const trendConfig = trendIcons[item.trend];
                    const TrendIcon = trendConfig.icon;
                    const currentConfig = item.current.condition ? conditionIcons[item.current.condition] : null;
                    const previousConfig = item.previous?.condition ? conditionIcons[item.previous.condition] : null;

                    return (
                      <div 
                        key={itemIdx}
                        className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3">
                              <h4 className="font-semibold text-white">{item.item_name}</h4>
                              <div className={`flex items-center gap-1 text-xs ${trendConfig.color}`}>
                                <TrendIcon className="w-3 h-3" />
                                <span>{trendConfig.label}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              {/* Previous Condition */}
                              <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-1">Previous</p>
                                {item.previous ? (
                                  <Badge className={`${previousConfig?.bg} ${previousConfig?.color} text-xs`}>
                                    {item.previous.condition?.replace('_', ' ') || 'N/A'}
                                  </Badge>
                                ) : (
                                  <Badge className="bg-gray-500/20 text-gray-500 text-xs">N/A</Badge>
                                )}
                              </div>

                              <ArrowRight className="w-4 h-4 text-gray-600 shrink-0" />

                              {/* Current Condition */}
                              <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-1">Current</p>
                                {currentConfig ? (
                                  <Badge className={`${currentConfig.bg} ${currentConfig.color} text-xs`}>
                                    {item.current.condition?.replace('_', ' ') || 'N/A'}
                                  </Badge>
                                ) : (
                                  <Badge className="bg-gray-500/20 text-gray-500 text-xs">N/A</Badge>
                                )}
                              </div>
                            </div>

                            {/* Notes Comparison */}
                            {(item.previous?.notes || item.current.notes) && (
                              <div className="mt-3 pt-3 border-t border-[#2d3748] space-y-2 text-xs">
                                {item.previous?.notes && (
                                  <div>
                                    <p className="text-gray-500 mb-1">Previous notes:</p>
                                    <p className="text-gray-400">{item.previous.notes}</p>
                                  </div>
                                )}
                                {item.current.notes && (
                                  <div>
                                    <p className="text-gray-500 mb-1">Current notes:</p>
                                    <p className="text-gray-300">{item.current.notes}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}