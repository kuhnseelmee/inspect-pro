import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import {
  Layers,
  X,
  ChevronLeft,
  ChevronRight,
  Camera,
  History,
  MapPin,
  Calendar,
  FileText,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  EyeOff
} from 'lucide-react';
import { format } from 'date-fns';

export default function PhotoComparisonOverlay({
  isOpen,
  onClose,
  currentPhoto,
  historicalInspections = [],
  currentArea,
  currentItem,
  propertyAddress
}) {
  const [selectedHistoricalIndex, setSelectedHistoricalIndex] = useState(0);
  const [overlayOpacity, setOverlayOpacity] = useState([50]);
  const [viewMode, setViewMode] = useState('overlay'); // overlay, sideBySide, swipe
  const [swipePosition, setSwipePosition] = useState(50);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  // Filter historical data for matching area/item
  const relevantHistory = historicalInspections
    .filter(insp => insp.areas_data?.some(area => 
      area.area_name === currentArea && 
      area.items?.some(item => item.item_name === currentItem && item.photos?.length > 0)
    ))
    .map(insp => {
      const area = insp.areas_data.find(a => a.area_name === currentArea);
      const item = area?.items.find(i => i.item_name === currentItem);
      return {
        inspection: insp,
        photos: item?.photos || [],
        notes: item?.notes || '',
        condition: item?.condition,
        ai_suggestions: item?.ai_suggestions
      };
    })
    .filter(h => h.photos.length > 0);

  const currentHistorical = relevantHistory[selectedHistoricalIndex];

  const handleSwipeDrag = (e) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSwipePosition(percentage);
  };

  const conditionColors = {
    ok: 'bg-green-500/20 text-green-500 border-green-500/30',
    minor_issue: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
    major_issue: 'bg-red-500/20 text-red-500 border-red-500/30'
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col">
      {/* Header */}
      <div className="bg-[#151b23] border-b border-[#2d3748] p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Layers className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <h2 className="text-white font-semibold">Photo Comparison</h2>
              <p className="text-sm text-gray-400">{currentArea} • {currentItem}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex bg-[#1a2128] rounded-lg p-1 border border-[#2d3748]">
              {[
                { id: 'overlay', label: 'Overlay' },
                { id: 'sideBySide', label: 'Side by Side' },
                { id: 'swipe', label: 'Swipe' }
              ].map(mode => (
                <button
                  key={mode.id}
                  onClick={() => setViewMode(mode.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                    viewMode === mode.id
                      ? 'bg-purple-500 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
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
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Image Comparison Area */}
        <div className="flex-1 relative p-4">
          <div 
            ref={containerRef}
            className="relative w-full h-full rounded-xl overflow-hidden bg-[#1a2128] border border-[#2d3748]"
            onMouseMove={handleSwipeDrag}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
            onTouchMove={handleSwipeDrag}
            onTouchEnd={() => setIsDragging(false)}
          >
            {!currentPhoto && !currentHistorical ? (
              <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No photos available for comparison</p>
                </div>
              </div>
            ) : viewMode === 'overlay' ? (
              /* Overlay Mode */
              <div className="relative w-full h-full">
                {/* Base Image (Current) */}
                {currentPhoto && (
                  <img
                    src={currentPhoto}
                    alt="Current"
                    className="absolute inset-0 w-full h-full object-contain"
                    style={{ transform: `scale(${zoomLevel})` }}
                  />
                )}
                
                {/* Historical Overlay */}
                {currentHistorical?.photos[0] && (
                  <img
                    src={currentHistorical.photos[0]}
                    alt="Historical"
                    className="absolute inset-0 w-full h-full object-contain transition-opacity"
                    style={{ 
                      opacity: overlayOpacity[0] / 100,
                      transform: `scale(${zoomLevel})`
                    }}
                  />
                )}

                {/* Overlay Opacity Control */}
                <div className="absolute bottom-4 left-4 right-4 bg-[#151b23]/90 backdrop-blur rounded-lg p-3 border border-[#2d3748]">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 whitespace-nowrap">Current</span>
                    <Slider
                      value={overlayOpacity}
                      onValueChange={setOverlayOpacity}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-gray-400 whitespace-nowrap">Historical</span>
                  </div>
                </div>
              </div>
            ) : viewMode === 'sideBySide' ? (
              /* Side by Side Mode */
              <div className="flex w-full h-full">
                <div className="flex-1 relative border-r border-[#2d3748]">
                  <div className="absolute top-2 left-2 z-10">
                    <Badge className="bg-emerald-500/20 text-emerald-500">Current</Badge>
                  </div>
                  {currentPhoto ? (
                    <img
                      src={currentPhoto}
                      alt="Current"
                      className="w-full h-full object-contain"
                      style={{ transform: `scale(${zoomLevel})` }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500">
                      <Camera className="w-12 h-12 opacity-50" />
                    </div>
                  )}
                </div>
                <div className="flex-1 relative">
                  <div className="absolute top-2 left-2 z-10">
                    <Badge className="bg-purple-500/20 text-purple-500">
                      {currentHistorical?.inspection?.completed_date 
                        ? format(new Date(currentHistorical.inspection.completed_date), 'MMM d, yyyy')
                        : 'Historical'
                      }
                    </Badge>
                  </div>
                  {currentHistorical?.photos[0] ? (
                    <img
                      src={currentHistorical.photos[0]}
                      alt="Historical"
                      className="w-full h-full object-contain"
                      style={{ transform: `scale(${zoomLevel})` }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500">
                      <History className="w-12 h-12 opacity-50" />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Swipe Mode */
              <div className="relative w-full h-full">
                {/* Historical (Background) */}
                {currentHistorical?.photos[0] && (
                  <img
                    src={currentHistorical.photos[0]}
                    alt="Historical"
                    className="absolute inset-0 w-full h-full object-contain"
                    style={{ transform: `scale(${zoomLevel})` }}
                  />
                )}
                
                {/* Current (Clipped) */}
                {currentPhoto && (
                  <div 
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${swipePosition}%` }}
                  >
                    <img
                      src={currentPhoto}
                      alt="Current"
                      className="absolute inset-0 w-full h-full object-contain"
                      style={{ 
                        transform: `scale(${zoomLevel})`,
                        width: `${100 / (swipePosition / 100)}%`,
                        maxWidth: 'none'
                      }}
                    />
                  </div>
                )}

                {/* Swipe Handle */}
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-10"
                  style={{ left: `${swipePosition}%` }}
                  onMouseDown={() => setIsDragging(true)}
                  onTouchStart={() => setIsDragging(true)}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg">
                    <div className="flex gap-0.5">
                      <ChevronLeft className="w-3 h-3 text-gray-800" />
                      <ChevronRight className="w-3 h-3 text-gray-800" />
                    </div>
                  </div>
                </div>

                {/* Labels */}
                <div className="absolute top-2 left-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">Current</Badge>
                </div>
                <div className="absolute top-2 right-2">
                  <Badge className="bg-purple-500/20 text-purple-500">Historical</Badge>
                </div>
              </div>
            )}

            {/* Zoom Controls */}
            <div className="absolute top-4 right-4 flex flex-col gap-1 bg-[#151b23]/90 backdrop-blur rounded-lg border border-[#2d3748]">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setZoomLevel(z => Math.min(3, z + 0.25))}
                className="text-gray-400 hover:text-white h-8 w-8"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setZoomLevel(z => Math.max(0.5, z - 0.25))}
                className="text-gray-400 hover:text-white h-8 w-8"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setZoomLevel(1)}
                className="text-gray-400 hover:text-white h-8 w-8"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Historical Context Panel */}
        <div className="w-80 bg-[#151b23] border-l border-[#2d3748] overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Property Info */}
            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <MapPin className="w-4 h-4" />
                  <span className="truncate">{propertyAddress}</span>
                </div>
                <div className="text-xs text-gray-500">
                  {relevantHistory.length} previous inspection{relevantHistory.length !== 1 ? 's' : ''} with photos
                </div>
              </CardContent>
            </Card>

            {/* Historical Inspections */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-purple-500" />
                  Previous Inspections
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAnnotations(!showAnnotations)}
                  className="text-gray-400 hover:text-white h-7 px-2"
                >
                  {showAnnotations ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </Button>
              </div>

              {relevantHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <History className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No previous photos for this item</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {relevantHistory.map((hist, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedHistoricalIndex(idx)}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        selectedHistoricalIndex === idx
                          ? 'bg-purple-500/10 border-purple-500/30'
                          : 'bg-[#1a2128] border-[#2d3748] hover:border-gray-600'
                      }`}
                    >
                      <div className="flex gap-3">
                        <img
                          src={hist.photos[0]}
                          alt="Historical"
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Calendar className="w-3 h-3 text-gray-500" />
                            <span className="text-xs text-gray-400">
                              {hist.inspection.completed_date 
                                ? format(new Date(hist.inspection.completed_date), 'MMM d, yyyy')
                                : 'Unknown date'
                              }
                            </span>
                          </div>
                          {hist.condition && (
                            <Badge className={`${conditionColors[hist.condition]} text-xs mb-1`}>
                              {hist.condition.replace('_', ' ')}
                            </Badge>
                          )}
                          <div className="text-xs text-gray-500">
                            {hist.photos.length} photo{hist.photos.length !== 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Historical Notes */}
            {showAnnotations && currentHistorical && (
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-500" />
                    Previous Notes
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {currentHistorical.notes ? (
                    <p className="text-sm text-gray-300">{currentHistorical.notes}</p>
                  ) : (
                    <p className="text-sm text-gray-500 italic">No notes recorded</p>
                  )}

                  {currentHistorical.ai_suggestions && (
                    <div className="pt-2 border-t border-[#2d3748]">
                      <div className="text-xs text-purple-400 mb-1">AI Analysis</div>
                      {currentHistorical.ai_suggestions.detected_issues?.map((issue, i) => (
                        <Badge key={i} variant="outline" className="text-xs mr-1 mb-1 border-purple-500/30 text-purple-400">
                          {issue}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}