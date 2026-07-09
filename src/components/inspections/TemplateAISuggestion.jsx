import React, { useCallback, useEffect, useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, ThumbsUp, X } from 'lucide-react';
import { toast } from 'sonner';

export default function TemplateAISuggestion({ propertyType, propertyId, onSelectTemplate, currentTemplateId }) {
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const fetchSuggestions = useCallback(async () => {
    setIsLoading(true);
    try {
      // Get all available templates
      const templates = await dataClient.entities.InspectionTemplate.filter({ is_active: true });
      
      if (templates.length === 0) {
        setIsLoading(false);
        return;
      }

      // Get property details for context
      let propertyDetails = '';
      if (propertyId) {
        const properties = await dataClient.entities.Property.list();
        const property = properties.find(p => p.id === propertyId);
        if (property) {
          propertyDetails = `
Property Address: ${property.address || 'N/A'}
Property Type: ${property.property_type}
Bedrooms: ${property.room_details?.bedrooms || 'N/A'}
Accessibility Features: ${property.accessibility_features?.wheelchair_access ? 'Yes' : 'No'}
`;
        }
      }

      // Build template summaries
      const templateSummaries = templates.map(t => ({
        id: t.id,
        name: t.name,
        type: t.inspection_type,
        areas: t.areas?.map(a => a.name).join(', ') || '',
        itemCount: t.areas?.reduce((sum, a) => sum + (a.items?.length || 0), 0) || 0
      }));

      // Use AI to analyze and recommend
      const aiResponse = await dataClient.integrations.Core.InvokeLLM({
        prompt: `You are an expert property inspection consultant. Based on the property details and available inspection templates, recommend the TOP 3 most suitable templates with clear reasoning.

Property Details:
${propertyDetails}

Available Templates:
${JSON.stringify(templateSummaries, null, 2)}

TASK: Analyze which templates are most suitable for this property type and context. Consider:
1. Property type (${propertyType}) - match template inspection type appropriately
2. Property features and accessibility needs
3. Comprehensiveness of template coverage
4. Standard industry practices for this property type

Provide recommendations with confidence scores and specific reasoning.`,
        response_json_schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  template_id: { type: "string" },
                  confidence: { type: "number", minimum: 0, maximum: 100 },
                  reasoning: { type: "string" },
                  key_benefits: {
                    type: "array",
                    items: { type: "string" }
                  }
                }
              }
            }
          }
        }
      });

      // Match recommendations with actual templates
      const enrichedSuggestions = aiResponse.recommendations
        .map(rec => {
          const template = templates.find(t => t.id === rec.template_id);
          return template ? { ...rec, template } : null;
        })
        .filter(Boolean)
        .slice(0, 3);

      setSuggestions(enrichedSuggestions);
    } catch (error) {
      console.error('Failed to get AI template suggestions:', error);
      toast.error('Failed to get template suggestions');
    } finally {
      setIsLoading(false);
    }
  }, [propertyId, propertyType]);

  useEffect(() => {
    if (propertyType && !currentTemplateId && !isDismissed) {
      fetchSuggestions();
    }
  }, [currentTemplateId, fetchSuggestions, isDismissed, propertyType]);

  if (isDismissed || currentTemplateId || suggestions.length === 0) {
    return null;
  }

  if (isLoading) {
    return (
      <Card className="bg-[#151b23] border-purple-500/30">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-purple-500 animate-spin" />
            <p className="text-sm text-gray-300">AI is analyzing best templates for this property...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h3 className="font-semibold text-white">AI Template Recommendations</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsDismissed(true)}
            className="h-6 w-6 text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <p className="text-sm text-gray-300">
          Based on the property type and features, here are the most suitable templates:
        </p>

        <div className="space-y-2">
          {suggestions.map((suggestion, idx) => (
            <div
              key={suggestion.template.id}
              className="p-3 bg-[#151b23] border border-[#2d3748] rounded-lg hover:border-purple-500/50 transition-all"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-white">{suggestion.template.name}</span>
                    <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                      {suggestion.confidence}% match
                    </Badge>
                    {idx === 0 && (
                      <Badge className="bg-amber-500/20 text-amber-400 text-xs">
                        <ThumbsUp className="w-3 h-3 mr-1" />
                        Recommended
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{suggestion.reasoning}</p>
                  {suggestion.key_benefits && suggestion.key_benefits.length > 0 && (
                    <ul className="text-xs text-gray-500 space-y-1">
                      {suggestion.key_benefits.map((benefit, i) => (
                        <li key={i}>• {benefit}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <Button
                  size="sm"
                  onClick={() => onSelectTemplate(suggestion.template.id)}
                  className="ml-3 bg-purple-500 hover:bg-purple-600 text-white"
                >
                  Use
                </Button>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-500 italic">
          💡 These suggestions are AI-generated. You can still choose any template.
        </p>
      </CardContent>
    </Card>
  );
}
