import React, { useState } from 'react';
import { CheckCircle, Circle, Lock, Users, Coins } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Friend {
  id: string;
  name: string;
  avatar: string;
  level: number;
  currentNode: number;
}

interface Quest {
  id: string;
  title: string;
  description: string;
  reward: number;
  completed: boolean;
}

interface ProgressMapProps {
  currentLevel: number;
  completedNodes: number[];
  totalNodes: number;
  friends: Friend[];
  currency: number;
  dailyQuests: Quest[];
}

export const ProgressMap = ({ 
  currentLevel, 
  completedNodes, 
  totalNodes, 
  friends, 
  currency,
  dailyQuests 
}: ProgressMapProps) => {
  const [showFriends, setShowFriends] = useState(false);
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);

  const currentNode = Math.max(...completedNodes) + 1;

  const renderNode = (nodeIndex: number) => {
    const isCompleted = completedNodes.includes(nodeIndex);
    const isCurrent = nodeIndex === currentNode;
    const isLocked = nodeIndex > currentNode;
    
    const nodeStyle = {
      left: `${20 + (nodeIndex % 4) * 20}%`,
      top: `${10 + Math.floor(nodeIndex / 4) * 15}%`,
    };

    const friendsAtNode = friends.filter(f => f.currentNode === nodeIndex);

    return (
      <div key={nodeIndex} className="absolute" style={nodeStyle}>
        {/* Path to next node */}
        {nodeIndex < totalNodes - 1 && (
          <div className="progress-path h-16 top-12 left-1/2" />
        )}
        
        {/* Node */}
        <div
          className={`progress-node relative ${
            isCompleted ? 'completed' : ''
          } ${isCurrent ? 'current' : ''} ${isLocked ? 'locked' : ''}`}
        >
          {isCompleted ? (
            <CheckCircle className="h-6 w-6 text-primary" />
          ) : isCurrent ? (
            <Circle className="h-6 w-6 text-primary" />
          ) : (
            <Lock className="h-4 w-4 text-muted-foreground" />
          )}
          
          {/* Friends at this node */}
          {showFriends && friendsAtNode.length > 0 && (
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex -space-x-1">
              {friendsAtNode.slice(0, 3).map((friend, idx) => (
                <div
                  key={friend.id}
                  className="w-6 h-6 rounded-full border-2 border-background"
                  style={{
                    backgroundImage: `url(${friend.avatar})`,
                    backgroundSize: 'cover',
                    zIndex: idx + 1
                  }}
                  title={friend.name}
                />
              ))}
              {friendsAtNode.length > 3 && (
                <div className="w-6 h-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs">
                  +{friendsAtNode.length - 3}
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Node label */}
        <div className="absolute top-14 left-1/2 transform -translate-x-1/2 text-xs text-center">
          <div className="text-primary font-medium">Level {Math.floor(nodeIndex / 5) + 1}</div>
          <div className="text-muted-foreground">Node {nodeIndex + 1}</div>
        </div>
      </div>
    );
  };

  const completeQuest = (questId: string) => {
    // In a real app, this would update the backend
    console.log('Completing quest:', questId);
  };

  return (
    <div className="space-y-6">
      {/* Currency Display */}
      <Card className="glass-card">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-currency" />
              <span className="text-lg font-semibold">{currency} Catalyst Coins</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFriends(!showFriends)}
              className="gap-2"
            >
              <Users className="h-4 w-4" />
              {showFriends ? 'Hide' : 'Show'} Friends
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Daily Quests */}
      <Card className="glass-card">
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Circle className="h-4 w-4 text-currency" />
            Daily Catalyst Quests
          </h3>
          <div className="space-y-2">
            {dailyQuests.map((quest) => (
              <div
                key={quest.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  quest.completed 
                    ? 'border-primary/30 bg-primary/10' 
                    : 'border-muted/30 bg-card hover:border-primary/20'
                }`}
              >
                <div className="flex-1">
                  <p className="font-medium text-sm">{quest.title}</p>
                  <p className="text-xs text-muted-foreground">{quest.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={quest.completed ? "default" : "outline"} className="gap-1">
                    <Coins className="h-3 w-3" />
                    {quest.reward}
                  </Badge>
                  {quest.completed ? (
                    <CheckCircle className="h-4 w-4 text-primary" />
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => completeQuest(quest.id)}
                    >
                      Complete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Progress Map */}
      <Card className="glass-card">
        <CardContent className="p-6">
          <div className="relative h-96 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-accent/5 rounded-lg" />
            
            {/* Render all nodes */}
            {Array.from({ length: totalNodes }, (_, i) => renderNode(i))}
            
            {/* Current level indicator */}
            <div className="absolute top-4 right-4 glass-card p-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{currentLevel}</div>
                <div className="text-xs text-muted-foreground">Current Level</div>
              </div>
            </div>
            
            {/* Progress indicator */}
            <div className="absolute bottom-4 left-4 right-4 glass-card p-3">
              <div className="flex justify-between text-sm text-muted-foreground mb-1">
                <span>Progress</span>
                <span>{completedNodes.length}/{totalNodes}</span>
              </div>
              <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                  style={{ width: `${(completedNodes.length / totalNodes) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};