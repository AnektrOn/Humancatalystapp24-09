import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, Database, Star, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FragmentReward {
  type: string;
  quantity: number;
}

interface FragmentDiscoveryToastProps {
  fragments: FragmentReward[];
  onClose: () => void;
  autoClose?: boolean;
  duration?: number;
}

export const FragmentDiscoveryToast: React.FC<FragmentDiscoveryToastProps> = ({
  fragments,
  onClose,
  autoClose = true,
  duration = 5000
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [animationPhase, setAnimationPhase] = useState<'enter' | 'visible' | 'exit'>('enter');

  useEffect(() => {
    // Entry animation
    const enterTimer = setTimeout(() => {
      setAnimationPhase('visible');
    }, 100);

    // Auto close timer
    let closeTimer: NodeJS.Timeout;
    if (autoClose) {
      closeTimer = setTimeout(() => {
        handleClose();
      }, duration);
    }

    return () => {
      clearTimeout(enterTimer);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [autoClose, duration]);

  const handleClose = () => {
    setAnimationPhase('exit');
    setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, 300);
  };

  const getFragmentInfo = (fragmentType: string) => {
    switch (fragmentType) {
      case 'SPARK_FRAGMENT':
        return {
          displayName: 'Spark Fragment',
          icon: '⚡',
          color: 'bg-orange-100 text-orange-800 border-orange-300',
          glow: 'shadow-orange-200'
        };
      case 'INSIGHT_FRAGMENT':
        return {
          displayName: 'Insight Fragment',
          icon: '🔮',
          color: 'bg-blue-100 text-blue-800 border-blue-300',
          glow: 'shadow-blue-200'
        };
      case 'TRANSFORMATION_FRAGMENT':
        return {
          displayName: 'Transformation Fragment',
          icon: '💎',
          color: 'bg-purple-100 text-purple-800 border-purple-300',
          glow: 'shadow-purple-200'
        };
      case 'TRANSCENDENCE_SHARD':
        return {
          displayName: 'Transcendence Shard',
          icon: '💠',
          color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
          glow: 'shadow-yellow-200'
        };
      case 'KNOWLEDGE_CRYSTAL':
        return {
          displayName: 'Knowledge Crystal',
          icon: '🔹',
          color: 'bg-cyan-100 text-cyan-800 border-cyan-300',
          glow: 'shadow-cyan-200'
        };
      case 'WISDOM_ORB':
        return {
          displayName: 'Wisdom Orb',
          icon: '🌟',
          color: 'bg-indigo-100 text-indigo-800 border-indigo-300',
          glow: 'shadow-indigo-200'
        };
      default:
        return {
          displayName: 'Data Fragment',
          icon: '✨',
          color: 'bg-gray-100 text-gray-800 border-gray-300',
          glow: 'shadow-gray-200'
        };
    }
  };

  if (!isVisible || fragments.length === 0) return null;

  const animationClasses = {
    enter: 'opacity-0 translate-y-full scale-95',
    visible: 'opacity-100 translate-y-0 scale-100',
    exit: 'opacity-0 translate-y-full scale-95'
  };

  return (
    <div className="fixed bottom-4 right-4 z-50" data-cy="fragment-discovery-toast">
      <Card 
        className={cn(
          'w-80 border-2 border-cyan-300 bg-white shadow-xl transform transition-all duration-300 ease-out',
          'bg-gradient-to-br from-cyan-50 to-blue-50',
          animationClasses[animationPhase]
        )}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white p-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              <span className="font-bold">Data Fragment Discovered!</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-white hover:bg-white/20 p-1 h-auto"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Animated background particles */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(6)].map((_, i) => (
              <Star 
                key={i}
                className="absolute w-2 h-2 text-white opacity-60 animate-pulse"
                style={{
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${i * 0.3}s`
                }}
              />
            ))}
          </div>
        </div>

        <CardContent className="p-4 space-y-3">
          <div className="text-center text-sm text-muted-foreground">
            Your learning has crystallized into valuable data fragments!
          </div>

          {/* Fragment displays */}
          <div className="space-y-2">
            {fragments.map((fragment, index) => {
              const info = getFragmentInfo(fragment.type);
              return (
                <div
                  key={fragment.type}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-lg border-2 transition-all duration-300',
                    info.color,
                    info.glow,
                    'animate-pulse'
                  )}
                  style={{ animationDelay: `${index * 0.2}s` }}
                >
                  <div className="text-2xl animate-bounce" style={{ animationDelay: `${index * 0.1}s` }}>
                    {info.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{info.displayName}</div>
                    <div className="text-xs opacity-70">
                      Quantity discovered: {fragment.quantity}
                    </div>
                  </div>
                  <Badge variant="secondary" className="font-bold">
                    +{fragment.quantity}
                  </Badge>
                </div>
              );
            })}
          </div>

          {/* Discovery message */}
          <div className="bg-white/60 p-3 rounded-lg border border-cyan-200">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-cyan-500 mt-0.5 animate-spin" />
              <div className="text-xs text-cyan-700">
                <div className="font-medium">Cosmic Resonance Detected!</div>
                <div className="mt-1">
                  These fragments have been added to your collection. They may unlock
                  special features or reveal hidden knowledge as you gather more.
                </div>
              </div>
            </div>
          </div>

          {/* Action button */}
          <Button
            onClick={handleClose}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
            size="sm"
          >
            <Database className="w-4 h-4 mr-2" />
            Continue Exploring
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
