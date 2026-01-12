import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, Send, Eye, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function EmailPreview({ 
  subject, 
  htmlContent, 
  recipient,
  onSend,
  isSending = false
}) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowPreview(true)}
          className="border-[#2d3748] text-gray-300"
        >
          <Eye className="w-4 h-4 mr-2" />
          Preview Email
        </Button>
        {onSend && (
          <Button
            size="sm"
            onClick={onSend}
            disabled={isSending}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            {isSending ? (
              <span className="animate-spin">⏳</span>
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            Send Email
          </Button>
        )}
      </div>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="bg-[#151b23] border-[#2d3748] max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-white flex items-center gap-2">
                <Mail className="w-5 h-5 text-emerald-500" />
                Email Preview
              </DialogTitle>
            </div>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <p className="text-xs text-gray-400 mb-1">To:</p>
              <Badge className="bg-emerald-500/20 text-emerald-400">{recipient}</Badge>
            </div>

            <div>
              <p className="text-xs text-gray-400 mb-1">Subject:</p>
              <p className="text-white font-medium">{subject}</p>
            </div>

            <div>
              <p className="text-xs text-gray-400 mb-2">Message:</p>
              <div 
                className="bg-white p-6 rounded-lg border border-[#2d3748] overflow-auto"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            </div>

            {onSend && (
              <div className="flex justify-end gap-2 pt-4 border-t border-[#2d3748]">
                <Button
                  variant="outline"
                  onClick={() => setShowPreview(false)}
                  className="border-[#2d3748] text-gray-300"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    onSend();
                    setShowPreview(false);
                  }}
                  disabled={isSending}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send Now
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}