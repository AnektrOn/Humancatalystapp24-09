import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Download, 
  ExternalLink, 
  Search, 
  Filter,
  BookOpen,
  Video,
  File,
  Link,
  Star,
  Clock,
  Users,
  Tag
} from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  description: string;
  type: 'pdf' | 'video' | 'link' | 'file';
  category: string;
  tags: string[];
  downloadUrl?: string;
  externalUrl?: string;
  fileSize?: string;
  duration?: string;
  downloads: number;
  rating: number;
  createdAt: string;
}

// TODO: Replace mockResources and all resource state with Supabase resources and data
// TODO: Add loading and error state for resources fetch
// TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
// TODO: Remove all console.log and debug code
const mockResources: Resource[] = [
  {
    id: '1',
    title: 'Complete Learning Guide',
    description: 'A comprehensive guide to effective learning strategies and techniques.',
    type: 'pdf',
    category: 'Learning',
    tags: ['guide', 'strategies', 'education'],
    fileSize: '2.4 MB',
    downloads: 1247,
    rating: 4.8,
    createdAt: '2024-01-15'
  },
  {
    id: '2',
    title: 'Habit Formation Masterclass',
    description: 'Learn the science behind habit formation and how to build lasting positive habits.',
    type: 'video',
    category: 'Habits',
    tags: ['habits', 'psychology', 'productivity'],
    duration: '45 min',
    downloads: 892,
    rating: 4.9,
    createdAt: '2024-01-10'
  },
  {
    id: '3',
    title: 'Productivity Tools Collection',
    description: 'Curated collection of the best productivity tools and apps.',
    type: 'link',
    category: 'Productivity',
    tags: ['tools', 'apps', 'productivity'],
    externalUrl: 'https://example.com/productivity-tools',
    downloads: 567,
    rating: 4.6,
    createdAt: '2024-01-08'
  },
  {
    id: '4',
    title: 'Mind Mapping Templates',
    description: 'Professional mind mapping templates for various use cases.',
    type: 'file',
    category: 'Templates',
    tags: ['templates', 'mind-mapping', 'organization'],
    fileSize: '1.2 MB',
    downloads: 734,
    rating: 4.7,
    createdAt: '2024-01-12'
  },
  {
    id: '5',
    title: 'Goal Setting Framework',
    description: 'A proven framework for setting and achieving meaningful goals.',
    type: 'pdf',
    category: 'Goals',
    tags: ['goals', 'planning', 'success'],
    fileSize: '3.1 MB',
    downloads: 1023,
    rating: 4.9,
    createdAt: '2024-01-05'
  },
  {
    id: '6',
    title: 'Time Management Techniques',
    description: 'Advanced time management techniques for maximum productivity.',
    type: 'video',
    category: 'Productivity',
    tags: ['time-management', 'productivity', 'efficiency'],
    duration: '32 min',
    downloads: 678,
    rating: 4.5,
    createdAt: '2024-01-14'
  }
];

const categories = ['All', 'Learning', 'Habits', 'Productivity', 'Goals', 'Templates'];
const resourceTypes = ['All', 'pdf', 'video', 'link', 'file'];

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  // TODO: Replace mockResources and all resource state with Supabase resources and data
  // TODO: Add loading and error state for resources fetch
  // TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
  // TODO: Remove all console.log and debug code
  const filteredResources = mockResources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || resource.category === selectedCategory;
    const matchesType = selectedType === 'All' || resource.type === selectedType;
    
    return matchesSearch && matchesCategory && matchesType;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="h-5 w-5" />;
      case 'video': return <Video className="h-5 w-5" />;
      case 'link': return <Link className="h-5 w-5" />;
      case 'file': return <File className="h-5 w-5" />;
      default: return <FileText className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'pdf': return 'bg-red-100 text-red-800';
      case 'video': return 'bg-blue-100 text-blue-800';
      case 'link': return 'bg-green-100 text-green-800';
      case 'file': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Learning Resources</h1>
        <p className="text-muted-foreground">
          Access a curated collection of learning materials, tools, and resources to enhance your journey.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-input rounded-md bg-background"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 border border-input rounded-md bg-background"
            >
              {resourceTypes.map(type => (
                <option key={type} value={type}>{type.toUpperCase()}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => (
          <Card key={resource.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getTypeIcon(resource.type)}
                  <Badge className={getTypeColor(resource.type)}>
                    {resource.type.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span>{resource.rating}</span>
                </div>
              </div>
              <CardTitle className="text-lg">{resource.title}</CardTitle>
              <CardDescription className="line-clamp-2">
                {resource.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {resource.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* Resource Details */}
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    {resource.fileSize && (
                      <div className="flex items-center gap-1">
                        <File className="h-3 w-3" />
                        <span>{resource.fileSize}</span>
                      </div>
                    )}
                    {resource.duration && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{resource.duration}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      <span>{resource.downloads.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {resource.downloadUrl && (
                    <Button size="sm" className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  )}
                  {resource.externalUrl && (
                    <Button size="sm" variant="outline" className="flex-1">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Visit
                    </Button>
                  )}
                  {!resource.downloadUrl && !resource.externalUrl && (
                    <Button size="sm" className="flex-1">
                      <BookOpen className="h-4 w-4 mr-2" />
                      View
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredResources.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No resources found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search terms or filters to find what you're looking for.
          </p>
        </div>
      )}
    </div>
  );
} 