import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { User, Mail, Star, Send, CheckCircle2 } from 'lucide-react';

export default function RequestQuotesDialog({ isOpen, onClose, workOrder, contractors }) {
  const queryClient = useQueryClient();
  const [selectedContractors, setSelectedContractors] = useState([]);
  const [message, setMessage] = useState('');

  // Filter contractors by relevant specializations
  const relevantContractors = contractors.filter(c => {
    if (!c.contractor_specializations?.length) return true;
    return c.contractor_specializations.some(spec => 
      spec.toLowerCase().includes(workOrder?.category?.toLowerCase()) ||
      workOrder?.category?.toLowerCase().includes(spec.toLowerCase())
    );
  });

  const generateQuoteNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `QT-${year}-${random}`;
  };

  const requestQuotesMutation = useMutation({
    mutationFn: async () => {
      const quotePromises = selectedContractors.map(contractorId => 
        dataClient.entities.Quote.create({
          quote_number: generateQuoteNumber(),
          work_order_id: workOrder.id,
          contractor_id: contractorId,
          status: 'requested'
        })
      );
      
      await Promise.all(quotePromises);
      
      // Update work order status
      await dataClient.entities.WorkOrder.update(workOrder.id, {
        status: 'pending_quotes'
      });

      // Send notification emails
      for (const contractorId of selectedContractors) {
        const contractor = contractors.find(c => c.id === contractorId);
        if (contractor?.email) {
          await dataClient.integrations.Core.SendEmail({
            to: contractor.email,
            subject: `Quote Request: ${workOrder.title}`,
            body: `
              You have been invited to submit a quote for the following work:

              Work Order: ${workOrder.work_order_number}
              Title: ${workOrder.title}
              Category: ${workOrder.category}
              Priority: ${workOrder.priority}
              
              Description:
              ${workOrder.description || 'No description provided.'}

              ${message ? `Additional Message:\n${message}` : ''}

              Please log in to submit your quote.
            `
          });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrder', workOrder.id] });
      queryClient.invalidateQueries({ queryKey: ['quotes', workOrder.id] });
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      toast.success(`Quote requests sent to ${selectedContractors.length} contractor(s)`);
      setSelectedContractors([]);
      setMessage('');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to send requests: ' + error.message);
    }
  });

  const toggleContractor = (contractorId) => {
    setSelectedContractors(prev => 
      prev.includes(contractorId)
        ? prev.filter(id => id !== contractorId)
        : [...prev, contractorId]
    );
  };

  const selectAll = () => {
    setSelectedContractors(relevantContractors.map(c => c.id));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl">Request Quotes</DialogTitle>
          <p className="text-sm text-gray-400">
            Select contractors to invite for quotes on this work order
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 mt-4">
          {/* Quick Actions */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              {selectedContractors.length} selected
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={selectAll}
              className="border-[#2d3748] text-gray-300"
            >
              Select All ({relevantContractors.length})
            </Button>
          </div>

          {/* Contractors List */}
          <div className="space-y-2">
            {relevantContractors.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <User className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No contractors available</p>
              </div>
            ) : (
              relevantContractors.map((contractor) => (
                <div
                  key={contractor.id}
                  onClick={() => toggleContractor(contractor.id)}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedContractors.includes(contractor.id)
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-[#1a2128] border-[#2d3748] hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={selectedContractors.includes(contractor.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-white">{contractor.staff_name}</span>
                        {contractor.contractor_rating?.overall_rating && (
                          <Badge className="bg-amber-500/20 text-amber-400">
                            <Star className="w-3 h-3 mr-1 fill-current" />
                            {contractor.contractor_rating.overall_rating.toFixed(1)}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Mail className="w-3 h-3" />
                        {contractor.email}
                      </div>
                      {contractor.contractor_specializations?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {contractor.contractor_specializations.slice(0, 4).map((spec, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Additional Message */}
          <div>
            <Label className="text-gray-300">Additional Message (Optional)</Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Add any specific requirements or information for contractors..."
              className="bg-[#1a2128] border-[#2d3748] text-white mt-1 min-h-20"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t border-[#2d3748]">
          <Button variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
            Cancel
          </Button>
          <Button
            onClick={() => requestQuotesMutation.mutate()}
            disabled={selectedContractors.length === 0 || requestQuotesMutation.isPending}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            {requestQuotesMutation.isPending ? (
              'Sending...'
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Requests ({selectedContractors.length})
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}