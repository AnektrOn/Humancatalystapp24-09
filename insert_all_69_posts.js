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

// Get XP reward based on difficulty
const getXPReward = (difficulty) => {
  const difficultyNum = difficultyMap[difficulty] || 5;
  return Math.floor(difficultyNum * 10) + 50;
};

// All 69 posts data
const allPosts = [
  // Transformation School (16 posts)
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
    title: "Bashar Everything You Need To Know About Reality Channeled by Darryl Anka",
    youtubeId: "AvST0VvcAlQ",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "X-Ray Clarity",
    school: "Transformation"
  },
  {
    title: "Alan Watts breaks down the Secret to Life",
    youtubeId: "nTX-htUDoWE",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "Zoomed In",
    school: "Transformation"
  },
  {
    title: "LE PLAN ASTRAL | Charles Webster Leadbeater",
    youtubeId: "YX2O_WBZKSA",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "Zoomed In",
    school: "Transformation"
  },
  {
    title: "Caroline Myss – This is the key to your soul.",
    youtubeId: "zrVcK9AGv3c",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "Zoomed In",
    school: "Transformation"
  },
  {
    title: "The Way of the Dream | Marie-Louise von Franz & Marion Woodman | A Jungian Documentary On Dreams",
    youtubeId: "2AGJJ7W_XX4",
    constellation: "Voice Bridgers",
    family: "Inner Illuminators",
    difficulty: "Zoomed In",
    school: "Transformation"
  },
  {
    title: "Kabbalah & Physics: The Amazing Parallels!",
    youtubeId: "oFa5Y3KsTnU",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation"
  },
  {
    title: "Nobel Prize lecture: John Clauser, Nobel Prize in Physics 2022",
    youtubeId: "kv5nMeBozX0",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation"
  },
  {
    title: "The Unity of Physics: From New Materials to Fundamental Laws of Nature by David Tong, Cambridge",
    youtubeId: "f4KS2CLNfN8",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation"
  },
  {
    title: "Lawrence Krauss & Frank Wilczek – Materiality of a Vacuum PHYSICS – Part 1",
    youtubeId: "TD9PofbrrLc",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation"
  },
  {
    title: "Scientific Approaches to Spirituality – Dr Rupert Sheldrake, PhD",
    youtubeId: "ZquWTq4NpqM",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation"
  },
  {
    title: "Reality's challenge to physics | Michio Kaku, Avshalom Elitzur, Tim Maudlin and Jimena Canales",
    youtubeId: "8jieWta1s4w",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Multi-Layered",
    school: "Transformation"
  },
  {
    title: "The Sapient Cosmos: Where Physics, Psychedelics and Shamanism Meet | James Glattfelder, PhD",
    youtubeId: "RgpABHt2B7I",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "X-Ray Clarity",
    school: "Transformation"
  },
  {
    title: "Alan Watts – You are EVERYTHING",
    youtubeId: "Tikm0CsDB3c",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Zoomed In",
    school: "Transformation"
  },

  // God Mode School (3 posts)
  {
    title: "Alyna Rouelle – Se nourrir de Lumière (FR)",
    youtubeId: "iWIftZ3JoIY",
    constellation: "Prana Weaver",
    family: "Energy Architects",
    difficulty: "Multi-Layered",
    school: "God Mode"
  },
  {
    title: "Journey to Ixtlan by Carlos Castaneda. Audiobook",
    youtubeId: "sInUoPsAxDQ",
    constellation: "Unity Pulse",
    family: "Ritual Grid",
    difficulty: "Multi-Layered",
    school: "God Mode"
  },
  {
    title: "Living in the Heart — Drunvalo Melchizedek (human voice(no ads))",
    youtubeId: "7j8c1lN_cNU",
    constellation: "Unity Pulse",
    family: "Ritual Grid",
    difficulty: "Multi-Layered",
    school: "God Mode"
  },

  // Insight School (23 posts) - Pause Buttons
  {
    title: "Denis Noble explains his revolutionary theory of genetics",
    youtubeId: "iNhF8R1qQ0c",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight"
  },
  {
    title: "LES RÉALITÉS (IN)VISIBLES  DES INTERVENANTS",
    youtubeId: "e3hOfLiW_0g",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight"
  },
  {
    title: "LES RÉALITÉS (IN)VISIBLES DES EXPÉRIENCEURS",
    youtubeId: "-7HBcwUyapA",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight"
  },
  {
    title: "Le Belize, terre des Mayas | ARTE Family",
    youtubeId: "9fQhWZ6P1D8",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight"
  },
  {
    title: "[DOC] Les maitres de l'eau – Viktor Schauberger – Alexander Lauterwasser – Roland Plocher",
    youtubeId: "6hCHBd_nePM",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight"
  },
  {
    title: "C W Leadbeater, Dr Annie Besant and J Krishnamurti",
    youtubeId: "nzfr-5NeUcQ",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight"
  },
  {
    title: "Once You Know How To Think In 4 Dimensions, You Can See The Invisible",
    youtubeId: "tcUxtew1gA0",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Focused",
    school: "Insight"
  },
  {
    title: "Classroom: Mr. Randall Carlson Part 2",
    youtubeId: "mahwFzehYmY",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Focused",
    school: "Insight"
  },
  {
    title: "All Is Self (Documentary)",
    youtubeId: "Z2HEV4CcdFM",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Focused",
    school: "Insight"
  },
  {
    title: "Everything and Nothing: Part 1, Everything 4k",
    youtubeId: "2WFbWk_oHDE",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Focused",
    school: "Insight"
  },
  {
    title: "Lawrence Krauss – Illusion 1: A Universe from Nothing – Scientifically Informed Philosophy S1E1",
    youtubeId: "LA1kyfEB1dE",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "Cymatics full documentary (part 1 of 4). Bringing matter to life with sound",
    youtubeId: "Pmsfuj1Rk9c",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "40 ans d'études des frontières de la Vie – Avec Raymond MOODY",
    youtubeId: "bszB9uFlOsg",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "A Mysterious Design That Appears Across Millennia | Terry Moore | TED",
    youtubeId: "XqUOgqlZ8bc",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "ARTE | La Magie Du Son",
    youtubeId: "ZwgovJSQ5UM",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "Avi Loeb: Aliens, Black Holes, and the Mystery of the Oumuamua | Lex Fridman Podcast #154",
    youtubeId: "plcc6E-E1uU",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "LES RÉALITÉS (IN)VISIBLES DE LAURENT BOULANGER",
    youtubeId: "c3jC3eQlqRo",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "LES RÉALITÉS (IN)VISIBLES DE ROMUALD LETERRIER",
    youtubeId: "LmQIwdVo2wU",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "Joe Rogan Experience #2142 – Christopher Dunn",
    youtubeId: "R6xHjdF4jSU",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },
  {
    title: "The Future of Quantum Computing with Michio Kaku, Neil deGrasse Tyson & More",
    youtubeId: "lum6rdKr4To",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight"
  },

  // Ignition School (26 posts)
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

async function insertAllPosts() {
  console.log('🚀 Inserting all 69 posts into the database...');
  console.log(`Total posts to insert: ${allPosts.length}`);
  
  let successCount = 0;
  let errorCount = 0;
  const errors = [];

  for (let i = 0; i < allPosts.length; i++) {
    const post = allPosts[i];
    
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
        user_id: '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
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
      console.log(`✅ [${i + 1}/69] ${post.title} (${post.school} - ${post.constellation})`);
      
      // Small delay to avoid overwhelming the database
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      errorCount++;
      errors.push({
        title: post.title,
        error: error.message
      });
      console.error(`❌ [${i + 1}/69] ${post.title}: ${error.message}`);
    }
  }

  console.log(`\n📊 Final Results:`);
  console.log(`   Total posts: ${allPosts.length}`);
  console.log(`   Successful: ${successCount}`);
  console.log(`   Failed: ${errorCount}`);
  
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