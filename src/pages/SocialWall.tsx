
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, MessageCircle, Share, Plus, Send, Users, Lightbulb, UserPlus, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CardEnhanced, CardHeader as CardHeaderEnhanced, CardContent as CardContentEnhanced, StatCard } from '@/components/ui/card-enhanced';
import { ButtonEnhanced, PillButton, IconButton, FAB } from '@/components/ui/button-enhanced';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import CommentsModal from '@/components/CommentsModal';

interface Post {
  id: string;
  author: string;
  initials: string;
  content: string;
  likes: number;
  comments: number;
  timestamp: string;
  type: 'achievement' | 'tip' | 'habit-suggestion';
  habitName?: string;
}

const mockPosts: Post[] = [
  {
    id: '1',
    author: 'Sarah Champion',
    initials: 'SC',
    content: 'Just hit my 30-day meditation streak! 🧘‍♀️ The key is starting with just 5 minutes. Anyone else finding peace in the chaos?',
    likes: 24,
    comments: 8,
    timestamp: '2 hours ago',
    type: 'achievement',
    habitName: 'Daily Meditation'
  },
  {
    id: '2',
    author: 'Mike Fitness',
    initials: 'MF',
    content: '💡 Pro tip: I put my workout clothes next to my bed every night. Makes it so much easier to get up and exercise! What are your motivation hacks?',
    likes: 18,
    comments: 12,
    timestamp: '4 hours ago',
    type: 'tip'
  },
  {
    id: '3',
    author: 'Emma Reader',
    initials: 'ER',
    content: 'New habit idea: "Learn 3 new words daily" 📚 I use a vocabulary app during my coffee break. Small but mighty!',
    likes: 15,
    comments: 6,
    timestamp: '6 hours ago',
    type: 'habit-suggestion',
    habitName: 'Daily Vocabulary'
  }
];

const SocialWall = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [postType, setPostType] = useState<'achievement' | 'tip' | 'habit-suggestion'>('tip');
  const [habitName, setHabitName] = useState('');
  const [activeTab, setActiveTab] = useState('feed');
  const [friends, setFriends] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const { addXP } = useUserProgress();

  // Load posts from database
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data: postsData, error } = await supabase
          .from('posts')
          .select(`
            id,
            content,
            likes_count,
            comments_count,
            created_at,
            user_id
          `)
          .eq('is_public', true)
          .eq('is_published', true)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching posts:', error);
          // Fallback to mock posts if database fails
          setPosts(mockPosts);
        } else if (postsData && postsData.length > 0) {
          // Fetch profile data for all posts
          const userIds = [...new Set(postsData.map(post => post.user_id))];
          const { data: profilesData } = await supabase
            .from('profiles')
            .select('id, display_name, first_name, last_name, avatar_url')
            .in('id', userIds);

          // Create a map of user profiles
          const profileMap = new Map();
          if (profilesData) {
            profilesData.forEach(profile => {
              profileMap.set(profile.id, profile);
            });
          }

          // Transform database posts to match our Post interface
          const transformedPosts: Post[] = postsData.map(post => {
            const profile = profileMap.get(post.user_id);
            const authorName = profile?.display_name || 
              `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim() || 
              'Unknown User';
            
            return {
              id: post.id,
              author: authorName,
              initials: authorName
                .split(' ')
                .map(n => n[0])
                .join('')
                .slice(0, 2),
              content: post.content,
              likes: post.likes_count || 0,
              comments: post.comments_count || 0,
              timestamp: getTimeAgo(post.created_at),
              type: 'tip', // Default type, you could add a type field to posts table
              habitName: undefined
            };
          });
          setPosts(transformedPosts);
        } else {
          // Fallback to mock posts if no database posts
          setPosts(mockPosts);
        }
      } catch (error) {
        console.error('Error fetching posts:', error);
        setPosts(mockPosts);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Load user's liked posts
  useEffect(() => {
    const fetchLikedPosts = async () => {
      if (!currentUser) return;

      try {
        const { data, error } = await supabase
          .from('post_likes')
          .select('post_id')
          .eq('user_id', currentUser.id);

        if (!error && data) {
          const likedPostIds = new Set(data.map(like => like.post_id));
          setLikedPosts(likedPostIds);
        }
      } catch (error) {
        console.error('Error fetching liked posts:', error);
      }
    };

    fetchLikedPosts();
  }, [currentUser]);

  // Helper function to format time ago
  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  // Create a test user for demo purposes
  useEffect(() => {
    const createTestUser = async () => {
      try {
        // Check if test user exists
        const { data: existingUser } = await supabase
          .from('profiles')
          .select('id, display_name')
          .eq('display_name', 'Sarah Champion')
          .single();

        if (!existingUser) {
          // Create a test user for demo
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { error } = await supabase
              .from('profiles')
              .insert([{
                id: '00000000-0000-0000-0000-000000000001',
                display_name: 'Sarah Champion',
                first_name: 'Sarah',
                last_name: 'Champion',
                avatar_url: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
                bio: 'Passionate about personal development and helping others grow.',
                email: 'sarah@example.com',
                level: 8,
                total_xp: 2450,
                streak_count: 15,
                subscription_tier: 'teacher',
                reach_count: 150,
                last_seen: new Date().toISOString(),
                created_at: new Date().toISOString()
              }]);

            if (error) {
              console.log('Test user already exists or error:', error);
            }
          }
        }
      } catch (error) {
        console.log('Error creating test user:', error);
      }
    };

    createTestUser();
  }, []);

  // Load current user and friends
  useEffect(() => {
    const fetchUserAndFriends = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user);

        if (user) {
          // Fetch friends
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
                last_seen
              )
            `)
            .eq('user_id', user.id)
            .eq('status', 'accepted');

          if (friendsData) {
            const friendsList = friendsData.map(f => f.profiles).filter(Boolean);
            setFriends(friendsList);
          }
        }
      } catch (error) {
        console.error('Error fetching user and friends:', error);
      }
    };

    fetchUserAndFriends();
  }, []);

  // Note: Posts are now saved to database, no need for localStorage

  const handleSubmitPost = async () => {
    if (!newPost.trim() || !currentUser) {
      toast({
        title: "Error",
        description: "Please sign in to create posts",
        variant: "destructive",
      });
      return;
    }

    try {
      // Create post in database
      const { data: postData, error } = await supabase
        .from('posts')
        .insert({
          content: newPost,
          user_id: currentUser.id,
          title: postType === 'achievement' ? 'Achievement Shared' :
                 postType === 'tip' ? 'Tip Shared' :
                 postType === 'habit-suggestion' ? `Habit: ${habitName}` : 'Post Shared',
          is_public: true,
          is_published: true,
          likes_count: 0,
          comments_count: 0
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating post:', error);
        toast({
          title: "Error",
          description: "Failed to create post",
          variant: "destructive",
        });
        return;
      }

      // Get user profile for the new post
      const { data: profileData } = await supabase
        .from('profiles')
        .select('display_name, first_name, last_name')
        .eq('id', currentUser.id)
        .single();

      const authorName = profileData?.display_name || 
        `${profileData?.first_name || ''} ${profileData?.last_name || ''}`.trim() || 
        'You';

      // Create post object for local state
      const newPostObj: Post = {
        id: postData.id,
        author: authorName,
        initials: authorName
          .split(' ')
          .map(n => n[0])
          .join('')
          .slice(0, 2),
        content: newPost,
        likes: 0,
        comments: 0,
        timestamp: 'just now',
        type: postType,
        habitName: postType === 'habit-suggestion' ? habitName : undefined
      };

      // Update local state
      setPosts([newPostObj, ...posts]);
      setNewPost('');
      setHabitName('');
      
      // Add XP for social interaction
      addXP(5, 'social-post');
      
      toast({
        title: "Post shared! 🎉",
        description: "Your post has been added to the community wall. +5 XP for social interaction!",
      });
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: "Error",
        description: "Failed to create post",
        variant: "destructive",
      });
    }
  };

  const handleOpenComments = (post: Post) => {
    setSelectedPost(post);
    setCommentsModalOpen(true);
  };

  const handleLike = async (postId: string) => {
    if (!currentUser) {
      toast({
        title: "Error",
        description: "Please sign in to like posts",
        variant: "destructive",
      });
      return;
    }

    try {
      const isLiked = likedPosts.has(postId);
      
      if (isLiked) {
        // Unlike
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', currentUser.id);

        if (error) throw error;

        setLikedPosts(prev => {
          const newSet = new Set(prev);
          newSet.delete(postId);
          return newSet;
        });

        setPosts(prevPosts => 
          prevPosts.map(post => 
            post.id === postId 
              ? { ...post, likes: Math.max(0, post.likes - 1) }
              : post
          )
        );

        // Update post likes count in database
        await supabase
          .from('posts')
          .update({ likes_count: Math.max(0, (posts.find(p => p.id === postId)?.likes || 1) - 1) })
          .eq('id', postId);

      } else {
        // Like
        const { error } = await supabase
          .from('post_likes')
          .insert({
            post_id: postId,
            user_id: currentUser.id
          });

        if (error) throw error;

        setLikedPosts(prev => new Set(prev).add(postId));
        setPosts(prevPosts => 
          prevPosts.map(post => 
            post.id === postId 
              ? { ...post, likes: post.likes + 1 }
              : post
          )
        );

        // Update post likes count in database
        await supabase
          .from('posts')
          .update({ likes_count: (posts.find(p => p.id === postId)?.likes || 0) + 1 })
          .eq('id', postId);

        addXP(5);
        toast({
          title: "Liked!",
          description: "You earned 5 XP for engaging with the community!",
        });
      }
    } catch (error) {
      console.error('Error handling like:', error);
      toast({
        title: "Error",
        description: "Failed to update like",
        variant: "destructive",
      });
    }
  };

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'achievement':
        return '🏆';
      case 'tip':
        return '💡';
      case 'habit-suggestion':
        return '🎯';
      default:
        return '💬';
    }
  };

  const getPostColor = (type: string) => {
    switch (type) {
      case 'achievement':
        return 'bg-yellow-100 text-yellow-800';
      case 'tip':
        return 'bg-blue-100 text-blue-800';
      case 'habit-suggestion':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const navigate = useNavigate();

  const handleUserClick = async (author: string) => {
    console.log('handleUserClick called with author:', author);
    if (author === 'You') return;
    
    try {
      // For demo purposes, let's create a simple mapping for mock users
      const mockUserMap: Record<string, string> = {
        'Sarah Champion': '11111111-1111-1111-1111-111111111111',
        'Mike Fitness': '22222222-2222-2222-2222-222222222222',
        'Emma Reader': '33333333-3333-3333-3333-333333333333',
        'Alex Rodriguez': '44444444-4444-4444-4444-444444444444',
        'Jessica Kim': '55555555-5555-5555-5555-555555555555',
        'David Wilson': '66666666-6666-6666-6666-666666666666',
        'EVOFX': 'b235bdc3-c161-4916-852b-a8849e1e8a86',
        'Note F0under': '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
        'You': currentUser?.id || '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
      };

      // Check if it's a mock user first
      if (mockUserMap[author]) {
        console.log('Found mock user, navigating to:', mockUserMap[author]);
        navigate(`/app/profile/${mockUserMap[author]}`);
        return;
      }

      // Try to find real user in database
      let { data: profileData, error } = await supabase
        .from('profiles')
        .select('id, display_name, first_name, last_name')
        .eq('display_name', author)
        .single();

      // If not found, try partial match
      if (error || !profileData) {
        const { data: partialMatch, error: partialError } = await supabase
          .from('profiles')
          .select('id, display_name, first_name, last_name')
          .or(`display_name.ilike.%${author}%,first_name.ilike.%${author}%,last_name.ilike.%${author}%`)
          .limit(1)
          .single();

        if (partialError || !partialMatch) {
          console.error('User not found:', author);
          toast({
            title: "User Not Found",
            description: `Could not find profile for ${author}. This might be a demo user.`,
            variant: "destructive"
          });
          return;
        }
        
        profileData = partialMatch;
      }

      console.log('Found real user, navigating to:', profileData.id);
      navigate(`/app/profile/${profileData.id}`);
    } catch (error) {
      console.error('Error finding user:', error);
      toast({
        title: "Error",
        description: "Failed to load user profile",
        variant: "destructive"
      });
    }
  };

  const mockFriends = [
    { id: 1, name: 'Sarah Champion', status: 'online', lastSeen: 'Active now', initials: 'SC' },
    { id: 2, name: 'Mike Fitness', status: 'offline', lastSeen: '2 hours ago', initials: 'MF' },
    { id: 3, name: 'Emma Reader', status: 'online', lastSeen: 'Active now', initials: 'ER' },
    { id: 4, name: 'Alex Turner', status: 'offline', lastSeen: '1 day ago', initials: 'AT' },
  ];

  const mockChats = [
    { id: 1, name: 'Habit Masters', lastMessage: 'Great progress everyone!', time: '2m ago', unread: 2 },
    { id: 2, name: 'Sarah Champion', lastMessage: 'Thanks for the motivation!', time: '1h ago', unread: 0 },
    { id: 3, name: 'Fitness Group', lastMessage: 'Who wants to join tomorrow?', time: '3h ago', unread: 1 },
  ];

  return (
    <div className="container mx-auto px-6 py-8 max-w-5xl relative z-10">
      {/* Enhanced Header */}
      <CardEnhanced variant="glass" size="sm" elevation="low" className="mb-8">
        <CardHeaderEnhanced
          icon={<Users className="w-7 h-7 text-fern" />}
          title="Learning Community"
          subtitle="Share your journey, connect with others, and grow together"
          action={
            <div className="flex items-center gap-3">
              <StatCard
                title="Members"
                value="1.2K"
                variant="primary"
              />
            </div>
          }
        />
      </CardEnhanced>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="mb-8">
          <TabsList className="grid w-full grid-cols-3 bg-glass-bg/50 backdrop-blur-sm border border-glass-border p-1 rounded-2xl">
            <TabsTrigger 
              value="feed" 
              className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Feed
            </TabsTrigger>
            <TabsTrigger 
              value="friends"
              className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Friends
            </TabsTrigger>
            <TabsTrigger 
              value="chat"
              className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="feed" className="space-y-6 mt-6">

      {/* Create Post */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-600" />
            Share with the Community
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant={postType === 'achievement' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPostType('achievement')}
            >
              🏆 Achievement
            </Button>
            <Button
              variant={postType === 'tip' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPostType('tip')}
            >
              💡 Tip
            </Button>
            <Button
              variant={postType === 'habit-suggestion' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPostType('habit-suggestion')}
            >
              🎯 New Habit
            </Button>
          </div>

          {postType === 'habit-suggestion' && (
            <Input
              placeholder="Habit name (e.g., 'Morning Stretching')"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
            />
          )}

          <Textarea
            placeholder={
              postType === 'achievement' 
                ? "Share your latest achievement..."
                : postType === 'tip'
                ? "Share a helpful tip..."
                : "Describe your habit idea..."
            }
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            rows={3}
          />

          <Button onClick={handleSubmitPost} className="w-full">
            <Send className="h-4 w-4 mr-2" />
            Share Post
          </Button>
        </CardContent>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.map((post) => (
          <Card key={post.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Avatar className="w-12 h-12 cursor-pointer" onClick={() => handleUserClick(post.author)}>
                  <AvatarFallback className="bg-gradient-to-br from-purple-400 to-blue-500 text-white font-bold">
                    {post.initials}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold cursor-pointer hover:text-primary" onClick={() => handleUserClick(post.author)}>{post.author}</h3>
                    <Badge variant="secondary" className={getPostColor(post.type)}>
                      {getPostIcon(post.type)} {post.type.replace('-', ' ')}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{post.timestamp}</span>
                  </div>

                  {post.habitName && (
                    <Badge variant="outline" className="mb-2">
                      {post.habitName}
                    </Badge>
                  )}

                  <p className="text-foreground mb-4">{post.content}</p>

                  <div className="flex items-center gap-6">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(post.id)}
                      className={`${likedPosts.has(post.id) ? 'text-red-500' : 'text-muted-foreground'} hover:text-red-500`}
                    >
                      <Heart className={`h-4 w-4 mr-1 ${likedPosts.has(post.id) ? 'fill-current' : ''}`} />
                      {post.likes}
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenComments(post)}
                      className="text-muted-foreground hover:text-blue-500"
                    >
                      <MessageCircle className="h-4 w-4 mr-1" />
                      {post.comments}
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-green-500"
                    >
                      <Share className="h-4 w-4 mr-1" />
                      Share
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
        </TabsContent>

        <TabsContent value="friends" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Friends List
              </CardTitle>
            </CardHeader>
            <CardContent>
              {friends.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No friends yet</p>
                  <p className="text-sm">Start connecting with other learners!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {friends.map((friend) => (
                    <div key={friend.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10 cursor-pointer" onClick={() => handleUserClick(friend.display_name || `${friend.first_name} ${friend.last_name}`)}>
                          <AvatarImage src={friend.avatar_url} alt={friend.display_name || `${friend.first_name} ${friend.last_name}`} />
                          <AvatarFallback className="bg-gradient-to-br from-purple-400 to-blue-500 text-white font-bold">
                            {friend.display_name 
                              ? friend.display_name.split(' ').map(n => n[0]).join('').slice(0, 2)
                              : `${friend.first_name?.[0] || ''}${friend.last_name?.[0] || ''}`
                            }
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium cursor-pointer hover:text-primary" onClick={() => handleUserClick(friend.display_name || `${friend.first_name} ${friend.last_name}`)}>
                            {friend.display_name || `${friend.first_name} ${friend.last_name}`}
                          </p>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            <span className="text-sm text-muted-foreground">
                              Last seen {new Date(friend.last_seen).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate(`/app/messages/${friend.id}`)}
                      >
                        <MessageCircle className="h-4 w-4 mr-1" />
                        Message
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chat" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Messages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">Open Messages</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Access your full messaging interface to chat with friends
                </p>
                <Button onClick={() => navigate('/app/messages')}>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Open Messages
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Users className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">1,247</div>
            <div className="text-sm opacity-90">Community Members</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Lightbulb className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">328</div>
            <div className="text-sm opacity-90">Habit Ideas Shared</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Heart className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">5,892</div>
            <div className="text-sm opacity-90">Encouragements Given</div>
          </CardContent>
        </Card>
      </div>

      {/* Comments Modal */}
      {selectedPost && (
        <CommentsModal
          isOpen={commentsModalOpen}
          onClose={() => {
            setCommentsModalOpen(false);
            setSelectedPost(null);
          }}
          postId={selectedPost.id}
          postContent={selectedPost.content}
        />
      )}
    </div>
  );
};

export default SocialWall;
