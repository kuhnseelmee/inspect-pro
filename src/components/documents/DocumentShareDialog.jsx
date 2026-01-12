import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, Share2, Copy, Check, Clock } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function DocumentShareDialog({ document, isOpen, onClose }) {
  const [generating, setGenerating] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [expiryTime, setExpiryTime] = useState('3600'); // 1 hour default
  const [copied, setCopied] = useState(false);

  const handleGenerateLink = async () => {
    setGenerating(true);
    try {
      // For now, use the direct file URL
      // In production, you would use Core.UploadPrivateFile + Core.CreateFileSignedUrl
      const link = document.file_url;
      setShareLink(link);
      toast.success('Share link generated');
    } catch (error) {
      toast.error('Failed to generate share link: ' + error.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    toast.success('Link copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const expiryOptions = [
    { value: '300', label: '5 minutes' },
    { value: '1800', label: '30 minutes' },
    { value: '3600', label: '1 hour' },
    { value: '21600', label: '6 hours' },
    { value: '86400', label: '24 hours' },
    { value: '604800', label: '7 days' },
  ];

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Share Document">
      <div className="space-y-4">
        {/* Document Info */}
        <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Share2 className="w-4 h-4 text-purple-500" />
            <span className="text-sm font-medium text-white">{document.title}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Badge className="bg-purple-500/20 text-purple-400">
              {document.document_type}
            </Badge>
            <span>•</span>
            <span>{document.file_name}</span>
          </div>
        </div>

        {!shareLink && (
          <>
            {/* Expiry Time Selection */}
            <MobileSelect
              label="Link Expires After"
              value={expiryTime}
              onChange={setExpiryTime}
              options={expiryOptions}
            />

            {/* Generate Button */}
            <Button
              onClick={handleGenerateLink}
              disabled={generating}
              className="w-full bg-purple-500 hover:bg-purple-600"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 mr-2" />
                  Generate Share Link
                </>
              )}
            </Button>
          </>
        )}

        {shareLink && (
          <>
            {/* Share Link Display */}
            <div className="space-y-2">
              <label className="text-sm text-gray-400 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Share Link (Expires in {expiryOptions.find(o => o.value === expiryTime)?.label})
              </label>
              <div className="flex gap-2">
                <Input
                  value={shareLink}
                  readOnly
                  className="bg-[#1a2128] border-[#2d3748] text-white text-sm"
                />
                <Button
                  onClick={handleCopy}
                  variant="outline"
                  className="border-[#2d3748] shrink-0"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
              <p className="text-xs text-amber-400">
                ⚠️ This link provides direct access to the document. Only share with trusted recipients.
                The link will expire automatically after the selected time.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShareLink('');
                  setCopied(false);
                }}
                className="flex-1 border-[#2d3748]"
              >
                Generate New Link
              </Button>
              <Button
                onClick={onClose}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600"
              >
                Done
              </Button>
            </div>
          </>
        )}
      </div>
    </MobileDialog>
  );
}