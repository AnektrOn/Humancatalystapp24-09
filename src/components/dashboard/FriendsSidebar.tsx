import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Friend {
  id: string;
  name: string;
  avatar: string;
  type: 'friend' | 'follower' | 'following' | 'suggestion';
}

interface FriendsSidebarData {
  friends_count: number;
  followers_count: number;
  following_count: number;
  total_connections: number;
}

export const FriendsSidebar: React.FC = () => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'friends' | 'followers' | 'following' | 'suggestions'>('friends');

  useEffect(() => {
    fetchFriendsData();
  }, []);

  const fetchFriendsData = async () => {
    try {
      setLoading(true);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('User error:', userError);
        return;
      }

      // Get friends data
      const { data: friendsData, error: friendsError } = await supabase
        .from('friends')
        .select(`
          id,
          status,
          user_id,
          friend_id,
          user_profile:profiles!friends_user_id_fkey(id, display_name, avatar_url),
          friend_profile:profiles!friends_friend_id_fkey(id, display_name, avatar_url)
        `)
        .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
        .eq('status', 'accepted');

      // Get followers data
      const { data: followersData, error: followersError } = await supabase
        .from('followers')
        .select(`
          id,
          follower_id,
          following_id,
          profiles!followers_follower_id_fkey(id, display_name, avatar_url)
        `)
        .eq('following_id', user.id);

      // Get following data
      const { data: followingData, error: followingError } = await supabase
        .from('followers')
        .select(`
          id,
          follower_id,
          following_id,
          profiles!followers_following_id_fkey(id, display_name, avatar_url)
        `)
        .eq('follower_id', user.id);

      // Get user suggestions
      const { data: suggestionsData, error: suggestionsError } = await supabase
        .from('user_suggestions')
        .select(`
          id,
          suggested_user_id,
          reason,
          score,
          profiles!user_suggestions_suggested_user_id_fkey(id, display_name, avatar_url)
        `)
        .eq('user_id', user.id)
        .order('score', { ascending: false })
        .limit(10);

      // Process friends data
      const processedFriends: Friend[] = [];
      
      if (friendsData) {
        friendsData.forEach(friend => {
          const isUser = friend.user_id === user.id;
          const otherUser = isUser ? friend.friend_profile : friend.user_profile;
          if (otherUser) {
            processedFriends.push({
              id: otherUser.id,
              name: otherUser.display_name || 'Unknown User',
              avatar: otherUser.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
              type: 'friend'
            });
          }
        });
      }

      // Process followers data
      if (followersData) {
        followersData.forEach(follower => {
          if (follower.profiles) {
            processedFriends.push({
              id: follower.profiles.id,
              name: follower.profiles.display_name || 'Unknown User',
              avatar: follower.profiles.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
              type: 'follower'
            });
          }
        });
      }

      // Process following data
      if (followingData) {
        followingData.forEach(following => {
          if (following.profiles) {
            processedFriends.push({
              id: following.profiles.id,
              name: following.profiles.display_name || 'Unknown User',
              avatar: following.profiles.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
              type: 'following'
            });
          }
        });
      }

      // Process suggestions data
      if (suggestionsData) {
        suggestionsData.forEach(suggestion => {
          if (suggestion.profiles) {
            processedFriends.push({
              id: suggestion.profiles.id,
              name: suggestion.profiles.display_name || 'Unknown User',
              avatar: suggestion.profiles.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
              type: 'suggestion'
            });
          }
        });
      }

      setFriends(processedFriends);
    } catch (err) {
      console.error('Error fetching friends data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFriendAction = (friendId: string, action: 'profile' | 'chat' | 'challenge') => {
    console.log(`${action} with user ${friendId}`);
    // Implement the actions here
  };

  const getFilteredFriends = () => {
    if (activeTab === 'suggestions') {
      return friends.filter(friend => friend.type === 'suggestion');
    }
    return friends.filter(friend => friend.type === activeTab);
  };

  const getTabCount = (tab: string) => {
    return friends.filter(friend => friend.type === tab).length;
  };

  if (loading) {
    return (
      <div className="w-16 bg-white/90 backdrop-blur-sm border-l border-gray-200 flex flex-col items-center py-6 space-y-4">
        <div className="text-xs text-muted-foreground font-medium mb-4">Friends</div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
        ))}
      </div>
    );
  }

  const filteredFriends = getFilteredFriends();
  const totalConnections = getTabCount('friends') + getTabCount('followers') + getTabCount('following');

  return (
    <div className="w-16 bg-white/90 backdrop-blur-sm border-l border-gray-200 flex flex-col items-center py-6 space-y-4">
      <div className="text-xs text-muted-foreground font-medium mb-4">Friends</div>
      
      {/* Tab indicators */}
      <div className="flex flex-col space-y-2 w-full px-2">
        <button
          onClick={() => setActiveTab('friends')}
          className={`text-xs px-2 py-1 rounded ${activeTab === 'friends' ? 'bg-blue-100 text-blue-600' : 'text-muted-foreground'}`}
        >
          F ({getTabCount('friends')})
        </button>
        <button
          onClick={() => setActiveTab('followers')}
          className={`text-xs px-2 py-1 rounded ${activeTab === 'followers' ? 'bg-blue-100 text-blue-600' : 'text-muted-foreground'}`}
        >
          FL ({getTabCount('followers')})
        </button>
        <button
          onClick={() => setActiveTab('following')}
          className={`text-xs px-2 py-1 rounded ${activeTab === 'following' ? 'bg-blue-100 text-blue-600' : 'text-muted-foreground'}`}
        >
          FG ({getTabCount('following')})
        </button>
        {totalConnections < 5 && (
          <button
            onClick={() => setActiveTab('suggestions')}
            className={`text-xs px-2 py-1 rounded ${activeTab === 'suggestions' ? 'bg-green-100 text-green-600' : 'text-muted-foreground'}`}
          >
            S ({getTabCount('suggestion')})
          </button>
        )}
      </div>

      {/* Friends list */}
      <div className="flex flex-col space-y-3 w-full px-2">
        {filteredFriends.slice(0, 8).map((friend) => (
          <div key={friend.id} className="relative group">
            <img 
              src={friend.avatar} 
              alt={friend.name}
              className="w-10 h-10 rounded-full border-2 border-white shadow-sm cursor-pointer hover:scale-110 transition-transform"
            />
            
            {/* Hover tooltip */}
            <div className="absolute right-full mr-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              <div className="bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                {friend.name}
                <div className="text-muted-foreground/60 text-[10px]">
                  {friend.type === 'friend' && 'Friend'}
                  {friend.type === 'follower' && 'Follower'}
                  {friend.type === 'following' && 'Following'}
                  {friend.type === 'suggestion' && 'Suggested'}
                </div>
              </div>
            </div>
            
            {/* Click menu */}
            <div className="absolute right-full mr-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              <div className="bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[120px]">
                <button 
                  onClick={() => handleFriendAction(friend.id, 'profile')}
                  className="w-full text-left px-3 py-1 text-xs text-foreground hover:bg-muted/20"
                >
                  Open Profile
                </button>
                <button 
                  onClick={() => handleFriendAction(friend.id, 'chat')}
                  className="w-full text-left px-3 py-1 text-xs text-foreground hover:bg-muted/20"
                >
                  Chat
                </button>
                <button 
                  onClick={() => handleFriendAction(friend.id, 'challenge')}
                  className="w-full text-left px-3 py-1 text-xs text-foreground hover:bg-muted/20"
                >
                  Challenge
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
