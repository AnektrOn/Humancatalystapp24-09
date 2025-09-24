
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Crown, 
  Users, 
  Plus, 
  Video, 
  DollarSign, 
  Shield, 
  Trophy,
  Star,
  Play,
  Lock,
  Zap
} from 'lucide-react';

interface Group {
  id: string;
  name: string;
  description: string;
  members: number;
  isPaid: boolean;
  price?: number;
  masterName: string;
  masterType: 'ambassador' | 'performer';
}

interface TaskLibrary {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme';
  category: string;
  description: string;
  videoUrl?: string;
}

const MasterHub = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [groups, setGroups] = useState<Group[]>([
    {
      id: '1',
      name: 'Elite Fitness Masters',
      description: 'Advanced workout routines and nutrition guidance',
      members: 245,
      isPaid: true,
      price: 29.99,
      masterName: 'Alex Champion',
      masterType: 'ambassador'
    },
    {
      id: '2',
      name: 'Mindfulness Warriors',
      description: 'Deep meditation and mental wellness practices',
      members: 189,
      isPaid: false,
      masterName: 'Sarah Zen',
      masterType: 'performer'
    }
  ]);

  const [taskLibrary, setTaskLibrary] = useState<TaskLibrary[]>([
    {
      id: '1',
      title: '100 Push-ups Challenge',
      difficulty: 'Hard',
      category: 'Fitness',
      description: 'Complete 100 push-ups in sets throughout the day',
      videoUrl: 'https://youtube.com/watch?v=example1'
    },
    {
      id: '2',
      title: '45-min Deep Meditation',
      difficulty: 'Extreme',
      category: 'Mindfulness',
      description: 'Extended meditation session for advanced practitioners',
      videoUrl: 'https://youtube.com/watch?v=example2'
    }
  ]);

  const userType = 'ambassador'; // This would come from auth context
  const userStats = {
    totalGroups: 3,
    totalMembers: 567,
    monthlyRevenue: 1249.50,
    topPerformer: true
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-700';
      case 'Medium': return 'bg-yellow-100 text-yellow-700';
      case 'Hard': return 'bg-orange-100 text-orange-700';
      case 'Extreme': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Crown className="h-8 w-8 text-yellow-500" />
          <h1 className="text-3xl font-bold text-gray-800">Master Hub</h1>
          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
            {userType === 'ambassador' ? 'Ambassador' : 'Top Performer'}
          </Badge>
        </div>
        <p className="text-gray-600">Shape the future of habit formation</p>
      </div>

      {/* Master Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Users className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">{userStats.totalGroups}</div>
            <div className="text-sm opacity-90">Active Groups</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Shield className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">{userStats.totalMembers}</div>
            <div className="text-sm opacity-90">Total Members</div>
          </CardContent>
        </Card>

        {userType === 'ambassador' && (
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <CardContent className="p-6 text-center">
              <DollarSign className="h-8 w-8 mx-auto mb-2" />
              <div className="text-2xl font-bold">${userStats.monthlyRevenue}</div>
              <div className="text-sm opacity-90">Monthly Revenue</div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white border-0">
          <CardContent className="p-6 text-center">
            <Trophy className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">
              {userStats.topPerformer ? 'Top 1%' : 'Elite'}
            </div>
            <div className="text-sm opacity-90">Performance Rank</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="groups">My Groups</TabsTrigger>
          <TabsTrigger value="library">Task Library</TabsTrigger>
          <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                    <Star className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium">New member joined Elite Fitness</p>
                      <p className="text-sm text-gray-500">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <Video className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium">Tutorial video uploaded</p>
                      <p className="text-sm text-gray-500">1 day ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Group
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Video className="h-4 w-4 mr-2" />
                  Upload Tutorial
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Zap className="h-4 w-4 mr-2" />
                  Add New Task
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="groups" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">My Groups</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Group
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groups.map((group) => (
              <Card key={group.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {group.name}
                        {group.isPaid && <Lock className="h-4 w-4 text-yellow-500" />}
                      </CardTitle>
                      <p className="text-sm text-gray-600 mt-1">{group.description}</p>
                    </div>
                    <Badge variant={group.masterType === 'ambassador' ? 'default' : 'secondary'}>
                      {group.masterType}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-gray-500">{group.members} members</span>
                    {group.isPaid && (
                      <span className="font-semibold text-green-600">${group.price}/month</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">Manage</Button>
                    <Button size="sm" variant="outline">
                      <Video className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="library" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Task Library</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {taskLibrary.map((task) => (
              <Card key={task.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg">{task.title}</h4>
                      <p className="text-gray-600 text-sm mt-1">{task.description}</p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Badge className={getDifficultyColor(task.difficulty)}>
                        {task.difficulty}
                      </Badge>
                      <Badge variant="outline">{task.category}</Badge>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">
                      Added to 3 groups
                    </span>
                    <div className="flex gap-2">
                      {task.videoUrl && (
                        <Button size="sm" variant="outline">
                          <Play className="h-4 w-4 mr-1" />
                          Video
                        </Button>
                      )}
                      <Button size="sm">Edit</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tutorials" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Tutorial Videos</h3>
            <Button>
              <Video className="h-4 w-4 mr-2" />
              Upload Tutorial
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center">
                  <Play className="h-12 w-12 text-purple-600" />
                </div>
                <CardContent className="p-4">
                  <h4 className="font-semibold mb-2">Advanced Push-up Techniques</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Master the perfect form for maximum results
                  </p>
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span>1.2k views</span>
                    <span>2 days ago</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MasterHub;
