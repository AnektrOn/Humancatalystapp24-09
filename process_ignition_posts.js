import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Load environment variables
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

// Initialize Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

// Function to extract YouTube ID from various URL formats
function extractYouTubeId(content) {
  if (!content) return null;
  
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/live\/([a-zA-Z0-9_-]+)/,
    /url="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/,
    /url="https:\/\/youtu\.be\/([a-zA-Z0-9_-]{11})"/,
    /url="https:\/\/youtu\.be\/([a-zA-Z0-9_-]{11})"/,
    /url="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/
  ];
  
  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) return match[1];
  }
  
  return null;
}

// Function to extract YouTube URL from content
function extractYouTubeUrl(content) {
  if (!content) return null;
  
  const patterns = [
    /https:\/\/youtu\.be\/[a-zA-Z0-9_-]+(?:\?[^"'\s]*)?/,
    /https:\/\/www\.youtube\.com\/watch\?v=[a-zA-Z0-9_-]+(?:&[^"'\s]*)?/,
    /https:\/\/www\.youtube\.com\/live\/[a-zA-Z0-9_-]+(?:\?[^"'\s]*)?/,
    /url="(https:\/\/www\.youtube\.com\/watch\?v=[a-zA-Z0-9_-]+)"/,
    /url="(https:\/\/youtu\.be\/[a-zA-Z0-9_-]+)"/
  ];
  
  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) return match[1] || match[0];
  }
  
  return null;
}

// Function to parse categories and extract Stellar Nexus metadata
function parseCategories(categoriesStr, title, content) {
  // For these posts, we know they're all Ignition level
  const difficulty = 'Ignition';
  
  // Default constellation and family
  let constellation = 'Pause Buttons';
  let family = 'Thought Catchers';
  
  if (categoriesStr && categoriesStr.trim() !== '') {
    const categories = categoriesStr.split('|').map(cat => cat.trim());
    
    // Extract constellation and family from "Constellations Family>Family>Constellation" format
    for (const category of categories) {
      if (category.startsWith('Constellations Family>')) {
        const parts = category.split('>');
        if (parts.length >= 3) {
          family = parts[1];
          constellation = parts[2];
        } else if (parts.length === 2) {
          family = parts[1];
        }
      }
    }
    
    // Map Threshold categories to constellations
    for (const category of categories) {
      if (category.startsWith('Threshold>')) {
        const thresholdType = category.split('>')[1];
        switch (thresholdType) {
          case 'Focused':
          case 'Clear':
            constellation = 'Pause Buttons';
            family = 'Thought Catchers';
            break;
          case 'Glimpses':
            constellation = 'Smoke & Mirrors';
            family = 'Veil Piercers';
            break;
          case '3D':
            constellation = 'Reality Shapers';
            family = 'Veil Piercers';
            break;
          case 'Eagle-Eyed':
            constellation = 'Breath Portals';
            family = 'Safe Havens';
            break;
          case 'Multi-Layered':
            constellation = 'Sanctuary Keepers';
            family = 'Safe Havens';
            break;
          case 'Zoomed In':
            constellation = 'Mindful Moments';
            family = 'Thought Catchers';
            break;
          case 'Blind':
          case 'Blurred':
            constellation = 'Puppet Masters';
            family = 'Veil Piercers';
            break;
          case 'Fuzzy':
            constellation = 'Clarity Seekers';
            family = 'Thought Catchers';
            break;
        }
      }
    }
  }
  
  return { difficulty, constellation, family };
}

// Function to determine XP reward based on difficulty
function determineXPReward(difficulty) {
  const baseReward = {
    'Ignition': 50,
    'Insight': 75,
    'Transformation': 100
  };
  return baseReward[difficulty] || 50;
}

// Function to generate subnode name
function generateSubnodeName(title, constellation) {
  const words = title.split(' ').slice(0, 3);
  return `${constellation} - ${words.join(' ')}`;
}

// Function to clean content (remove HTML tags, keep only text)
function cleanContent(content) {
  if (!content) return '';
  
  // Remove HTML tags but keep YouTube embeds
  let cleaned = content.replace(/<!--.*?-->/g, ''); // Remove comments
  cleaned = cleaned.replace(/<[^>]*>/g, ''); // Remove HTML tags
  cleaned = cleaned.replace(/\s+/g, ' ').trim(); // Normalize whitespace
  
  return cleaned;
}

// Function to convert difficulty string to number
function getDifficultyNumber(difficulty) {
  const difficultyMap = {
    'Ignition': 1,
    'Insight': 5,
    'Transformation': 8
  };
  return difficultyMap[difficulty] || 1;
}

// Exact data from the provided spreadsheet
const posts = [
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
    title: "Stefan Molyneux – The Story of Your Enslavement",
    youtubeId: "3uPY4AezWvY",
    constellation: "Hidden Commands",
    family: "Mind Hackers",
    difficulty: "Clear",
    school: "Ignition"
  },
  {
    title: "NOYAU DUR #14 ∴ MK-ULTRA Les Enfants dont on ne parle pas",
    youtubeId: "AoC4xUjfmVo",
    constellation: "Mind Traps",
    family: "Mind Hackers",
    difficulty: "Blurred",
    school: "Ignition"
  },
  {
    title: "Question the Herd | Brain Games",
    youtubeId: "0IJCXXTMrv8",
    constellation: "Mind Traps",
    family: "Mind Hackers",
    difficulty: "Clear",
    school: "Ignition"
  },
  {
    title: "The Rise of Transhumanism: Do We Have the Wisdom to Not Forget What Makes Us Human? | Gregg Braden",
    youtubeId: "YpYDN1VtE5M",
    constellation: "Avatar Illusions",
    family: "Persona Shifters",
    difficulty: "Clear",
    school: "Ignition"
  },
  {
    title: "Graham Hancock – The War on Consciousness BANNED TED TALK",
    youtubeId: "Y0c5nIvJH7w",
    constellation: "I-Dissolvers",
    family: "Persona Shifters",
    difficulty: "Glimpses",
    school: "Ignition"
  },
  {
    title: "Live – Le Bon Gros Live #DATAGUEULE",
    youtubeId: "DK80UZgltvI",
    constellation: "Numbers Don't Lie",
    family: "Reality Shatters",
    difficulty: "Clear",
    school: "Ignition"
  },
  {
    title: "The New Watchdogs",
    youtubeId: "OGt5ZuBy_KE",
    constellation: "Whistleblowers",
    family: "Reality Shatters",
    difficulty: "Zoomed In",
    school: "Ignition"
  },
  {
    title: "13th (2016)",
    youtubeId: "krfcq5pF8u8",
    constellation: "Whistleblowers",
    family: "Reality Shatters",
    difficulty: "Zoomed In",
    school: "Ignition"
  },
  {
    title: "The Panama Papers: Behind the Scheme",
    youtubeId: "lTlzLADvLfA",
    constellation: "Whistleblowers",
    family: "Reality Shatters",
    difficulty: "Zoomed In",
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
    title: "Sucre, le doux mensonge",
    youtubeId: "WuWAlXkGbCg",
    constellation: "Golden Shackles",
    family: "Veil Piercers",
    difficulty: "Blurred",
    school: "Ignition"
  },
  {
    title: "Four Horsemen – Feature Documentary – Official Version",
    youtubeId: "5fbvquHSPJU",
    constellation: "Golden Shackles",
    family: "Veil Piercers",
    difficulty: "Fuzzy",
    school: "Ignition"
  },
  {
    title: "Capitalism: A Love Story (2009)",
    youtubeId: "cK4H79j1I4A",
    constellation: "Golden Shackles",
    family: "Veil Piercers",
    difficulty: "Zoomed In",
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
    title: "The Square: Egypt at War (2013)",
    youtubeId: "2a6SLuVtiVU",
    constellation: "Smoke & Mirrors",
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
  },
  {
    title: "Ce qui se passe ici est HALLUCINANT",
    youtubeId: "uwh5N5mtsks",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Blurred",
    school: "Ignition"
  },
  {
    title: "L'ère de la pensée unique",
    youtubeId: "5ZMwV2IE6rs",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Blurred",
    school: "Ignition"
  },
  {
    title: "Manufacturing Consent: Noam Chomsky and the Media",
    youtubeId: "BQXsPU25B60",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Clear",
    school: "Ignition"
  },
  {
    title: "John Pilger – La Guerre Invisible (2010) – [VOSTFR]",
    youtubeId: "hJh_7Xjq1ek",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Clear",
    school: "Ignition"
  },
  {
    title: "ROTHSCHILD GATE : OÙ SONT LES MILLIONS DE MACRON ? CE JOURNALISTE A ENQUÊTÉ",
    youtubeId: "VNh2o7cPiLM",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Clear",
    school: "Ignition"
  },
  {
    title: "22 minutes pour sauver l'univers (ok un peu plus)",
    youtubeId: "Ss6vLmLcCbU",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Focused",
    school: "Ignition"
  },
  {
    title: "Le fond de l'air est bleu  – LE FILM  (English Subtitle)",
    youtubeId: "D2KuKYXmLkQ",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Focused",
    school: "Ignition"
  },
  {
    title: "The War You Don't See – John Pilger",
    youtubeId: "5mDuxFnn2RY",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Zoomed In",
    school: "Ignition"
  }
];

// Group by constellation
const groupedByConstellation = posts.reduce((acc, post) => {
  if (!acc[post.constellation]) {
    acc[post.constellation] = [];
  }
  acc[post.constellation].push(post);
  return acc;
}, {});

// Create JSON files for each constellation
Object.keys(groupedByConstellation).forEach(constellation => {
  const constellationPosts = groupedByConstellation[constellation];
  const filename = `ignition-${constellation.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and')}.json`;
  
  const jsonData = {
    constellation: constellation,
    family: constellationPosts[0].family,
    school: "Ignition",
    posts: constellationPosts.map(post => ({
      title: post.title,
      youtubeId: post.youtubeId,
      difficulty: post.difficulty
    }))
  };
  
  fs.writeFileSync(filename, JSON.stringify(jsonData, null, 2));
  console.log(`Created ${filename} with ${constellationPosts.length} posts`);
});

// Display summary
console.log('\n=== IGNITION SCHOOL SUMMARY ===');
Object.keys(groupedByConstellation).forEach(constellation => {
  const count = groupedByConstellation[constellation].length;
  console.log(`${constellation}: ${count} posts`);
});

console.log(`\nTotal Ignition posts: ${posts.length}`); 