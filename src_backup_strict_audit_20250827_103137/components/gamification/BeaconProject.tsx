import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Zap, Star, Sparkles, Crown, ArrowUp, Info, Flame } from 'lucide-react';
import { BeaconService, BeaconStatus, BeaconUpgradeResult } from '@/services/beaconService';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

interface BeaconProjectProps {
  className?: string;
  compact?: boolean;
}

export const BeaconProject: React.FC<BeaconProjectProps> = ({ 
  className, 
  compact = false 
}) => {
  const [beaconStatus, setBeaconStatus] = useState<BeaconStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [upgradeAnimation, setUpgradeAnimation] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchBeaconStatus();
  }, []);

  const fetchBeaconStatus = async () => {
    setLoading(true);
    try {
      const status = await BeaconService.getBeaconStatus();
      setBeaconStatus(status);
    } catch (error) {
      console.error('Error fetching beacon status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async () => {
    if (!beaconStatus || !beaconStatus.can_upgrade) return;
    
    setUpgrading(true);
    try {
      const result: BeaconUpgradeResult = await BeaconService.upgradeBeacon();
      
      if (result.success) {
        // Trigger upgrade animation
        setUpgradeAnimation(true);
        setTimeout(() => setUpgradeAnimation(false), 2000);
        
        toast({
          title: "Beacon Upgraded! 🌟",
          description: result.message,
          variant: "default"
        });
        
        setShowUpgradeModal(false);
        
        // Refresh beacon status
        await fetchBeaconStatus();
      } else {
        toast({
          title: "Upgrade Failed",
          description: result.message,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error upgrading beacon:', error);
      toast({
        title: "Error",
        description: "Failed to upgrade beacon. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUpgrading(false);
    }
  };

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)} data-cy="beacon-project">
        <CardHeader>
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="h-32 bg-gray-200 rounded" />
            <div className="h-3 bg-gray-200 rounded w-3/4" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!beaconStatus) {
    return (
      <Card className={cn('border-dashed border-2 border-gray-300', className)}>
        <CardContent className="p-6 text-center space-y-3">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <Star className="w-6 h-6 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-700">Beacon Initialization</h3>
            <p className="text-sm text-gray-500 mt-1">
              Your beacon project is being prepared...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const visualConfig = BeaconService.getBeaconVisualConfig(
    beaconStatus.visual_state_json, 
    beaconStatus.current_level
  );
  
  const milestoneInfo = BeaconService.getMilestoneInfo(beaconStatus.current_level);
  const requirements = BeaconService.formatRequirements(beaconStatus.next_upgrade_requirements);

  if (compact) {
    return (
      <Card className={cn('border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 to-purple-50', className)} data-cy="beacon-project-compact">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <BeaconVisualization 
                  visualConfig={visualConfig} 
                  size="small" 
                  animate={upgradeAnimation}
                />
              </div>
              <div>
                <div className="font-semibold text-sm">Beacon Project</div>
                <div className="text-xs text-muted-foreground">Level {beaconStatus.current_level}</div>
              </div>
            </div>
            
            <div className="text-right">
              <Badge 
                className={cn('text-xs px-2 py-1')}
                style={{ backgroundColor: milestoneInfo.color + '20', color: milestoneInfo.color }}
              >
                {milestoneInfo.title}
              </Badge>
            </div>
          </div>
          
          {beaconStatus.can_upgrade && (
            <Button
              onClick={() => setShowUpgradeModal(true)}
              size="sm"
              className="w-full mt-3 bg-indigo-500 hover:bg-indigo-600"
            >
              <ArrowUp className="w-3 h-3 mr-1" />
              Upgrade Available
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card 
        className={cn(
          'relative overflow-hidden border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 to-purple-50',
          className
        )}
        data-cy="beacon-project"
      >
        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.1),transparent_70%)]" />
        
        <CardHeader className="relative">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-indigo-500" />
              The Beacon Project
            </div>
            <div className="flex items-center gap-2">
              <Badge 
                className="text-sm px-3 py-1"
                style={{ backgroundColor: milestoneInfo.color + '20', color: milestoneInfo.color }}
              >
                Level {beaconStatus.current_level}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowInfoModal(true)}
              >
                <Info className="w-4 h-4" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className="relative space-y-6">
          {/* Beacon Visualization */}
          <div className="flex justify-center">
            <BeaconVisualization 
              visualConfig={visualConfig} 
              size="large" 
              animate={upgradeAnimation}
            />
          </div>

          {/* Beacon Status */}
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold" style={{ color: milestoneInfo.color }}>
              {milestoneInfo.title}
            </h3>
            <p className="text-sm text-muted-foreground">
              {milestoneInfo.description}
            </p>
            <div className="text-xs text-muted-foreground">
              Total Investment: {beaconStatus.total_investment.toLocaleString()} Resources
            </div>
          </div>

          {/* Upgrade Section */}
          {beaconStatus.next_upgrade_title ? (
            <div className="space-y-4">
              <div className="text-center">
                <h4 className="font-semibold text-indigo-700">Next Upgrade Available</h4>
                <p className="text-sm font-medium">{beaconStatus.next_upgrade_title}</p>
                {beaconStatus.next_upgrade_description && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {beaconStatus.next_upgrade_description}
                  </p>
                )}
              </div>

              {requirements.length > 0 && (
                <div className="bg-white/60 p-3 rounded-lg border border-indigo-200">
                  <div className="text-xs font-medium text-indigo-700 mb-2">Requirements:</div>
                  <div className="grid grid-cols-1 gap-1">
                    {requirements.map((req, index) => (
                      <div key={index} className="text-xs text-gray-600">
                        • {req}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button
                onClick={() => setShowUpgradeModal(true)}
                disabled={!beaconStatus.can_upgrade}
                className={cn(
                  'w-full py-3 font-bold transition-all duration-300',
                  beaconStatus.can_upgrade 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 hover:scale-105' 
                    : 'bg-gray-300 cursor-not-allowed'
                )}
                data-cy="beacon-upgrade-button"
              >
                {beaconStatus.can_upgrade ? (
                  <div className="flex items-center gap-2">
                    <ArrowUp className="w-4 h-4" />
                    Upgrade Beacon
                    <Sparkles className="w-4 h-4" />
                  </div>
                ) : (
                  'Insufficient Resources'
                )}
              </Button>
            </div>
          ) : (
            <div className="text-center py-4">
              <Crown className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <div className="font-bold text-yellow-700">Maximum Level Reached!</div>
              <div className="text-sm text-muted-foreground">
                Your beacon has achieved ultimate transcendence
              </div>
            </div>
          )}

          {/* Progress to Next Milestone */}
          {beaconStatus.upgrades_available > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Upgrades Available</span>
                <span>{beaconStatus.upgrades_available} remaining</span>
              </div>
              <Progress 
                value={((50 - beaconStatus.upgrades_available) / 50) * 100} 
                className="h-2"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upgrade Confirmation Modal */}
      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent data-cy="beacon-upgrade-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-indigo-500" />
              Upgrade Beacon to Level {beaconStatus.current_level + 1}
            </DialogTitle>
            <DialogDescription>
              {beaconStatus.next_upgrade_title}: {beaconStatus.next_upgrade_description}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="text-center space-y-4">
              <div className="p-6 bg-indigo-50 rounded-full mx-auto w-fit">
                <ArrowUp className="w-8 h-8 text-indigo-500" />
              </div>
              
              <div>
                <h3 className="font-bold text-lg">Beacon Transformation</h3>
                <p className="text-sm text-muted-foreground">
                  This upgrade will permanently enhance your beacon's power and appearance.
                </p>
              </div>
            </div>

            {requirements.length > 0 && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="font-semibold mb-2">Resources Required:</div>
                <div className="space-y-1">
                  {requirements.map((req, index) => (
                    <div key={index} className="text-sm flex items-center gap-2">
                      <Flame className="w-3 h-3 text-orange-500" />
                      {req}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowUpgradeModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              
              <Button
                onClick={handleUpgrade}
                disabled={upgrading || !beaconStatus.can_upgrade}
                className="flex-1 bg-indigo-500 hover:bg-indigo-600"
              >
                {upgrading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Upgrading...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Upgrade Now
                  </div>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Info Modal */}
      <Dialog open={showInfoModal} onOpenChange={setShowInfoModal}>
        <DialogContent data-cy="beacon-info-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-indigo-500" />
              The Beacon Project
            </DialogTitle>
            <DialogDescription>
              Your personal cosmic beacon that grows stronger with your journey
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="bg-indigo-50 p-4 rounded-lg">
              <h4 className="font-semibold text-indigo-700 mb-2">What is the Beacon Project?</h4>
              <p className="text-sm text-indigo-600">
                Your beacon is a manifestation of your learning journey and cosmic growth. 
                As you collect fragments and gain experience, you can invest these resources 
                to upgrade your beacon, unlocking new visual effects and symbolic milestones.
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-700 mb-2">How to Upgrade</h4>
              <p className="text-sm text-purple-600">
                Collect data fragments through learning activities, then invest them along 
                with your experience points to upgrade your beacon. Each upgrade transforms 
                its appearance and brings you closer to ultimate transcendence.
              </p>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="font-semibold text-yellow-700 mb-2">Major Milestones</h4>
              <div className="text-sm text-yellow-600 space-y-1">
                <div>• Level 10: First Ascension</div>
                <div>• Level 20: Second Ascension</div>
                <div>• Level 25: Third Ascension</div>
                <div>• Level 50: The Human Catalyst</div>
              </div>
            </div>

            <Button 
              onClick={() => setShowInfoModal(false)}
              className="w-full"
              variant="outline"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Beacon visualization component
interface BeaconVisualizationProps {
  visualConfig: any;
  size: 'small' | 'medium' | 'large';
  animate?: boolean;
}

const BeaconVisualization: React.FC<BeaconVisualizationProps> = ({ 
  visualConfig, 
  size, 
  animate = false 
}) => {
  const sizeClasses = {
    small: 'w-12 h-12',
    medium: 'w-20 h-20',
    large: 'w-32 h-32'
  };

  const orbitalCount = Math.min(visualConfig.orbitals || 0, 6);

  return (
    <div className={cn('relative flex items-center justify-center', sizeClasses[size])}>
      {/* Aura Effect */}
      {visualConfig.aura !== 'none' && (
        <div 
          className={cn(
            'absolute inset-0 rounded-full animate-pulse',
            animate && 'animate-ping'
          )}
          style={{
            background: visualConfig.auraColor,
            opacity: visualConfig.glowIntensity,
            transform: `scale(${1.2 + visualConfig.sizeMultiplier * 0.2})`
          }}
        />
      )}

      {/* Orbital Rings */}
      {Array.from({ length: orbitalCount }, (_, i) => (
        <div
          key={i}
          className={cn(
            'absolute border-2 rounded-full opacity-60',
            animate && 'animate-spin'
          )}
          style={{
            width: `${60 + i * 20}%`,
            height: `${60 + i * 20}%`,
            borderColor: visualConfig.orbitalColor,
            animationDuration: `${3 + i}s`,
            animationDirection: i % 2 === 0 ? 'normal' : 'reverse'
          }}
        >
          {/* Orbital Particles */}
          <div
            className="absolute w-1 h-1 rounded-full -top-0.5 -right-0.5"
            style={{ backgroundColor: visualConfig.orbitalColor }}
          />
        </div>
      ))}

      {/* Core Crystal */}
      <div 
        className={cn(
          'relative rounded-full border-4 flex items-center justify-center',
          animate && 'animate-pulse'
        )}
        style={{
          width: `${40 * visualConfig.sizeMultiplier}%`,
          height: `${40 * visualConfig.sizeMultiplier}%`,
          background: visualConfig.coreColor,
          borderColor: visualConfig.coreColor,
          boxShadow: `0 0 ${20 * visualConfig.glowIntensity}px ${visualConfig.coreColor}`,
          transform: animate ? 'scale(1.2)' : 'scale(1)',
          transition: 'transform 0.3s ease'
        }}
      >
        {/* Inner glow */}
        <div 
          className="absolute inset-1 rounded-full opacity-80 animate-pulse"
          style={{
            background: `radial-gradient(circle, ${visualConfig.coreColor}, transparent)`,
            animationDuration: visualConfig.pulseSpeed
          }}
        />
        
        {/* Level indicator */}
        <div className="relative z-10 text-white text-xs font-bold">
          {size === 'large' && visualConfig.level}
        </div>
      </div>
    </div>
  );
};
