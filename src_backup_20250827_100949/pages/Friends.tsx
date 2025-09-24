import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  UserPlus, 
  Check, 
  X, 
  MessageCircle,
  ArrowLeft,
  UserCheck,
  Clock
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface Friend {
  id: string;
  display_name: string;
  first_name: string;
  last_name: string;
  avatar_url: string;
  last_seen: string;
  subscription_tier: string;
}

interface FriendRequest {
  id: string;
  user_id: string;
  friend_id: string;
  status: string;
  created_at: string;
  profiles: Friend;
}

const Friends = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user);

        if (!user) return;

        // Fetch accepted friends
        const { data: friendsData } = await supabase
          .from('friends')
          .select(`
            friend_id,
            profiles!friends_friend_id_fkey (
              id,
              display_name,
              first_name,
              last_name,
              avatar_url,
              last_seen,
              subscription_tier
            )
          `)
          .eq('user_id', user.id)
          .eq('status', 'accepted');

        if (friendsData) {
          const friendsList = friendsData.map(f => f.profiles).filter(Boolean);
          setFriends(friendsList as Friend[]);
        }

        // Fetch pending friend requests (incoming)
        const { data: requestsData } = await supabase
          .from('friends')
          .select(`
            id,
            user_id,
            friend_id,
            status,
            created_at,
            profiles!friends_user_id_fkey (
              id,
              display_name,
              first_name,
              last_name,
              avatar_url,
              last_seen,
              subscription_tier
            )
          `)
          .eq('friend_id', user.id)
          .eq('status', 'pending');

        if (requestsData) {
          setPendingRequests(requestsData as FriendRequest[]);
        }
      } catch (error) {
        console.error('Error fetching friends data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAcceptRequest = async (requestId: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('friends')
        .update({ status: 'accepted', accepted_at: new Date().toISOString() })
        .eq('id', requestId);

      if (error) throw error;

      // Remove from pending requests
      setPendingRequests(prev => prev.filter(req => req.id !== requestId));

      // Add to friends list
      const { data: newFriend } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (newFriend) {
        setFriends(prev => [...prev, newFriend]);
      }

      toast({
        title: "Friend Request Accepted",
        description: "You are now friends!",
      });
    } catch (error) {
      console.error('Error accepting friend request:', error);
      toast({
        title: "Error",
        description: "Failed to accept friend request",
        variant: "destructive"
      });
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('friends')
        .delete()
        .eq('id', requestId);

      if (error) throw error;

      setPendingRequests(prev => prev.filter(req => req.id !== requestId));

      toast({
        title: "Friend Request Rejected",
        description: "Friend request has been rejected",
      });
    } catch (error) {
      console.error('Error rejecting friend request:', error);
      toast({
        title: "Error",
        description: "Failed to reject friend request",
        variant: "destructive"
      });
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    try {
      const { error } = await supabase
        .from('friends')
        .delete()
        .or(`user_id.eq.${currentUser.id},friend_id.eq.${currentUser.id}`)
        .or(`user_id.eq.${friendId},friend_id.eq.${friendId}`);

      if (error) throw error;

      setFriends(prev => prev.filter(friend => friend.id !== friendId));

      toast({
        title: "Friend Removed",
        description: "Friend has been removed from your list",
      });
    } catch (error) {
      console.error('Error removing friend:', error);
      toast({
        title: "Error",
        description: "Failed to remove friend",
        variant: "destructive"
      });
    }
  };

  const getSubscriptionTierInfo = (tier: string) => {
    const tiers: Record<string, { name: string; bg: string; color: string }> = {
      'free': { name: 'Free User', bg: 'bg-gray-100', color: 'text-gray-700' },
      'paid': { name: 'Premium', bg: 'bg-blue-100', color: 'text-blue-700' },
      'teacher': { name: 'Teacher', bg: 'bg-green-100', color: 'text-green-700' },
      'admin': { name: 'Admin', bg: 'bg-red-100', color: 'text-red-700' },
    };
    return tiers[tier] || tiers['free'];
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" onClick={() => navigate('/app/social')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Community
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Friends</h1>
          <p className="text-gray-600">Manage your connections</p>
        </div>
      </div>

      <Tabs defaultValue="friends" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="friends" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Friends ({friends.length})
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Requests ({pendingRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="friends" className="space-y-6 mt-6">
          {friends.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No friends yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start connecting with other learners in the community
                </p>
                <Button onClick={() => navigate('/app/social')}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Find Friends
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {friends.map((friend) => {
                const tierInfo = getSubscriptionTierInfo(friend.subscription_tier);
                return (
                  <Card key={friend.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <Avatar className="w-16 h-16">
                          <AvatarImage src={friend.avatar_url} alt={friend.display_name || `${friend.first_name} ${friend.last_name}`} />
                          <AvatarFallback className="text-lg">
                            {friend.display_name 
                              ? friend.display_name.split(' ').map(n => n[0]).join('').slice(0, 2)
                              : `${friend.first_name?.[0] || ''}${friend.last_name?.[0] || ''}`
                            }
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">
                            {friend.display_name || `${friend.first_name} ${friend.last_name}`}
                          </h3>
                          <Badge variant="outline" className={`${tierInfo.bg} ${tierInfo.color} border-0 text-xs`}>
                            {tierInfo.name}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <p className="text-sm text-muted-foreground">
                          Last seen {new Date(friend.last_seen).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => navigate(`/app/profile/${friend.id}`)}
                        >
                          <UserCheck className="h-4 w-4 mr-1" />
                          View Profile
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => navigate(`/app/messages/${friend.id}`)}
                        >
                          <MessageCircle className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleRemoveFriend(friend.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="requests" className="space-y-6 mt-6">
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <UserPlus className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No pending requests</h3>
                <p className="text-muted-foreground">
                  You don't have any pending friend requests
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map((request) => {
                const tierInfo = getSubscriptionTierInfo(request.profiles.subscription_tier);
                return (
                  <Card key={request.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <Avatar className="w-16 h-16">
                          <AvatarImage src={request.profiles.avatar_url} alt={request.profiles.display_name || `${request.profiles.first_name} ${request.profiles.last_name}`} />
                          <AvatarFallback className="text-lg">
                            {request.profiles.display_name 
                              ? request.profiles.display_name.split(' ').map(n => n[0]).join('').slice(0, 2)
                              : `${request.profiles.first_name?.[0] || ''}${request.profiles.last_name?.[0] || ''}`
                            }
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">
                            {request.profiles.display_name || `${request.profiles.first_name} ${request.profiles.last_name}`}
                          </h3>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={`${tierInfo.bg} ${tierInfo.color} border-0 text-xs`}>
                              {tierInfo.name}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              {new Date(request.created_at).toLocaleDateString()}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleAcceptRequest(request.id, request.user_id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Accept
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleRejectRequest(request.id)}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => navigate(`/app/profile/${request.user_id}`)}
                        >
                          <UserCheck className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Friends; 