import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Database, Info, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface UserFragment {
  fragment_type: string;
  quantity: number;
  last_earned: string;
  display_name: string;
  description: string;
  icon: string;
}

interface FragmentTrackerProps {
  className?: string;
  compact?: boolean;
}

export const FragmentTracker: React.FC<FragmentTrackerProps> = ({ 
  className, 
  compact = false 
}) => {
  const [fragments, setFragments] = useState<UserFragment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFragment, setSelectedFragment] = useState<UserFragment | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchUserFragments();
  }, []);

  const fetchUserFragments = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.rpc('get_user_fragments', {
        user_uuid: user.id
      });

      if (error) {
        console.error('Error fetching fragments:', error);
        // Fallback - show empty state
        setFragments([]);
        return;
      }

      setFragments(data || []);
    } catch (error) {
      console.error('Error fetching fragments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFragmentRarityColor = (fragmentType: string) => {
    switch (fragmentType) {
      case 'SPARK_FRAGMENT':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'INSIGHT_FRAGMENT':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'TRANSFORMATION_FRAGMENT':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'TRANSCENDENCE_SHARD':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'KNOWLEDGE_CRYSTAL':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'WISDOM_ORB':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const openFragmentDetails = (fragment: UserFragment) => {
    setSelectedFragment(fragment);
    setShowDetailsModal(true);
  };

  const totalFragments = fragments.reduce((sum, fragment) => sum + fragment.quantity, 0);

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)} data-cy="fragment-tracker">
        <CardHeader>
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 bg-gray-200 rounded w-3/4" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (compact) {
    return (
      <Card className={cn('border-dashed border-2', className)} data-cy="fragment-tracker-compact">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-500" />
              <span className="text-sm font-medium">Data Fragments</span>
            </div>
            <Badge variant="outline" className="bg-cyan-50 text-cyan-700">
              {totalFragments}
            </Badge>
          </div>
          
          {fragments.length > 0 && (
            <div className="flex gap-1 mt-2 flex-wrap">
              {fragments.slice(0, 4).map((fragment) => (
                <div
                  key={fragment.fragment_type}
                  className="flex items-center gap-1 text-xs"
                  title={`${fragment.display_name}: ${fragment.quantity}`}
                >
                  <span>{fragment.icon}</span>
                  <span className="font-mono">{fragment.quantity}</span>
                </div>
              ))}
              {fragments.length > 4 && (
                <span className="text-xs text-muted-foreground">...</span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className={cn('relative overflow-hidden', className)} data-cy="fragment-tracker">
        {/* Background effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-purple-500/5" />
        
        <CardHeader className="relative">
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-500" />
            Data Fragment Collection
            <Badge variant="outline" className="bg-cyan-50 text-cyan-700">
              {totalFragments} total
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="relative space-y-4">
          {fragments.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <Database className="w-12 h-12 text-gray-300 mx-auto" />
              <div className="text-gray-500">
                <div className="font-medium">No fragments collected yet</div>
                <div className="text-sm">Complete lessons and quizzes to discover data fragments!</div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {fragments.map((fragment) => (
                <div
                  key={fragment.fragment_type}
                  className={cn(
                    'relative p-3 rounded-lg border-2 cursor-pointer transition-all duration-200',
                    'hover:scale-105 hover:shadow-md',
                    getFragmentRarityColor(fragment.fragment_type)
                  )}
                  onClick={() => openFragmentDetails(fragment)}
                >
                  <div className="flex items-center gap-2">
                    <div className="text-2xl">{fragment.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">
                        {fragment.display_name}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs opacity-70">Qty:</span>
                        <Badge variant="secondary" className="text-xs px-1 py-0">
                          {fragment.quantity}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  {/* Recently earned indicator */}
                  {new Date(fragment.last_earned).getTime() > Date.now() - 24 * 60 * 60 * 1000 && (
                    <div className="absolute -top-1 -right-1">
                      <Sparkles className="w-3 h-3 text-yellow-500 animate-pulse" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {fragments.length > 0 && (
            <div className="text-center text-xs text-muted-foreground">
              Click on fragments to learn more about their properties
            </div>
          )}
        </CardContent>
      </Card>

      {/* Fragment Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-md" data-cy="fragment-details-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-500" />
              Fragment Analysis
            </DialogTitle>
            <DialogDescription>
              Detailed information about your collected data fragment
            </DialogDescription>
          </DialogHeader>

          {selectedFragment && (
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center space-y-4">
                <div className={cn(
                  'p-6 rounded-full border-4',
                  getFragmentRarityColor(selectedFragment.fragment_type)
                )}>
                  <div className="text-4xl">{selectedFragment.icon}</div>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="text-xl font-bold">{selectedFragment.display_name}</h3>
                  <Badge className={cn('text-sm px-3 py-1', getFragmentRarityColor(selectedFragment.fragment_type))}>
                    {selectedFragment.fragment_type.replace('_', ' ')}
                  </Badge>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    {selectedFragment.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      {selectedFragment.quantity}
                    </div>
                    <div className="text-xs text-muted-foreground">Collected</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm font-medium">
                      {new Date(selectedFragment.last_earned).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Last Found</div>
                  </div>
                </div>

                <div className="w-full p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-700">
                      <div className="font-medium mb-1">Fragment Properties:</div>
                      <div>
                        Data fragments are mysterious crystallizations of knowledge that appear
                        randomly during your learning journey. Each type resonates with
                        different schools of cosmic wisdom.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Button 
                onClick={() => setShowDetailsModal(false)}
                className="w-full"
                variant="outline"
              >
                Close Analysis
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
