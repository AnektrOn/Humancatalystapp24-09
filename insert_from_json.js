import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// Difficulty mapping
const difficultyMap = {
  'Blind': 1, 'Blurred': 2, 'Fuzzy': 3, 'Focused': 4, 'Clear': 5,
  'Glimpses': 6, 'Zoomed In': 7, 'Multi-Layered': 8, 'Eagle-Eyed': 9,
  'X-Ray Clarity': 10, '3D': 5
};

// Get XP reward based on difficulty
const getXPReward = (difficulty) => {
  const difficultyNum = difficultyMap[difficulty] || 5;
  return Math.floor(difficultyNum * 10) + 50;
};

// Read all JSON files and collect posts
function getAllPosts() {
  const posts = [];
  const files = fs.readdirSync('.');
  
  files.forEach(file => {
    if (file.endsWith('.json') && (file.includes('transformation') || file.includes('insight') || file.includes('ignition') || file.includes('god'))) {
      try {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'));
        data.posts.forEach(post => {
          posts.push({
            ...post,
            school: data.school,
            family: data.family,
            constellation: data.constellation
          });
        });
      } catch (error) {
        console.error(`Error reading ${file}:`, error.message);
      }
    }
  });
  
  return posts;
}

async function insertAllPosts() {
  console.log('🚀 Reading posts from JSON files...');
  const allPosts = getAllPosts();
  console.log(`Found ${allPosts.length} posts to insert`);
  
  let successCount = 0;
  let errorCount = 0;
  const errors = [];

  for (const post of allPosts) {
    try {
      const postData = {
        title: post.title,
        content: `Video content for ${post.title}`,
        excerpt: `Excerpt for ${post.title}`,
        post_type: 'video',
        video_url: `https://www.youtube.com/watch?v=${post.youtubeId}`,
        image_url: `https://img.youtube.com/vi/${post.youtubeId}/maxresdefault.jpg`,
        tags: [post.school, post.family, post.constellation].filter(Boolean),
        is_published: true,
        featured: false,
        user_id: '00000000-0000-0000-0000-000000000000',
        is_public: true,
        difficulty: difficultyMap[post.difficulty] || 5,
        constellation_family: post.family,
        constellation: post.constellation,
        level: post.school,
        xp_reward: getXPReward(post.difficulty),
        youtube_id: post.youtubeId
      };

      const { error } = await supabase.from('posts').insert([postData]);
      
      if (error) throw error;
      
      successCount++;
      console.log(`✅ ${post.title} (${post.school} - ${post.constellation})`);
      
      // Small delay to avoid overwhelming the database
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      errorCount++;
      errors.push({
        title: post.title,
        error: error.message
      });
      console.error(`❌ ${post.title}: ${error.message}`);
    }
  }

  console.log(`\n📊 Results: ${successCount} success, ${errorCount} errors`);
  
  if (errors.length > 0) {
    console.log('\n❌ Errors:');
    errors.slice(0, 5).forEach(error => {
      console.log(`   - ${error.title}: ${error.error}`);
    });
    if (errors.length > 5) {
      console.log(`   ... and ${errors.length - 5} more errors`);
    }
  }
}

insertAllPosts(); 