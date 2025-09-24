import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Send, 
  ArrowLeft, 
  Users, 
  MessageCircle,
  UserPlus,
  Search
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  sender_name: string;
  sender_avatar: string;
}

interface ChatUser {
  id: string;
  display_name: string;
  first_name: string;
  last_name: string;
  avatar_url: string;
  last_seen: string;
}

const Messages = () => {
  const { userId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatUser, setChatUser] = useState<ChatUser | null>(null);
  const [friends, setFriends] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user);

        if (!user) return;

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
          setFriends(friendsList as ChatUser[]);
        }

        // If a specific user is selected, fetch their data and messages
        if (userId) {
          const { data: userData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

          if (userData) {
            setChatUser(userData);
            await fetchMessages(user.id, userId);
          }
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const fetchMessages = async (currentUserId: string, otherUserId: string) => {
    try {
      // For now, we'll use a simple approach - in a real app you'd have a messages table
      // This is a placeholder for the messaging functionality
      setMessages([]);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentUser || !chatUser) return;

    try {
      // For now, we'll just add to local state
      // In a real app, you'd save to the database
      const message: Message = {
        id: Date.now().toString(),
        sender_id: currentUser.id,
        receiver_id: chatUser.id,
        content: newMessage,
        created_at: new Date().toISOString(),
        sender_name: currentUser.email || 'You',
        sender_avatar: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png'
      };

      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      toast({
        title: "Message Sent",
        description: "Your message has been sent!",
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive"
      });
    }
  };

  const startChat = (user: ChatUser) => {
    setChatUser(user);
    navigate(`/app/messages/${user.id}`);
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
          <h1 className="text-3xl font-bold text-gray-800">Messages</h1>
          <p className="text-gray-600">Connect with your friends</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Friends List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Friends
              </CardTitle>
            </CardHeader>
            <CardContent>
              {friends.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No friends yet</p>
                  <p className="text-sm">Add friends to start messaging</p>
                  <Button 
                    onClick={() => navigate('/app/social')} 
                    className="mt-4"
                    variant="outline"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Find Friends
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {friends.map((friend) => (
                    <div
                      key={friend.id}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                        chatUser?.id === friend.id 
                          ? 'bg-primary/10 border border-primary/20' 
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => startChat(friend)}
                    >
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={friend.avatar_url} alt={friend.display_name || `${friend.first_name} ${friend.last_name}`} />
                        <AvatarFallback>
                          {friend.display_name 
                            ? friend.display_name.split(' ').map(n => n[0]).join('').slice(0, 2)
                            : `${friend.first_name?.[0] || ''}${friend.last_name?.[0] || ''}`
                          }
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {friend.display_name || `${friend.first_name} ${friend.last_name}`}
                        </p>
                        <p className="text-sm text-muted-foreground truncate">
                          Last seen {new Date(friend.last_seen).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-2">
          {chatUser ? (
            <Card className="h-[600px] flex flex-col">
              <CardHeader className="border-b">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={chatUser.avatar_url} alt={chatUser.display_name || `${chatUser.first_name} ${chatUser.last_name}`} />
                    <AvatarFallback>
                      {chatUser.display_name 
                        ? chatUser.display_name.split(' ').map(n => n[0]).join('').slice(0, 2)
                        : `${chatUser.first_name?.[0] || ''}${chatUser.last_name?.[0] || ''}`
                      }
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">
                      {chatUser.display_name || `${chatUser.first_name} ${chatUser.last_name}`}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Last seen {new Date(chatUser.last_seen).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col p-0">
                {/* Messages */}
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No messages yet</p>
                      <p className="text-sm">Start a conversation!</p>
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender_id === currentUser?.id ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.sender_id === currentUser?.id
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-gray-100'
                        }`}>
                          <p className="text-sm">{message.content}</p>
                          <p className={`text-xs mt-1 ${
                            message.sender_id === currentUser?.id
                              ? 'text-primary-foreground/70'
                              : 'text-muted-foreground'
                          }`}>
                            {new Date(message.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Message Input */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      className="flex-1"
                    />
                    <Button onClick={sendMessage} disabled={!newMessage.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="h-[600px] flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Select a friend to start chatting</h3>
                <p className="text-sm">Choose someone from your friends list to begin a conversation</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages; 