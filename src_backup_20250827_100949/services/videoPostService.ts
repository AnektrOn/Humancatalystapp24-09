import { VideoPost } from '@/types/elearning';

// Mock data for development - replace with actual API calls later
const mockVideoPosts: VideoPost[] = [
  {
    id: '1',
    title: 'Understanding Manipulation Techniques',
    description: 'Learn to identify and understand common manipulation techniques used in everyday interactions. This video covers psychological triggers and how to recognize them.',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 180, // 3 minutes
    familyAlias: 'Veil Piercers',
    constellation: 'Puppet Masters',
    subnode: 'Basic Manipulation Recognition',
    tags: ['psychology', 'manipulation', 'awareness'],
    xpReward: 50,
    difficulty: 'Focused',
    language: 'en',
    isPublished: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    completedBy: []
  },
  {
    id: '2',
    title: 'Mindfulness in Daily Life',
    description: 'Discover practical mindfulness techniques that you can integrate into your daily routine. Learn to stay present and reduce stress.',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 240, // 4 minutes
    familyAlias: 'Thought Catchers',
    constellation: 'Pause Buttons',
    subnode: 'Mindfulness Basics',
    tags: ['mindfulness', 'meditation', 'stress-relief'],
    xpReward: 75,
    difficulty: 'Clear',
    language: 'en',
    isPublished: true,
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
    completedBy: []
  },
  {
    id: '3',
    title: 'Energy Healing Fundamentals',
    description: 'Introduction to energy healing principles and basic techniques for self-healing and balance.',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 300, // 5 minutes
    familyAlias: 'Energy Architects',
    constellation: 'Prana Weaver',
    subnode: 'Energy Basics',
    tags: ['energy-healing', 'chakras', 'self-healing'],
    xpReward: 100,
    difficulty: 'Zoomed In',
    language: 'en',
    isPublished: true,
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17'),
    completedBy: []
  },
  // Add more sample posts for testing
  {
    id: '4',
    title: 'Psychological Triggers Explained',
    description: 'Deep dive into the psychology behind manipulation triggers and how they affect human behavior.',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 420, // 7 minutes
    familyAlias: 'Veil Piercers',
    constellation: 'Smoke & Mirrors',
    subnode: 'Psychological Triggers',
    tags: ['psychology', 'triggers', 'behavior'],
    xpReward: 80,
    difficulty: 'Clear',
    language: 'en',
    isPublished: true,
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18'),
    completedBy: []
  },
  {
    id: '5',
    title: 'Breathing Techniques for Calm',
    description: 'Master essential breathing techniques that can help you maintain calm in any situation.',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 360, // 6 minutes
    familyAlias: 'Safe Havens',
    constellation: 'Breath Portals',
    subnode: 'Breathing Mastery',
    tags: ['breathing', 'calm', 'techniques'],
    xpReward: 60,
    difficulty: 'Focused',
    language: 'en',
    isPublished: true,
    createdAt: new Date('2024-01-19'),
    updatedAt: new Date('2024-01-19'),
    completedBy: []
  }
];

class VideoPostService {
  // Get all published video posts
  async getAllPosts(): Promise<VideoPost[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockVideoPosts.filter(post => post.isPublished);
  }

  // Get posts by constellation family
  async getPostsByFamily(familyAlias: string): Promise<VideoPost[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockVideoPosts.filter(post => 
      post.isPublished && post.familyAlias === familyAlias
    );
  }

  // Get posts by constellation
  async getPostsByConstellation(constellation: string): Promise<VideoPost[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockVideoPosts.filter(post => 
      post.isPublished && post.constellation === constellation
    );
  }

  // Get post by subnode
  async getPostBySubnode(subnode: string): Promise<VideoPost | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const post = mockVideoPosts.find(post => 
      post.isPublished && post.subnode === subnode
    );
    return post || null;
  }

  // Get post by ID
  async getPostById(id: string): Promise<VideoPost | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const post = mockVideoPosts.find(post => post.id === id);
    return post || null;
  }

  // Mark video as completed by user
  async markVideoCompleted(postId: string, userId: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const post = mockVideoPosts.find(p => p.id === postId);
    if (post && !post.completedBy?.includes(userId)) {
      post.completedBy = [...(post.completedBy || []), userId];
      post.updatedAt = new Date();
    }
  }

  // Check if user has completed a video
  async isVideoCompletedByUser(postId: string, userId: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const post = mockVideoPosts.find(p => p.id === postId);
    return post?.completedBy?.includes(userId) || false;
  }

  // Get user's completed videos
  async getUserCompletedVideos(userId: string): Promise<VideoPost[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockVideoPosts.filter(post => 
      post.completedBy?.includes(userId)
    );
  }

  // Create new video post (admin only)
  async createPost(post: Omit<VideoPost, 'id' | 'createdAt' | 'updatedAt'>): Promise<VideoPost> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const newPost: VideoPost = {
      ...post,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
      completedBy: []
    };
    mockVideoPosts.push(newPost);
    return newPost;
  }

  // Update video post (admin only)
  async updatePost(id: string, updates: Partial<VideoPost>): Promise<VideoPost | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const postIndex = mockVideoPosts.findIndex(p => p.id === id);
    if (postIndex !== -1) {
      mockVideoPosts[postIndex] = {
        ...mockVideoPosts[postIndex],
        ...updates,
        updatedAt: new Date()
      };
      return mockVideoPosts[postIndex];
    }
    return null;
  }

  // Delete video post (admin only)
  async deletePost(id: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const postIndex = mockVideoPosts.findIndex(p => p.id === id);
    if (postIndex !== -1) {
      mockVideoPosts.splice(postIndex, 1);
      return true;
    }
    return false;
  }

  // Search posts by title or description
  async searchPosts(query: string): Promise<VideoPost[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const lowercaseQuery = query.toLowerCase();
    return mockVideoPosts.filter(post => 
      post.isPublished && (
        post.title.toLowerCase().includes(lowercaseQuery) ||
        post.description.toLowerCase().includes(lowercaseQuery) ||
        post.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
      )
    );
  }

  // Get posts by difficulty level
  async getPostsByDifficulty(difficulty: string): Promise<VideoPost[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockVideoPosts.filter(post => 
      post.isPublished && post.difficulty === difficulty
    );
  }

  // Get posts by XP reward range
  async getPostsByXPRange(minXP: number, maxXP: number): Promise<VideoPost[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockVideoPosts.filter(post => 
      post.isPublished && post.xpReward >= minXP && post.xpReward <= maxXP
    );
  }
}

export const videoPostService = new VideoPostService(); 