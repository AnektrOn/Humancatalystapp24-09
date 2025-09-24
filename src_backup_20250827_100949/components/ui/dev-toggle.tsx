import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Settings, Zap, Lock, Unlock } from 'lucide-react';
import { useUserProgress } from '@/hooks/useUserProgress';

export const DevToggle = () => {
  const { progress, setDevMode, isDevMode } = useUserProgress();

  const handleToggle = (checked: boolean) => {
    setDevMode(checked);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border rounded-lg shadow-lg p-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="dev-mode" className="text-sm font-medium">
              Dev Mode
            </Label>
          </div>
          <Switch
            id="dev-mode"
            checked={isDevMode}
            onCheckedChange={handleToggle}
          />
          <Badge variant={isDevMode ? "default" : "secondary"} className="text-xs">
            {isDevMode ? (
              <>
                <Unlock className="h-3 w-3 mr-1" />
                All Unlocked
              </>
            ) : (
              <>
                <Lock className="h-3 w-3 mr-1" />
                Normal
              </>
            )}
          </Badge>
        </div>
        {isDevMode && (
          <div className="mt-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Zap className="h-3 w-3" />
              {progress.totalXP.toLocaleString()} XP
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 