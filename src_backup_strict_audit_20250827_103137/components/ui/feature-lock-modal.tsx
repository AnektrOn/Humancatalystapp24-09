import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Lock, Zap, Crown, Star, User, ArrowRight, Coins } from 'lucide-react';
import { FeatureLockInfo, UserTier } from '@/types/accessControl';

interface FeatureLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
  lockInfo: FeatureLockInfo;
  currentTier: UserTier;
  currentPoints: number;
  onUnlockWithPoints: () => void;
  onUpgradeSubscription: () => void;
}

const tierIcons = {
  free: User,
  subscription: Zap,
  master: Star,
  ambassador: Crown,
  admin: Crown,
};

const tierColors = {
  free: 'bg-gray-500',
  subscription: 'bg-blue-500',
  master: 'bg-purple-500',
  ambassador: 'bg-yellow-500',
  admin: 'bg-red-500',
};

export const FeatureLockModal: React.FC<FeatureLockModalProps> = ({
  isOpen,
  onClose,
  featureName,
  lockInfo,
  currentTier,
  currentPoints,
  onUnlockWithPoints,
  onUpgradeSubscription,
}) => {
  const canUnlockWithPoints = lockInfo.requiredPoints && currentPoints >= lockInfo.requiredPoints;
  const Icon = tierIcons[currentTier];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-orange-500" />
            Feature Locked
          </DialogTitle>
          <DialogDescription>
            {featureName} is not available with your current access level
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Icon className="h-4 w-4" />
                Current Access Level
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tier:</span>
                <Badge className={`${tierColors[currentTier]} text-white capitalize`}>
                  {currentTier}
                </Badge>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-muted-foreground">Points:</span>
                <div className="flex items-center gap-1">
                  <Coins className="h-4 w-4 text-yellow-500" />
                  <span className="font-semibold">{currentPoints}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Unlock Options */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">Unlock Options:</h4>

            {/* Unlock with Points */}
            {lockInfo.requiredPoints && (
              <Card className={`border-2 ${canUnlockWithPoints ? 'border-green-200 bg-green-50 dark:bg-green-950' : 'border-red-200 bg-red-50 dark:bg-red-950'}`}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm flex items-center gap-2">
                        <Coins className="h-4 w-4 text-yellow-500" />
                        Unlock with Points
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Cost: {lockInfo.requiredPoints} points
                      </div>
                    </div>
                    <Button
                      size="sm"
                      disabled={!canUnlockWithPoints}
                      onClick={onUnlockWithPoints}
                      className={canUnlockWithPoints ? 'bg-green-600 hover:bg-green-700' : ''}
                    >
                      {canUnlockWithPoints ? 'Unlock' : 'Insufficient Points'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Upgrade Subscription */}
            <Card className="border-2 border-blue-200 bg-blue-50 dark:bg-blue-950">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <Zap className="h-4 w-4 text-blue-500" />
                      Upgrade to Subscription
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Get unlimited access to all features
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={onUpgradeSubscription}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Upgrade
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* XP Requirement */}
            {lockInfo.requiredXP && (
              <Card className="border-2 border-purple-200 bg-purple-50 dark:bg-purple-950">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm flex items-center gap-2">
                        <Star className="h-4 w-4 text-purple-500" />
                        Earn XP to Unlock
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Requires {lockInfo.requiredXP} XP
                      </div>
                    </div>
                    <Badge variant="outline" className="text-purple-600 border-purple-300">
                      XP Gated
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Additional Info */}
          <div className="text-xs text-muted-foreground p-3 bg-muted rounded-lg">
            <div className="font-semibold mb-1">How to earn more:</div>
            <ul className="space-y-1">
              <li>• Complete habits and daily tasks</li>
              <li>• Engage with the community</li>
              <li>• Take courses and quizzes</li>
              <li>• Refer friends with affiliate links</li>
            </ul>
          </div>

          <Button variant="outline" onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}; 