import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Camera, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  MapPin,
  Calendar,
  ChevronRight,
  Upload,
  Sparkles,
  Loader2,
  WifiOff,
  Save,
  Layers
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { offlineStorage } from '../components/offline/offlineStorage';
import { createPageUrl } from '../utils';
import EnhancedAIAnalysis from '../components/inspections/EnhancedAIAnalysis';
import VoiceNoteRecorder from '../components/inspections/VoiceNoteRecorder';
import PhotoComparisonOverlay from '../components/inspections/PhotoComparisonOverlay';
import AIInspectionAssistant from '../components/inspections/AIInspectionAssistant';

export default function InspectionPerform() {
  const urlParams = new URLSearchParams(window.location.search);
  const inspectionId = urlParams.get('id');
  const queryClient = useQueryClient();

  const [currentAreaIndex, setCurrentAreaIndex] = useState(0);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [areasData, setAreasData] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlinePhotos, setOfflinePhotos] = useState([]);
  const [showComparison, setShowComparison] = useState(false);
  const [historicalInspections, setHistoricalInspections] = useState([]);
  const [isCompleting, setIsCompleting] = useState(false);

  const { data: inspection, isLoading, isError: inspectionError, error: inspectionErrorMsg } = useQuery({
    queryKey: ['inspection', inspectionId],
    queryFn: async () => {
      const inspections = await dataClient.entities.Inspection.list();
      const found = inspections.find(i => i.id === inspectionId);
      if (!found) {
        throw new Error('Inspection not found');
      }
      return found;
    },
    enabled: !!inspectionId,
    retry: 2,
  });

  const { data: property } = useQuery({
    queryKey: ['property', inspection?.property_id],
    queryFn: async () => {
      const properties = await dataClient.entities.Property.list();
      return properties.find(p => p.id === inspection?.property_id);
    },
    enabled: !!inspection?.property_id,
    retry: 2,
  });

  const { data: template, isError: templateError, error: templateErrorMsg } = useQuery({
    queryKey: ['template', inspection?.template_id],
    queryFn: async () => {
      const templates = await dataClient.entities.InspectionTemplate.list();
      const found = templates.find(t => t.id === inspection?.template_id);
      if (!found) {
        throw new Error('Inspection template not found');
      }
      return found;
    },
    enabled: !!inspection?.template_id,
    retry: 2,
  });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Back online! Data will sync automatically.');
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('You are offline. Changes will be saved locally.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    loadInspectionData();
  }, [template, inspection, inspectionId]);

  // Load historical inspections for comparison
  useEffect(() => {
    const loadHistorical = async () => {
      if (!inspection?.property_id) return;
      try {
        const allInspections = await dataClient.entities.Inspection.filter({
          property_id: inspection.property_id,
          status: 'completed'
        });
        // Exclude current inspection
        setHistoricalInspections(allInspections.filter(i => i.id !== inspectionId));
      } catch (error) {
        console.error('Failed to load historical inspections:', error);
      }
    };
    loadHistorical();
  }, [inspection?.property_id, inspectionId]);

  // Validate and fix indices if they're out of bounds
  useEffect(() => {
    if (areasData.length > 0) {
      let needsUpdate = false;
      let newAreaIndex = currentAreaIndex;
      let newItemIndex = currentItemIndex;

      // Fix area index if out of bounds
      if (currentAreaIndex >= areasData.length) {
        newAreaIndex = 0;
        newItemIndex = 0;
        needsUpdate = true;
      }

      // Fix item index if out of bounds
      if (newAreaIndex < areasData.length && areasData[newAreaIndex]?.items) {
        if (newItemIndex >= areasData[newAreaIndex].items.length) {
          newItemIndex = 0;
          needsUpdate = true;
        }
      }

      if (needsUpdate) {
        console.log('Fixing indices:', { from: { currentAreaIndex, currentItemIndex }, to: { newAreaIndex, newItemIndex } });
        setCurrentAreaIndex(newAreaIndex);
        setCurrentItemIndex(newItemIndex);
      }
    }
  }, [areasData]);

  const loadInspectionData = async () => {
    console.log('Loading inspection data...', { template, inspection });
    
    if (!template || !template.areas) {
      console.log('Template not ready:', template);
      return;
    }

    try {
      // Try to load from draft first
      const draft = await offlineStorage.getDraftInspection(inspectionId);
      if (draft && draft.length > 0) {
        console.log('Loaded draft with', draft.length, 'areas');
        setAreasData(draft);
        setDataLoaded(true);
        toast.info('Loaded saved draft');
        return;
      }

      // Otherwise use inspection data or create new
      if (inspection?.areas_data && inspection.areas_data.length > 0) {
        console.log('Loaded existing inspection data with', inspection.areas_data.length, 'areas');
        setAreasData(inspection.areas_data);
        setDataLoaded(true);
      } else {
        console.log('Creating new inspection data from template');
        const newAreasData = template.areas.map(area => ({
          area_name: area.name,
          items: area.items.map(item => ({
            item_name: item.name,
            condition: null,
            rating: 3,
            notes: '',
            photos: [],
            ai_suggestions: null
          }))
        }));
        console.log('Created', newAreasData.length, 'areas');
        setAreasData(newAreasData);
        setDataLoaded(true);
      }

      // Load offline photos
      const photos = await offlineStorage.getOfflinePhotos(inspectionId);
      setOfflinePhotos(photos);
    } catch (error) {
      console.error('Error loading inspection data:', error);
      toast.error('Failed to load inspection data: ' + error.message);
      setDataLoaded(true); // Set to true to stop loading spinner
    }
  };

  const updateMutation = useMutation({
    mutationFn: (data) => dataClient.entities.Inspection.update(inspectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspection', inspectionId] });
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
    },
    onError: (error) => {
      console.error('Update mutation error:', error);
      toast.error('Failed to save inspection: ' + error.message);
    }
  });

  const saveDraft = async () => {
    // Always save to local storage first
    await offlineStorage.saveDraftInspection(inspectionId, areasData);

    // If online, also save to server
    if (isOnline) {
      try {
        updateMutation.mutate({
          areas_data: areasData,
          status: 'in_progress'
        });
        toast.success('Progress saved');
      } catch (error) {
        toast.error('Failed to sync to server, but saved locally');
      }
    } else {
      // Queue for sync when back online
      await offlineStorage.queueForSync('inspection_update', {
        inspection_id: inspectionId,
        update_data: {
          areas_data: areasData,
          status: 'in_progress'
        }
      });
      toast.success('Saved offline - will sync when online');
    }
  };

  const completeInspection = async () => {
    console.log('Complete button clicked!');
    
    // Validation
    const allCompleted = areasData.every(area =>
      area.items.every(item => item.condition !== null)
    );

    if (!allCompleted) {
      const incompleteItems = areasData
        .flatMap(area => 
          area.items
            .filter(item => item.condition === null)
            .map(item => `${area.area_name} - ${item.item_name}`)
        );
      console.log('Incomplete items:', incompleteItems);
      toast.error(`Please complete all items: ${incompleteItems.length} remaining`);
      return;
    }

    setIsCompleting(true);
    console.log('Starting inspection completion...');

    const completionData = {
      areas_data: areasData,
      status: 'completed',
      completed_date: new Date().toISOString()
    };

    try {
      if (isOnline) {
        console.log('Uploading pending photos...');
        try {
          await offlineStorage.uploadPendingPhotos();
        } catch (photoError) {
          console.error('Photo upload error (non-blocking):', photoError);
        }
        
        console.log('Updating inspection with data:', completionData);
        
        try {
          await dataClient.entities.Inspection.update(inspectionId, completionData);
        } catch (updateError) {
          console.error('Inspection update error:', updateError);
          
          // If update fails, try to provide more specific error
          if (updateError.message?.includes('Permission denied')) {
            toast.error('You do not have permission to complete this inspection. Please check that you are assigned as the inspector.');
          } else if (updateError.message?.includes('403')) {
            toast.error('Access denied. This inspection may not be assigned to you.');
          } else {
            toast.error('Failed to complete inspection: ' + updateError.message);
          }
          
          setIsCompleting(false);
          return;
        }
        
        console.log('Deleting draft...');
        await offlineStorage.deleteDraftInspection(inspectionId);
        
        console.log('Inspection completed successfully!');
        toast.success('Inspection completed successfully!');
        
        setTimeout(() => {
          window.location.href = createPageUrl('Inspections');
        }, 500);
      } else {
        await offlineStorage.queueForSync('inspection_update', {
          inspection_id: inspectionId,
          update_data: completionData
        });
        await offlineStorage.deleteDraftInspection(inspectionId);
        toast.success('Saved offline - will sync when online');
        setTimeout(() => {
          window.location.href = createPageUrl('Inspections');
        }, 500);
      }
    } catch (error) {
      console.error('Complete inspection error:', error);
      
      if (error.message?.includes('Permission denied') || error.message?.includes('403')) {
        toast.error('You do not have permission to complete this inspection. Contact an administrator.');
      } else {
        toast.error('Failed to complete inspection: ' + error.message);
      }
      
      setIsCompleting(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setAiProcessing(true);
    const currentItem = areasData[currentAreaIndex].items[currentItemIndex];
    const uploadedUrls = [];

    try {
      for (const file of files) {
        if (isOnline) {
          try {
            // Try to upload immediately if online
            const { file_url } = await dataClient.integrations.Core.UploadFile({ file });
            uploadedUrls.push(file_url);
          } catch (error) {
            // If upload fails, store offline
            console.error('Upload failed, storing offline:', error);
            const photoId = await offlineStorage.storeOfflinePhoto(inspectionId, file, {
              area: areasData[currentAreaIndex].area_name,
              item: currentItem.item_name
            });
            uploadedUrls.push(`offline-photo-${photoId}`);
          }
        } else {
          // Store offline
          const photoId = await offlineStorage.storeOfflinePhoto(inspectionId, file, {
            area: areasData[currentAreaIndex].area_name,
            item: currentItem.item_name
          });
          uploadedUrls.push(`offline-photo-${photoId}`);
          toast.info('Photo saved offline');
        }
      }

      // Enhanced AI Analysis (only if online)
      let aiSuggestions = null;
      if (isOnline && uploadedUrls.length > 0 && !uploadedUrls[0].startsWith('offline-photo-')) {
        try {
          const allAreas = areasData.map(a => a.area_name).join(', ');
          const analysisPrompt = `You are an expert property inspector analyzing damage in photos. 

CONTEXT:
- Current Area: ${areasData[currentAreaIndex].area_name}
- Current Item: ${currentItem.item_name}
- All Areas in Property: ${allAreas}

TASK: Analyze this photo and provide:
1. Specific damage classification (crack, water stain, peeling paint, hole, mold, dent, scratch, broken, missing, etc.)
2. Detected issues with precise descriptions
3. Severity assessment (low, medium, high, critical)
4. Estimated size/area of damage (e.g., "5cm crack", "2m² water damage", "fist-sized hole")
5. Whether this photo actually belongs to the current area/item, or suggest a better match
6. Professional description suitable for an inspection report

Be specific, detailed, and accurate. If no damage is visible, state that clearly.`;

          const aiResponse = await dataClient.integrations.Core.InvokeLLM({
            prompt: analysisPrompt,
            file_urls: uploadedUrls[0],
            response_json_schema: {
              type: "object",
              properties: {
                damage_classification: {
                  type: "array",
                  items: { type: "string" },
                  description: "Specific damage types: crack, water_stain, peeling_paint, hole, mold, etc."
                },
                detected_issues: {
                  type: "array",
                  items: { type: "string" },
                  description: "Detailed list of specific issues found"
                },
                severity: {
                  type: "string",
                  enum: ["low", "medium", "high", "critical"]
                },
                estimated_size: {
                  type: "string",
                  description: "Size estimate with units (e.g., '10cm crack', '1m² stain')"
                },
                suggested_location: {
                  type: "object",
                  properties: {
                    area: { type: "string" },
                    item: { type: "string" },
                    confidence: { type: "string", enum: ["low", "medium", "high"] }
                  },
                  description: "Best matching area/item if current location seems incorrect"
                },
                suggested_note: {
                  type: "string",
                  description: "Professional description for inspection report"
                },
                no_damage_detected: {
                  type: "boolean",
                  description: "True if photo shows no visible damage"
                }
              }
            }
          });

          aiSuggestions = aiResponse;
        } catch (error) {
          console.error('AI analysis failed:', error);
        }
      }

      const newAreasData = [...areasData];
      newAreasData[currentAreaIndex].items[currentItemIndex] = {
        ...currentItem,
        photos: [...currentItem.photos, ...uploadedUrls],
        ai_suggestions: aiSuggestions
      };
      setAreasData(newAreasData);

      // Auto-save draft
      await offlineStorage.saveDraftInspection(inspectionId, newAreasData);

      // Create InspectionLinkedEvidence for each uploaded photo
      if (isOnline && uploadedUrls.length > 0 && !uploadedUrls[0].startsWith('offline-photo-')) {
        try {
          for (const photoUrl of uploadedUrls) {
            await dataClient.entities.InspectionLinkedEvidence.create({
              inspection_id: inspectionId,
              property_id: inspection.property_id,
              area_name: areasData[currentAreaIndex].area_name,
              item_name: currentItem.item_name,
              timestamp: new Date().toISOString(),
              photo_url: photoUrl,
              notes: currentItem.notes || ''
            });
          }
        } catch (error) {
          console.error('Failed to create inspection evidence:', error);
        }
      }
      
      if (aiSuggestions) {
        toast.success('AI analysis complete!');
      } else if (!isOnline) {
        toast.info('AI analysis will run when back online');
      }
    } catch (error) {
      toast.error('Failed to process photo: ' + error.message);
    } finally {
      setAiProcessing(false);
    }
  };

  const updateCurrentItem = async (field, value) => {
    const newAreasData = [...areasData];
    newAreasData[currentAreaIndex].items[currentItemIndex] = {
      ...newAreasData[currentAreaIndex].items[currentItemIndex],
      [field]: value
    };
    setAreasData(newAreasData);
    
    // Auto-save to local storage
    await offlineStorage.saveDraftInspection(inspectionId, newAreasData);
  };

  const goToNext = () => {
    const currentArea = areasData[currentAreaIndex];
    if (currentItemIndex < currentArea.items.length - 1) {
      setCurrentItemIndex(currentItemIndex + 1);
    } else if (currentAreaIndex < areasData.length - 1) {
      setCurrentAreaIndex(currentAreaIndex + 1);
      setCurrentItemIndex(0);
    }
    saveDraft();
  };

  const goToPrevious = () => {
    if (currentItemIndex > 0) {
      setCurrentItemIndex(currentItemIndex - 1);
    } else if (currentAreaIndex > 0) {
      setCurrentAreaIndex(currentAreaIndex - 1);
      const prevArea = areasData[currentAreaIndex - 1];
      setCurrentItemIndex(prevArea.items.length - 1);
    }
  };

  const goToLast = () => {
    const lastAreaIndex = areasData.length - 1;
    const lastArea = areasData[lastAreaIndex];
    setCurrentAreaIndex(lastAreaIndex);
    setCurrentItemIndex(lastArea.items.length - 1);
    saveDraft();
  };

  if (inspectionError || templateError) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-red-500/30 max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Failed to Load Inspection</h3>
            <p className="text-gray-400 mb-6">
              {inspectionErrorMsg?.message || templateErrorMsg?.message || 'An error occurred'}
            </p>
            <Button 
              onClick={() => window.location.href = createPageUrl('Inspections')}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              Back to Inspections
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading || !dataLoaded) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Loading inspection...</p>
          <p className="text-gray-600 text-xs mt-2">
            {isLoading ? 'Fetching data...' : 'Initializing inspection...'}
          </p>
        </div>
      </div>
    );
  }

  if (!areasData || areasData.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-amber-500/30 max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Template Data</h3>
            <p className="text-gray-400 mb-6">
              The inspection template has no areas configured. Please check the template settings.
            </p>
            <Button 
              onClick={() => window.location.href = createPageUrl('Inspections')}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              Back to Inspections
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Safely get current area and item with bounds checking
  const safeAreaIndex = Math.min(currentAreaIndex, areasData.length - 1);
  const currentArea = areasData[safeAreaIndex];
  
  if (!currentArea || !currentArea.items || currentArea.items.length === 0) {
    console.error('Invalid area data:', { safeAreaIndex, currentArea, areasData });
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-amber-500/30 max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Invalid Template Structure</h3>
            <p className="text-gray-400 mb-6">
              The inspection template area has no items configured.
            </p>
            <Button 
              onClick={() => window.location.href = createPageUrl('Inspections')}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              Back to Inspections
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const safeItemIndex = Math.min(currentItemIndex, currentArea.items.length - 1);
  const currentItem = currentArea.items[safeItemIndex];
  
  if (!currentItem) {
    console.error('Invalid item data:', { safeItemIndex, currentItem, currentArea });
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-amber-500/30 max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Invalid Inspection State</h3>
            <p className="text-gray-400 mb-6">
              Unable to display inspection item. Please try refreshing or contact support.
            </p>
            <div className="flex gap-2 justify-center">
              <Button 
                onClick={() => window.location.reload()}
                variant="outline"
                className="border-[#2d3748] text-gray-300"
              >
                Refresh Page
              </Button>
              <Button 
                onClick={() => window.location.href = createPageUrl('Inspections')}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                Back to Inspections
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  const totalItems = areasData.reduce((sum, area) => sum + (area.items?.length || 0), 0);
  const completedItems = areasData.reduce((sum, area) => 
    sum + (area.items?.filter(item => item.condition !== null).length || 0), 0
  );
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  const conditionOptions = [
    { value: 'ok', label: 'OK', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    { value: 'minor_issue', label: 'Minor Issue', icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { value: 'major_issue', label: 'Major Issue', icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e14] pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#151b23] border-b border-[#2d3748] p-4">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-white truncate">{property?.address}</h1>
              <div className="flex flex-wrap gap-2 mt-1 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{format(new Date(inspection?.scheduled_date), 'MMM d, yyyy')}</span>
                </div>
                <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">
                  {inspection?.inspection_type}
                </Badge>
                {!isOnline && (
                  <Badge className="bg-amber-500/10 text-amber-500 text-xs flex items-center gap-1">
                    <WifiOff className="w-3 h-3" />
                    Offline
                  </Badge>
                )}
              </div>
            </div>
            <Button onClick={saveDraft} variant="outline" size="sm" className="border-emerald-500/30 text-emerald-500 flex items-center gap-1">
              <Save className="w-3 h-3" />
              Save
            </Button>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-400">
              <span>{completedItems} of {totalItems} completed</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2 bg-[#1a2128]" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {/* Area & Item Title */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="text-sm text-emerald-500 font-medium mb-1">
              {currentArea.area_name}
            </div>
            <h2 className="text-xl font-bold text-white">
              {currentItem.item_name}
            </h2>
          </CardContent>
        </Card>

        {/* Condition Selection */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4 space-y-3">
            <h3 className="font-semibold text-white">Condition</h3>
            <div className="grid grid-cols-3 gap-2">
              {conditionOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = currentItem.condition === option.value;
                return (
                  <button
                    key={option.value}
                    onClick={() => updateCurrentItem('condition', option.value)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      isSelected 
                        ? `${option.bg} border-current ${option.color}` 
                        : 'bg-[#1a2128] border-[#2d3748] text-gray-400 hover:border-gray-600'
                    }`}
                  >
                    <Icon className="w-6 h-6 mx-auto mb-2" />
                    <div className="text-xs font-medium text-center">{option.label}</div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Photos */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">Photos</h3>
              {historicalInspections.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowComparison(true)}
                  className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 hover:text-purple-300"
                >
                  <Layers className="w-4 h-4 mr-1" />
                  Compare
                </Button>
              )}
            </div>
            
            {currentItem.photos.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {currentItem.photos.map((photo, idx) => (
                  <img 
                    key={idx} 
                    src={photo} 
                    alt={`Photo ${idx + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                ))}
              </div>
            )}

            <label className="block">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
                disabled={aiProcessing}
              />
              <div className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                aiProcessing 
                  ? 'border-emerald-500/30 bg-emerald-500/5'
                  : 'border-[#2d3748] hover:border-emerald-500/30 hover:bg-emerald-500/5'
              }`}>
                {aiProcessing ? (
                  <Loader2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 animate-spin" />
                ) : (
                  <Camera className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                )}
                <p className="text-sm text-gray-400">
                  {aiProcessing ? 'Analyzing with AI...' : 'Tap to capture photo'}
                </p>
              </div>
            </label>
          </CardContent>
        </Card>

        {/* Enhanced AI Analysis */}
        {currentItem.ai_suggestions && (
          <EnhancedAIAnalysis
            aiSuggestions={currentItem.ai_suggestions}
            photoUrl={currentItem.photos?.[currentItem.photos.length - 1]}
            currentArea={areasData[currentAreaIndex].area_name}
            currentItem={currentItem.item_name}
            onAccept={(note) => updateCurrentItem('notes', note)}
            onFeedback={(isAccurate) => {
              console.log('AI Feedback:', isAccurate);
            }}
          />
        )}

        {/* Notes */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">Notes</h3>
              <VoiceNoteRecorder
                onTranscript={(text) => {
                  const currentNotes = currentItem.notes || '';
                  const newNotes = currentNotes ? `${currentNotes} ${text}` : text;
                  updateCurrentItem('notes', newNotes);
                }}
                disabled={aiProcessing}
              />
            </div>
            <Textarea
              value={currentItem.notes}
              onChange={(e) => updateCurrentItem('notes', e.target.value)}
              placeholder="Add any observations or details... (or use voice input)"
              className="bg-[#1a2128] border-[#2d3748] text-white min-h-24"
              rows={3}
            />
          </CardContent>
        </Card>
      </div>

      {/* Photo Comparison Overlay */}
      <PhotoComparisonOverlay
        isOpen={showComparison}
        onClose={() => setShowComparison(false)}
        currentPhoto={currentItem.photos?.[currentItem.photos.length - 1]}
        historicalInspections={historicalInspections}
        currentArea={currentArea.area_name}
        currentItem={currentItem.item_name}
        propertyAddress={property?.address}
      />

      {/* AI Inspection Assistant */}
      <AIInspectionAssistant
        currentArea={currentArea}
        currentItem={currentItem}
        template={template}
        property={property}
      />

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#151b23] border-t border-[#2d3748] p-4 pb-24 lg:pb-4">
        <div className="max-w-4xl mx-auto flex gap-3">
          <Button
            onClick={goToPrevious}
            variant="outline"
            disabled={currentAreaIndex === 0 && currentItemIndex === 0}
            className="border-[#2d3748] text-gray-300"
          >
            Previous
          </Button>
          
          <Button
            onClick={goToLast}
            variant="outline"
            disabled={currentAreaIndex === areasData.length - 1 && currentItemIndex === currentArea.items.length - 1}
            className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
          >
            Go to Last
          </Button>
          
          {currentAreaIndex === areasData.length - 1 && currentItemIndex === currentArea.items.length - 1 ? (
            <Button
              onClick={completeInspection}
              disabled={isCompleting}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-50"
            >
              {isCompleting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Completing...</>
              ) : (
                'Complete Inspection'
              )}
            </Button>
          ) : (
            <Button
              onClick={goToNext}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              Next <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}