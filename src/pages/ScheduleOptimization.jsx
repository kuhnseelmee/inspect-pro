import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin } from '@/components/utils/permissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { TrendingUp, Sparkles, Building2, AlertTriangle } from 'lucide-react';
import ScheduleOptimizer from '@/components/ai/ScheduleOptimizer';

export default function ScheduleOptimization() {
  const { user } = useAuth();
  const [selectedProperties, setSelectedProperties] = useState([]);

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const toggleProperty = (propertyId) => {
    setSelectedProperties(prev =>
      prev.includes(propertyId)
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8 flex items-center justify-center">
        <Card className="bg-[#151b23] border-[#2d3748] max-w-md">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Admin Access Required</h2>
            <p className="text-gray-400">Schedule optimization is only available to administrators.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Schedule Optimization</h1>
            <p className="text-gray-400 text-sm">AI-powered contractor assignment and scheduling recommendations</p>
          </div>
        </div>

        {/* Property Filter */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-500" />
              Filter by Properties (Optional)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedProperties([])}
                className={selectedProperties.length === 0
                  ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                  : 'border-[#2d3748] text-gray-400'
                }
              >
                All Properties
              </Button>
              {properties.slice(0, 10).map(property => (
                <Button
                  key={property.id}
                  variant="outline"
                  size="sm"
                  onClick={() => toggleProperty(property.id)}
                  className={selectedProperties.includes(property.id)
                    ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                    : 'border-[#2d3748] text-gray-400'
                  }
                >
                  {property.code || property.name?.slice(0, 20)}
                </Button>
              ))}
            </div>
            {properties.length > 10 && (
              <p className="text-xs text-gray-500 mt-2">
                Showing first 10 properties. Leave empty to analyze all properties.
              </p>
            )}
          </CardContent>
        </Card>

        {/* How It Works */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4 text-sm">
              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <div className="text-purple-400 font-semibold mb-1">1. Analyze</div>
                <p className="text-gray-400 text-xs">
                  AI evaluates all open work orders, contractor specializations, ratings, and current workload
                </p>
              </div>
              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <div className="text-purple-400 font-semibold mb-1">2. Score</div>
                <p className="text-gray-400 text-xs">
                  Each contractor is scored 0-100 based on specialization match, rating, availability, and priority fit
                </p>
              </div>
              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <div className="text-purple-400 font-semibold mb-1">3. Recommend</div>
                <p className="text-gray-400 text-xs">
                  Top 3 contractors shown with reasoning, urgency-based scheduling, and estimated completion time
                </p>
              </div>
              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <div className="text-purple-400 font-semibold mb-1">4. Apply</div>
                <p className="text-gray-400 text-xs">
                  Select suggestions to apply and update work orders in bulk with one click
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Optimizer */}
        <ScheduleOptimizer propertyIds={selectedProperties} />
      </div>
    </div>
  );
}