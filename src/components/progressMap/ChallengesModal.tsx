import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Challenge } from '@/types/progressMap';

interface ChallengesModalProps {
  challenges: Challenge[];
  onClose: () => void;
}

export const ChallengesModal: React.FC<ChallengesModalProps> = ({ 
  challenges, 
  onClose 
}) => {
  const activeChallenges = challenges.filter(c => c.active);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Active Challenges</h3>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="space-y-4">
            {activeChallenges.map(challenge => (
              <div 
                key={challenge.id} 
                className="p-4 rounded-lg border border-green-200 bg-green-50"
              >
                <h5 className="font-medium text-sm">{challenge.title}</h5>
                <p className="text-xs text-gray-600 mt-1">
                  {challenge.participants.length} participant(s)
                </p>
                <div className="flex items-center justify-between mt-3">
                  <Badge variant="default" className="text-xs">
                    Active
                  </Badge>
                  <span className="text-xs font-medium text-green-600">
                    +{challenge.reward} XP
                  </span>
                </div>
              </div>
            ))}
            
            {activeChallenges.length === 0 && (
              <div className="text-center py-6 text-gray-500">
                <p className="text-sm">No active challenges</p>
                <p className="text-xs mt-1">Check back later for new challenges!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};