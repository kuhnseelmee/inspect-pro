import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, ThumbsUp, ThumbsDown, Ruler, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function EnhancedAIAnalysis({ 
  aiSuggestions, 
  photoUrl, 
  currentArea, 
  currentItem,
  onFeedback,
  onAccept 
}) {
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  if (!aiSuggestions) return null;

  const handleFeedback = async (isAccurate) => {
    setFeedbackGiven(true);
    
    // Store feedback for future model improvements
    try {
      await dataClient.entities.Inspection.create({
        // In a real implementation, you'd have a separate AIFeedback entity
        inspection_type: 'ai_feedback',
        areas_data: [{
          area_name: 'AI Feedback',
          items: [{
            item_name: 'Damage Detection Accuracy',
            notes: JSON.stringify({
              accurate: isAccurate,
              area: currentArea,
              item: currentItem,
              detected: aiSuggestions.damage_classification,
              photo_url: photoUrl,
              timestamp: new Date().toISOString()
            })
          }]
        }]
      });
      
      if (onFeedback) onFeedback(isAccurate);
      toast.success(`Feedback recorded. Thank you for helping improve our AI!`);
    } catch (error) {
      console.error('Failed to record feedback:', error);
    }
  };

  const severityColors = {
    low: 'bg-blue-500/20 text-blue-500 border-blue-500/30',
    medium: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
    high: 'bg-red-500/20 text-red-500 border-red-500/30',
    critical: 'bg-red-600/20 text-red-600 border-red-600/30'
  };

  return (
    <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/30">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-500" />
            <h3 className="font-semibold text-white">Enhanced AI Analysis</h3>
          </div>
          <Badge className="bg-emerald-500/20 text-emerald-500">
            AI Enhanced
          </Badge>
        </div>

        {/* Damage Classification */}
        {aiSuggestions.damage_classification && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-400">Damage Type:</p>
            <div className="flex flex-wrap gap-2">
              {aiSuggestions.damage_classification.map((damage, idx) => (
                <Badge key={idx} className="bg-purple-500/20 text-purple-500 border border-purple-500/30">
                  {damage}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Detected Issues */}
        {aiSuggestions.detected_issues?.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-400">Detected Issues:</p>
            <ul className="space-y-1">
              {aiSuggestions.detected_issues.map((issue, idx) => (
                <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                  <span className="text-emerald-500 mt-1">•</span>
                  <span>{issue}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Severity & Size Estimate */}
        <div className="grid grid-cols-2 gap-3">
          {aiSuggestions.severity && (
            <div className={`p-3 rounded-lg border ${severityColors[aiSuggestions.severity]}`}>
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-xs font-medium">Severity</span>
              </div>
              <p className="text-sm font-semibold capitalize">{aiSuggestions.severity}</p>
            </div>
          )}

          {aiSuggestions.estimated_size && (
            <div className="p-3 rounded-lg border bg-blue-500/10 text-blue-500 border-blue-500/30">
              <div className="flex items-center gap-2 mb-1">
                <Ruler className="w-4 h-4" />
                <span className="text-xs font-medium">Size Est.</span>
              </div>
              <p className="text-sm font-semibold">{aiSuggestions.estimated_size}</p>
            </div>
          )}
        </div>

        {/* Suggested Area/Item Match */}
        {aiSuggestions.suggested_location && (
          <div className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
            <p className="text-xs text-gray-500 mb-1">AI suggests this might belong to:</p>
            <p className="text-sm text-white">
              <span className="font-semibold">{aiSuggestions.suggested_location.area}</span>
              {aiSuggestions.suggested_location.item && (
                <> → {aiSuggestions.suggested_location.item}</>
              )}
            </p>
          </div>
        )}

        {/* Suggested Note */}
        {aiSuggestions.suggested_note && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-400">Suggested Description:</p>
            <p className="text-sm text-gray-300 bg-[#1a2128] p-3 rounded-lg border border-[#2d3748]">
              {aiSuggestions.suggested_note}
            </p>
            <Button
              onClick={() => onAccept && onAccept(aiSuggestions.suggested_note)}
              variant="outline"
              size="sm"
              className="w-full border-emerald-500/30 text-emerald-500"
            >
              Use This Description
            </Button>
          </div>
        )}

        {/* Feedback Section */}
        <div className="pt-3 border-t border-emerald-500/20">
          <p className="text-xs text-gray-500 mb-2">Was this analysis accurate?</p>
          <div className="flex gap-2">
            <Button
              onClick={() => handleFeedback(true)}
              disabled={feedbackGiven}
              variant="outline"
              size="sm"
              className="flex-1 border-green-500/30 text-green-500 hover:bg-green-500/10"
            >
              <ThumbsUp className="w-4 h-4 mr-2" />
              Yes
            </Button>
            <Button
              onClick={() => handleFeedback(false)}
              disabled={feedbackGiven}
              variant="outline"
              size="sm"
              className="flex-1 border-red-500/30 text-red-500 hover:bg-red-500/10"
            >
              <ThumbsDown className="w-4 h-4 mr-2" />
              No
            </Button>
          </div>
          {feedbackGiven && (
            <p className="text-xs text-emerald-500 mt-2 text-center">
              Thank you for your feedback!
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}