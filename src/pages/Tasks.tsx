import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  CheckSquare, 
  Clock, 
  Target, 
  Zap, 
  Calendar,
  Plus,
  Search,
  Filter,
  SortAsc,
  MoreVertical,
  Edit,
  Trash2,
  Flag,
  FileText,
  Link,
  Image,
  CheckCircle,
  Circle,
  AlertCircle,
  TrendingUp,
  CalendarDays,
  Tag,
  Users,
  BookOpen,
  Briefcase,
  Heart,
  MessageSquare
} from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '@/types/elearning';

// TODO: Replace mockTasks and all task state with Supabase tasks, subtasks, and progress data
// TODO: Add loading and error state for tasks fetch
// TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
// TODO: Remove all console.log and debug code
const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Complete React Fundamentals Course',
    description: 'Finish the React basics course and complete all exercises to strengthen your foundation.',
    priority: 'high',
    status: 'in-progress',
    category: 'learning',
    xpReward: 150,
    estimatedTime: 120,
    dueDate: new Date('2024-01-25'),
    tags: ['react', 'frontend', 'javascript'],
    subtasks: [
      { id: '1-1', title: 'Watch introduction videos', completed: true, xpReward: 10 },
      { id: '1-2', title: 'Complete component exercises', completed: true, xpReward: 20 },
      { id: '1-3', title: 'Build mini project', completed: false, xpReward: 30 },
      { id: '1-4', title: 'Take final assessment', completed: false, xpReward: 40 },
    ],
    attachments: [
      { id: '1', name: 'Course Syllabus', type: 'file', url: '/files/syllabus.pdf' },
      { id: '2', name: 'React Documentation', type: 'link', url: 'https://react.dev' },
    ],
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    title: 'Daily Meditation Practice',
    description: 'Practice mindfulness meditation for 15 minutes to improve focus and reduce stress.',
    priority: 'medium',
    status: 'pending',
    category: 'health',
    xpReward: 25,
    estimatedTime: 15,
    dueDate: new Date('2024-01-20'),
    tags: ['meditation', 'wellness', 'daily'],
    subtasks: [
      { id: '2-1', title: 'Find quiet space', completed: false, xpReward: 5 },
      { id: '2-2', title: 'Set timer for 15 minutes', completed: false, xpReward: 5 },
      { id: '2-3', title: 'Complete meditation session', completed: false, xpReward: 15 },
    ],
    createdAt: new Date('2024-01-18'),
  },
  {
    id: '3',
    title: 'Prepare Presentation for Team Meeting',
    description: 'Create a presentation about the Q4 project updates for the upcoming team meeting.',
    priority: 'urgent',
    status: 'pending',
    category: 'work',
    xpReward: 100,
    estimatedTime: 90,
    dueDate: new Date('2024-01-22'),
    tags: ['presentation', 'work', 'team'],
    subtasks: [
      { id: '3-1', title: 'Gather project data', completed: false, xpReward: 20 },
      { id: '3-2', title: 'Create slides', completed: false, xpReward: 40 },
      { id: '3-3', title: 'Practice presentation', completed: false, xpReward: 40 },
    ],
    attachments: [
      { id: '3', name: 'Q4 Data Report', type: 'file', url: '/files/q4-report.xlsx' },
    ],
    createdAt: new Date('2024-01-19'),
  },
  {
    id: '4',
    title: 'Read "Atomic Habits" Book',
    description: 'Read the first 3 chapters of Atomic Habits to learn about habit formation.',
    priority: 'low',
    status: 'completed',
    category: 'learning',
    xpReward: 75,
    estimatedTime: 60,
    dueDate: new Date('2024-01-18'),
    completedAt: new Date('2024-01-17'),
    tags: ['reading', 'habits', 'self-improvement'],
    subtasks: [
      { id: '4-1', title: 'Read Chapter 1', completed: true, xpReward: 25 },
      { id: '4-2', title: 'Read Chapter 2', completed: true, xpReward: 25 },
      { id: '4-3', title: 'Read Chapter 3', completed: true, xpReward: 25 },
    ],
    createdAt: new Date('2024-01-10'),
  },
  {
    id: '5',
    title: 'Connect with 3 New Friends',
    description: 'Reach out to 3 new people in the learning community to expand your network.',
    priority: 'medium',
    status: 'in-progress',
    category: 'social',
    xpReward: 50,
    estimatedTime: 30,
    dueDate: new Date('2024-01-23'),
    tags: ['networking', 'social', 'community'],
    subtasks: [
      { id: '5-1', title: 'Send friend request to Alex', completed: true, xpReward: 15 },
      { id: '5-2', title: 'Message Sarah about study group', completed: true, xpReward: 15 },
      { id: '5-3', title: 'Join community discussion', completed: false, xpReward: 20 },
    ],
    createdAt: new Date('2024-01-16'),
  },
];

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  urgent: 'bg-red-100 text-red-800',
};

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  'in-progress': 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  overdue: 'bg-red-100 text-red-800',
};

const categoryIcons = {
  learning: BookOpen,
  personal: Heart,
  work: Briefcase,
  health: Heart,
  social: Users,
};

const categoryColors = {
  learning: 'bg-purple-100 text-purple-800',
  personal: 'bg-pink-100 text-pink-800',
  work: 'bg-blue-100 text-blue-800',
  health: 'bg-green-100 text-green-800',
  social: 'bg-orange-100 text-orange-800',
};

export default function Tasks() {
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<TaskPriority | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // TODO: Replace mockTasks and all task state with Supabase tasks, subtasks, and progress data
  // TODO: Add loading and error state for tasks fetch
  // TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
  // TODO: Remove all console.log and debug code
  const filteredTasks = mockTasks.filter(task => {
    const matchesStatus = selectedStatus === 'all' || task.status === selectedStatus;
    const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
    const matchesCategory = selectedCategory === 'all' || task.category === selectedCategory;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
  });

  const getPriorityIcon = (priority: TaskPriority) => {
    switch (priority) {
      case 'low': return <Circle className="h-4 w-4 text-gray-500" />;
      case 'medium': return <Flag className="h-4 w-4 text-blue-500" />;
      case 'high': return <AlertCircle className="h-4 w-4 text-orange-500" />;
      case 'urgent': return <AlertCircle className="h-4 w-4 text-red-500" />;
      default: return <Circle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'pending': return <Circle className="h-4 w-4 text-yellow-500" />;
      case 'in-progress': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'overdue': return <AlertCircle className="h-4 w-4 text-red-500" />;
      default: return <Circle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getAttachmentIcon = (type: string) => {
    switch (type) {
      case 'file': return <FileText className="h-4 w-4" />;
      case 'link': return <Link className="h-4 w-4" />;
      case 'image': return <Image className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getDaysUntilDue = (dueDate: Date) => {
    const now = new Date();
    const diff = dueDate.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days < 0) return `${Math.abs(days)} days overdue`;
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return `Due in ${days} days`;
  };

  const getSubtaskProgress = (task: Task) => {
    if (!task.subtasks || task.subtasks.length === 0) return 0;
    const completed = task.subtasks.filter(subtask => subtask.completed).length;
    return (completed / task.subtasks.length) * 100;
  };

  const getTotalXPEarned = () => {
    return mockTasks
      .filter(task => task.status === 'completed')
      .reduce((sum, task) => sum + task.xpReward, 0);
  };

  const getTasksByStatus = (status: TaskStatus) => {
    return mockTasks.filter(task => task.status === status).length;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <CheckSquare className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Tasks</h1>
        </div>
        <p className="text-muted-foreground">
          Organize your learning journey with structured tasks and track your progress.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CheckSquare className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold">{mockTasks.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{getTasksByStatus('completed')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{getTasksByStatus('in-progress')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Zap className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">XP Earned</p>
                <p className="text-2xl font-bold">{getTotalXPEarned()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="mb-6 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <Select value={selectedStatus} onValueChange={(value) => setSelectedStatus(value as TaskStatus | 'all')}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedPriority} onValueChange={(value) => setSelectedPriority(value as TaskPriority | 'all')}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="learning">Learning</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
              <SelectItem value="work">Work</SelectItem>
              <SelectItem value="health">Health</SelectItem>
              <SelectItem value="social">Social</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredTasks.map((task) => (
          <Card key={task.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getPriorityIcon(task.priority)}
                  <Badge className={priorityColors[task.priority]}>
                    {task.priority}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(task.status)}
                  <Badge className={statusColors[task.status]}>
                    {task.status}
                  </Badge>
                </div>
              </div>
              <CardTitle className="text-lg">{task.title}</CardTitle>
              <CardDescription className="line-clamp-2">
                {task.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Category and Tags */}
              <div className="flex items-center gap-2">
                <Badge className={categoryColors[task.category]}>
                  {task.category}
                </Badge>
                {task.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Subtasks Progress */}
              {task.subtasks && task.subtasks.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Subtasks</span>
                    <span className="font-medium">{getSubtaskProgress(task).toFixed(0)}%</span>
                  </div>
                  <Progress value={getSubtaskProgress(task)} className="h-2" />
                  <div className="space-y-1">
                    {task.subtasks.slice(0, 3).map((subtask) => (
                      <div key={subtask.id} className="flex items-center gap-2 text-sm">
                        <Checkbox checked={subtask.completed} />
                        <span className={subtask.completed ? 'line-through text-muted-foreground' : ''}>
                          {subtask.title}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {subtask.xpReward} XP
                        </Badge>
                      </div>
                    ))}
                    {task.subtasks.length > 3 && (
                      <p className="text-xs text-muted-foreground">
                        +{task.subtasks.length - 3} more subtasks
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Attachments */}
              {task.attachments && task.attachments.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Attachments</p>
                  <div className="flex flex-wrap gap-2">
                    {task.attachments.map((attachment) => (
                      <Badge key={attachment.id} variant="outline" className="text-xs">
                        {getAttachmentIcon(attachment.type)}
                        <span className="ml-1">{attachment.name}</span>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Task Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Est. Time:</span>
                  <span className="font-medium">{task.estimatedTime} min</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Due:</span>
                  <span className="font-medium">{getDaysUntilDue(task.dueDate)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-yellow-500" />
                  <span className="text-muted-foreground">XP Reward:</span>
                  <span className="font-bold text-primary">{task.xpReward} XP</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Category:</span>
                  <span className="font-medium capitalize">{task.category}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button className="flex-1" size="sm">
                  {task.status === 'completed' ? 'Completed' : 'Mark Complete'}
                </Button>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <CheckSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No tasks found</h3>
          <p className="text-muted-foreground">
            {searchQuery ? 'Try adjusting your search or filters.' : 'Create your first task to get started!'}
          </p>
          {!searchQuery && (
            <Button className="mt-4">
              <Plus className="h-4 w-4 mr-2" />
              Create Task
            </Button>
          )}
        </div>
      )}
    </div>
  );
} 