import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, 
  FileText, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Building2,
  DollarSign,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';
import ParticipantProfileExtraction from './ParticipantProfileExtraction';
import EventTriggerControls from '@/components/enrichment/EventTriggerControls';

export default function ParticipantDetailsDialog({ participant, isOpen, onClose }) {
  const { data: property } = useQuery({
    queryKey: ['property', participant.property_id],
    queryFn: () => participant.property_id 
      ? dataClient.entities.Property.get(participant.property_id) 
      : null,
    enabled: !!participant.property_id
  });

  const statusColors = {
    active: 'bg-emerald-500/20 text-emerald-400',
    inactive: 'bg-gray-500/20 text-gray-400',
    discharged: 'bg-red-500/20 text-red-400',
    on_hold: 'bg-amber-500/20 text-amber-400'
  };

  const careLevelColors = {
    low: 'bg-blue-500/20 text-blue-400',
    medium: 'bg-cyan-500/20 text-cyan-400',
    high: 'bg-orange-500/20 text-orange-400',
    intensive: 'bg-red-500/20 text-red-400'
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
              <span className="text-lg font-bold text-purple-400">
                {participant.first_name?.[0]}{participant.last_name?.[0]}
              </span>
            </div>
            <div>
              <h2 className="text-xl">
                {participant.first_name} {participant.last_name}
              </h2>
              {participant.preferred_name && (
                <p className="text-sm text-gray-400">"{participant.preferred_name}"</p>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="details" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-[#1a2128]">
            <TabsTrigger value="details">Profile Details</TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              AI Analysis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4 mt-4">
          {/* Status Badges */}
          <div className="flex gap-2">
            <Badge className={statusColors[participant.status]}>
              {participant.status}
            </Badge>
            <Badge className={careLevelColors[participant.care_level]}>
              {participant.care_level} care
            </Badge>
          </div>

          {/* Basic Information */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardContent className="p-4 space-y-3">
              {participant.ndis_number && (
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-400" />
                  <span className="text-gray-400 text-sm">NDIS Number:</span>
                  <span className="text-white font-mono">{participant.ndis_number}</span>
                </div>
              )}

              {participant.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-400" />
                  <span className="text-gray-400 text-sm">Email:</span>
                  <span className="text-white">{participant.email}</span>
                </div>
              )}

              {participant.mobile_phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span className="text-gray-400 text-sm">Mobile:</span>
                  <span className="text-white">{participant.mobile_phone}</span>
                </div>
              )}

              {participant.date_of_birth && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-400" />
                  <span className="text-gray-400 text-sm">Date of Birth:</span>
                  <span className="text-white">
                    {format(new Date(participant.date_of_birth), 'MMM d, yyyy')}
                  </span>
                </div>
              )}

              {property && (
                <div className="flex items-start gap-2">
                  <Building2 className="w-4 h-4 text-cyan-400 mt-1" />
                  <div>
                    <span className="text-gray-400 text-sm">Property:</span>
                    <p className="text-white">{property.name || property.address}</p>
                  </div>
                </div>
              )}

              {participant.funding_type && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-400" />
                  <span className="text-gray-400 text-sm">Funding:</span>
                  <span className="text-white">{participant.funding_type}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Aliases */}
          {participant.aliases?.length > 0 && (
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardContent className="p-4">
                <h4 className="text-sm font-semibold text-gray-400 mb-2">Aliases</h4>
                <div className="flex flex-wrap gap-2">
                  {participant.aliases.map((alias, idx) => (
                    <Badge key={idx} variant="outline" className="border-[#2d3748] text-gray-400">
                      {alias}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

            {/* System Info */}
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardContent className="p-4 space-y-2 text-xs text-gray-500">
                {participant.shiftcare_id && (
                  <div>ShiftCare ID: {participant.shiftcare_id}</div>
                )}
                <div>Created: {format(new Date(participant.created_date), 'MMM d, yyyy h:mm a')}</div>
                {participant.updated_date && (
                  <div>Updated: {format(new Date(participant.updated_date), 'MMM d, yyyy h:mm a')}</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analysis" className="mt-4 space-y-4">
            <EventTriggerControls 
              entityType="Participant" 
              entityId={participant.id} 
            />
            <ParticipantProfileExtraction participant={participant} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}