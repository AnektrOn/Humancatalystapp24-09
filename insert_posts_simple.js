import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// Difficulty mapping
const difficultyMap = {
  'Blind': 1, 'Blurred': 2, 'Fuzzy': 3, 'Focused': 4, 'Clear': 5,
  'Glimpses': 6, 'Zoomed In': 7, 'Multi-Layered': 8, 'Eagle-Eyed': 9,
  'X-Ray Clarity': 10, '3D': 5
};

// Sample posts for testing (first 10)
const samplePosts = [
  {
    title: "368 Talking to the pineal",
    youtubeId: "LuxntX7Emzk",
    constellation: "Wheel Harmonizers",
    family: "Energy Architects",
    difficulty: "Zoomed In",
    school: "Transformation"
  },
  {
    title: "Alan Watts: Learning the Human Game – Being in the Way Ep. 17",
    youtubeId: "SsU9UUtELkw",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "Focused",
    school: "Transformation"
  },
  {
    title: "Alyna Rouelle – Se nourrir de Lumière (FR)",
    youtubeId: "iWIftZ3JoIY",
    constellation: "Prana Weaver",
    family: "Energy Architects",
    difficulty: "Multi-Layered",
    school: "God Mode"
  },
  {
    title: "Irène Grosjean ou la vie en abondance",
    youtubeId: "3pupDVbec2s",
    constellation: "Calm Cradles",
    family: "Heart Whisperers",
    difficulty: "Focused",
    school: "Insight"
  },
  {
    title: "Denis Noble explains his revolutionary theory of genetics",
    youtubeId: "iNhF8R1qQ0c",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight"
  },
  {
    title: "Zetigest – Moving Forward",
    youtubeId: "2VBddaEYzBs",
    constellation: "Feed Puppets",
    family: "Mind Hackers",
    difficulty: "Glimpses",
    school: "Ignition"
  },
  {
    title: "PROPAGANDA For High School Kids In 1948!",
    youtubeId: "T2IaJwkqgPk",
    constellation: "Hidden Commands",
    family: "Mind Hackers",
    difficulty: "Blind",
    school: "Ignition"
  },
  {
    title: "Inside Job",
    youtubeId: "T2IaJwkqgPk",
    constellation: "Golden Shackles",
    family: "Veil Piercers",
    difficulty: "3D",
    school: "Ignition"
  },
  {
    title: "The Corporation (2003)",
    youtubeId: "6v8e7dUwq_Q",
    constellation: "Puppet Masters",
    family: "Veil Piercers",
    difficulty: "3D",
    school: "Ignition"
  },
  {
    title: "Zeitgeist: The Great Deception",
    youtubeId: "LPhANpsR1gM",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Blind",
    school: "Ignition"
  }
];

async function insertPosts() {
  console.log('🚀 Inserting posts into database...');
  
  let successCount = 0;
  let errorCount = 0;

  for (const post of samplePosts) {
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
        xp_reward: (difficultyMap[post.difficulty] || 5) * 10 + 50,
        youtube_id: post.youtubeId
      };

      const { error } = await supabase.from('posts').insert([postData]);
      
      if (error) throw error;
      
      successCount++;
      console.log(`✅ ${post.title}`);
      
    } catch (error) {
      errorCount++;
      console.error(`❌ ${post.title}: ${error.message}`);
    }
  }

  console.log(`\n📊 Results: ${successCount} success, ${errorCount} errors`);
}

insertPosts(); 