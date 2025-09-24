import React from 'react';
import { X, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Friend, Challenge } from '@/types/progressMap';

interface FriendsModalProps {
  friends: Friend[];
  challenges: Challenge[];
  onClose: () => void;
}

export const FriendsModal: React.FC<FriendsModalProps> = ({ 
  friends, 
  challenges, 
  onClose 
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Friends & Challenges</h3>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Friends Progress */}
          <div className="mb-6">
            <h4 className="font-semibold mb-4">Friends Progress</h4>
            <div className="space-y-4">
              {friends.map((friend, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
                    {friend.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{friend.name}</p>
                    <p className="text-sm text-gray-600">Level {friend.level} • {friend.section}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Flame className="w-3 h-3 text-orange-500" />
                      <span className="text-xs text-gray-500">{friend.streak} day streak</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Collaborative Challenges */}
          <div>
            <h4 className="font-semibold mb-4">Collaborative Challenges</h4>
            <div className="space-y-3">
              {challenges.map(challenge => (
                <div 
                  key={challenge.id} 
                  className={`p-4 rounded-lg border-2 transition-all ${
                    challenge.active ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h5 className="font-medium text-sm">{challenge.title}</h5>
                      <p className="text-xs text-gray-600 mt-1">
                        with {challenge.participants.join(', ')}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant={challenge.active ? "default" : "secondary"} className="text-xs">
                          {challenge.active ? 'Active' : 'Completed'}
                        </Badge>
                        <span className="text-xs text-gray-500">+{challenge.reward} XP</span>
                      </div>
                    </div>
                    {challenge.active && (
                      <Button size="sm" variant="outline" className="text-xs">
                        Join
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};