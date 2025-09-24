import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Crown, Star, Zap, User, Shield } from 'lucide-react';
import { UserTier } from '@/types/accessControl';

interface TierToggleProps {
  currentTier: UserTier;
  onTierChange: (tier: UserTier) => void;
  xp: number;
  points: number;
  affiliateLinks: number;
}

const tierConfig = {
  free: {
    name: 'Free User',
    icon: User,
    color: 'bg-gray-500',
    description: 'Basic access with habit tracking',
    features: ['Dashboard', 'Habits', '5 Affiliate Links'],
  },
  subscription: {
    name: 'Subscription',
    icon: Zap,
    color: 'bg-blue-500',
    description: 'Full platform access with XP gating',
    features: ['All Features', '100+ Affiliate Links', 'XP-Based Unlocks'],
  },
  master: {
    name: 'Master',
    icon: Star,
    color: 'bg-purple-500',
    description: 'Content creator with enhanced limits',
    features: ['Creator Tools', '300 Affiliate Links', 'Course Creation'],
  },
  ambassador: {
    name: 'Ambassador',
    icon: Crown,
    color: 'bg-yellow-500',
    description: 'Maximum creator capabilities',
    features: ['All Creator Tools', '300 Affiliate Links', 'Group Management'],
  },
  admin: {
    name: 'Admin',
    icon: Shield,
    color: 'bg-red-500',
    description: 'Complete platform control',
    features: ['All Access', '1000 Affiliate Links', 'System Control'],
  },
};

export const TierToggle: React.FC<TierToggleProps> = ({
  currentTier,
  onTierChange,
  xp,
  points,
  affiliateLinks,
}) => {
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Tier Testing Panel
        </CardTitle>
        <CardDescription>
          Switch between different user tiers to test access control and feature gating
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Status */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted rounded-lg">
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Current Tier</div>
            <Badge className={`${tierConfig[currentTier].color} text-white`}>
              {tierConfig[currentTier].name}
            </Badge>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">XP</div>
            <div className="font-semibold">{xp}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Points</div>
            <div className="font-semibold">{points}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Affiliate Links</div>
            <div className="font-semibold">{affiliateLinks}</div>
          </div>
        </div>

        {/* Tier Selection */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {(Object.keys(tierConfig) as UserTier[]).map((tier) => {
            const config = tierConfig[tier];
            const Icon = config.icon;
            const isActive = currentTier === tier;

            return (
              <Button
                key={tier}
                variant={isActive ? "default" : "outline"}
                className={`h-auto p-4 flex flex-col items-center gap-2 ${
                  isActive ? config.color : ''
                }`}
                onClick={() => onTierChange(tier)}
              >
                <Icon className="h-6 w-6" />
                <div className="text-center">
                  <div className="font-semibold text-sm">{config.name}</div>
                  <div className="text-xs opacity-80">{config.description}</div>
                </div>
              </Button>
            );
          })}
        </div>

        {/* Current Tier Details */}
        <div className="mt-6">
          <h3 className="font-semibold mb-3">Current Tier Features:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {tierConfig[currentTier].features.map((feature, index) => (
              <Badge key={index} variant="secondary" className="justify-center">
                {feature}
              </Badge>
            ))}
          </div>
        </div>

        {/* Testing Instructions */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            Testing Instructions:
          </h4>
          <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <li>• <strong>Free:</strong> Try accessing locked features - should show unlock prompts</li>
            <li>• <strong>Subscription:</strong> All features available but some may require XP</li>
            <li>• <strong>Master/Ambassador:</strong> Focus on creator tools and content creation</li>
            <li>• <strong>Admin:</strong> Complete access to all features and system controls</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}; 