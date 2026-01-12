import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Sparkles, Loader2, Copy, AlertTriangle, CheckCircle2, Mail } from 'lucide-react';
import { toast } from 'sonner';

export default function TenantInquiryAssistant({ propertyId, leaseId }) {
  const [inquiryText, setInquiryText] = useState('');
  const [inquiryType, setInquiryType] = useState('general');
  const [responses, setResponses] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateResponses = async () => {
    if (!inquiryText.trim()) {
      toast.error('Please enter the tenant inquiry text');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await dataClient.functions.invoke('generateTenantResponse', {
        inquiry_text: inquiryText,
        inquiry_type: inquiryType,
        property_id: propertyId,
        lease_id: leaseId
      });

      if (response.data.success) {
        setResponses(response.data);
        toast.success('Response templates generated');
      } else {
        toast.error(response.data.error || 'Failed to generate responses');
      }
    } catch (error) {
      console.error('Error generating responses:', error);
      toast.error('Failed to generate responses');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Response copied to clipboard');
  };

  return (
    <div className="space-y-4">
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <CardTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            Tenant Inquiry Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label className="text-gray-300">Inquiry Type</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {[
                { value: 'general', label: 'General' },
                { value: 'maintenance', label: 'Maintenance Request' },
                { value: 'rent', label: 'Rent/Payment' },
                { value: 'lease', label: 'Lease Terms' },
                { value: 'complaint', label: 'Complaint' },
                { value: 'entry_request', label: 'Entry Request' }
              ].map(type => (
                <Button
                  key={type.value}
                  variant="outline"
                  size="sm"
                  onClick={() => setInquiryType(type.value)}
                  className={inquiryType === type.value 
                    ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                    : 'border-[#2d3748] text-gray-400'
                  }
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-gray-300">Tenant Inquiry</Label>
            <Textarea
              value={inquiryText}
              onChange={(e) => setInquiryText(e.target.value)}
              placeholder="Paste the tenant's email or message here..."
              className="bg-[#1a2128] border-[#2d3748] text-white mt-2 min-h-32"
            />
          </div>

          <Button
            onClick={generateResponses}
            disabled={isGenerating || !inquiryText.trim()}
            className="w-full bg-purple-500 hover:bg-purple-600"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Response Templates...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Response Templates
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {responses && (
        <>
          {/* Metadata */}
          <div className="flex gap-3">
            {responses.requires_manager_approval && (
              <Card className="bg-red-500/10 border-red-500/30 flex-1">
                <CardContent className="p-4 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  <p className="text-sm text-red-400">Requires manager approval before sending</p>
                </CardContent>
              </Card>
            )}
            {responses.suggested_action && (
              <Card className="bg-blue-500/10 border-blue-500/30 flex-1">
                <CardContent className="p-4 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                  <p className="text-sm text-blue-400">{responses.suggested_action}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Legal Considerations */}
          {responses.legal_considerations && (
            <Card className="bg-amber-500/10 border-amber-500/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-amber-400 text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Legal Considerations
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-gray-300">{responses.legal_considerations}</p>
              </CardContent>
            </Card>
          )}

          {/* Key Points */}
          {responses.key_points?.length > 0 && (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="pb-3 border-b border-[#2d3748]">
                <CardTitle className="text-white text-sm">Key Points to Address</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-2">
                  {responses.key_points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-purple-500 mt-0.5">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Response Templates */}
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white">Response Templates</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Tabs defaultValue="formal" className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-[#1a2128] border border-[#2d3748]">
                  <TabsTrigger value="formal">Formal</TabsTrigger>
                  <TabsTrigger value="friendly">Friendly</TabsTrigger>
                  <TabsTrigger value="brief">Brief</TabsTrigger>
                </TabsList>

                <TabsContent value="formal" className="mt-4 space-y-3">
                  <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                    <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {responses.responses.formal}
                    </p>
                  </div>
                  <Button
                    onClick={() => copyToClipboard(responses.responses.formal)}
                    variant="outline"
                    size="sm"
                    className="border-[#2d3748] text-gray-300"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Formal Response
                  </Button>
                </TabsContent>

                <TabsContent value="friendly" className="mt-4 space-y-3">
                  <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                    <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {responses.responses.friendly}
                    </p>
                  </div>
                  <Button
                    onClick={() => copyToClipboard(responses.responses.friendly)}
                    variant="outline"
                    size="sm"
                    className="border-[#2d3748] text-gray-300"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Friendly Response
                  </Button>
                </TabsContent>

                <TabsContent value="brief" className="mt-4 space-y-3">
                  <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                    <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {responses.responses.brief}
                    </p>
                  </div>
                  <Button
                    onClick={() => copyToClipboard(responses.responses.brief)}
                    variant="outline"
                    size="sm"
                    className="border-[#2d3748] text-gray-300"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Brief Response
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded text-sm text-blue-400">
            <Mail className="w-4 h-4 inline mr-2" />
            Remember to review and customize the response before sending to the tenant
          </div>
        </>
      )}
    </div>
  );
}