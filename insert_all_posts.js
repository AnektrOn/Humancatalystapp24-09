import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// Difficulty mapping from text to numbers
const difficultyMap = {
  'Blind': 1,
  'Blurred': 2,
  'Fuzzy': 3,
  'Focused': 4,
  'Clear': 5,
  'Glimpses': 6,
  'Zoomed In': 7,
  'Multi-Layered': 8,
  'Eagle-Eyed': 9,
  'X-Ray Clarity': 10,
  '3D': 5
};

// XP reward mapping based on difficulty
const getXPReward = (difficulty) => {
  const difficultyNum = difficultyMap[difficulty] || 5;
  return Math.floor(difficultyNum * 10) + 50; // Base 50 + difficulty * 10
};

// All 69 posts from the provided spreadsheet
const allPosts = [
  // Transformation School
  {
    title: "Activating Your Spiritual Potential Through Angels, Crystals, Colors and Metals | Dr. Robert Gilbert",
    youtubeId: "iaAvH7wc9CE",
    constellation: "",
    family: "",
    difficulty: "",
    school: "Transformation",
    content: "A comprehensive guide to activating your spiritual potential through various modalities including angels, crystals, colors, and metals.",
    excerpt: "Discover how to activate your spiritual potential through ancient wisdom and modern practices."
  },
  {
    title: "368 Talking to the pineal",
    youtubeId: "LuxntX7Emzk",
    constellation: "Wheel Harmonizers",
    family: "Energy Architects",
    difficulty: "Zoomed In",
    school: "Transformation",
    content: "Exploring the pineal gland and its role in spiritual awakening and consciousness expansion.",
    excerpt: "Deep dive into pineal gland activation and spiritual consciousness."
  },
  {
    title: "Comment augmenter instantanément votre vibration (même dans les moments difficiles)",
    youtubeId: "TUJsoLI5g50",
    constellation: "Calm Cradles",
    family: "Heart Whisperers",
    difficulty: "Focused",
    school: "Transformation",
    content: "Techniques to instantly raise your vibration even during challenging times.",
    excerpt: "Learn practical methods to elevate your energy frequency immediately."
  },
  {
    title: "Alan Watts: Learning the Human Game – Being in the Way Ep. 17",
    youtubeId: "SsU9UUtELkw",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "Focused",
    school: "Transformation",
    content: "Alan Watts explores the nature of the human game and our role in the cosmic play.",
    excerpt: "Philosophical insights into the human experience and consciousness."
  },
  {
    title: "Bashar Everything You Need To Know About Reality Channeled by Darryl Anka",
    youtubeId: "AvST0VvcAlQ",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "X-Ray Clarity",
    school: "Transformation",
    content: "Channeled wisdom from Bashar about the nature of reality and consciousness.",
    excerpt: "Profound insights into reality, consciousness, and spiritual evolution."
  },
  {
    title: "Alan Watts breaks down the Secret to Life",
    youtubeId: "nTX-htUDoWE",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "Zoomed In",
    school: "Transformation",
    content: "Alan Watts reveals the fundamental secret to living a meaningful life.",
    excerpt: "Timeless wisdom about the essence of life and existence."
  },
  {
    title: "LE PLAN ASTRAL | Charles Webster Leadbeater",
    youtubeId: "YX2O_WBZKSA",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "Zoomed In",
    school: "Transformation",
    content: "Exploration of the astral plane and its significance in spiritual development.",
    excerpt: "Understanding the astral dimensions and spiritual realms."
  },
  {
    title: "Caroline Myss – This is the key to your soul.",
    youtubeId: "zrVcK9AGv3c",
    constellation: "Core Miners",
    family: "Inner Illuminators",
    difficulty: "Zoomed In",
    school: "Transformation",
    content: "Caroline Myss reveals the essential key to unlocking your soul's potential.",
    excerpt: "Discover the fundamental key to your spiritual essence."
  },
  {
    title: "The Way of the Dream | Marie-Louise von Franz & Marion Woodman | A Jungian Documentary On Dreams",
    youtubeId: "2AGJJ7W_XX4",
    constellation: "Voice Bridgers",
    family: "Inner Illuminators",
    difficulty: "Zoomed In",
    school: "Transformation",
    content: "Jungian exploration of dreams and their role in psychological and spiritual development.",
    excerpt: "Understanding dreams as a bridge to the unconscious and spiritual realms."
  },
  {
    title: "Kabbalah & Physics: The Amazing Parallels!",
    youtubeId: "oFa5Y3KsTnU",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation",
    content: "Exploring the fascinating parallels between Kabbalistic wisdom and modern physics.",
    excerpt: "Discover the surprising connections between ancient mysticism and quantum physics."
  },
  {
    title: "Nobel Prize lecture: John Clauser, Nobel Prize in Physics 2022",
    youtubeId: "kv5nMeBozX0",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation",
    content: "Nobel Prize lecture on quantum mechanics and the nature of reality.",
    excerpt: "Groundbreaking insights into quantum physics and consciousness."
  },
  {
    title: "The Unity of Physics: From New Materials to Fundamental Laws of Nature by David Tong, Cambridge",
    youtubeId: "f4KS2CLNfN8",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation",
    content: "Exploring the unity of physics and the fundamental laws governing our universe.",
    excerpt: "Understanding the interconnected nature of physical reality."
  },
  {
    title: "Lawrence Krauss & Frank Wilczek – Materiality of a Vacuum PHYSICS – Part 1",
    youtubeId: "TD9PofbrrLc",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation",
    content: "Deep dive into the materiality of vacuum and its implications for reality.",
    excerpt: "Exploring the nature of empty space and its material properties."
  },
  {
    title: "Scientific Approaches to Spirituality – Dr Rupert Sheldrake, PhD",
    youtubeId: "ZquWTq4NpqM",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Eagle-Eyed",
    school: "Transformation",
    content: "Scientific exploration of spiritual phenomena and consciousness.",
    excerpt: "Bridging science and spirituality through rigorous research."
  },
  {
    title: "Reality's challenge to physics | Michio Kaku, Avshalom Elitzur, Tim Maudlin and Jimena Canales",
    youtubeId: "8jieWta1s4w",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Multi-Layered",
    school: "Transformation",
    content: "Panel discussion on how reality challenges our current understanding of physics.",
    excerpt: "Exploring the limits of current physics in explaining reality."
  },
  {
    title: "The Sapient Cosmos: Where Physics, Psychedelics and Shamanism Meet | James Glattfelder, PhD",
    youtubeId: "RgpABHt2B7I",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "X-Ray Clarity",
    school: "Transformation",
    content: "Exploring the intersection of physics, psychedelics, and shamanic wisdom.",
    excerpt: "Understanding consciousness through multiple lenses of knowledge."
  },
  {
    title: "Alan Watts – You are EVERYTHING",
    youtubeId: "Tikm0CsDB3c",
    constellation: "Witness Protocols",
    family: "Reality Tuners",
    difficulty: "Zoomed In",
    school: "Transformation",
    content: "Alan Watts explains the fundamental unity of all existence.",
    excerpt: "Realizing your essential nature as the totality of existence."
  },

  // God Mode School
  {
    title: "Alyna Rouelle – Se nourrir de Lumière (FR)",
    youtubeId: "iWIftZ3JoIY",
    constellation: "Prana Weaver",
    family: "Energy Architects",
    difficulty: "Multi-Layered",
    school: "God Mode",
    content: "Learning to nourish yourself with light and energy for spiritual transformation.",
    excerpt: "Advanced techniques for light nourishment and energy work."
  },
  {
    title: "Journey to Ixtlan by Carlos Castaneda. Audiobook",
    youtubeId: "sInUoPsAxDQ",
    constellation: "Unity Pulse",
    family: "Ritual Grid",
    difficulty: "Multi-Layered",
    school: "God Mode",
    content: "Carlos Castaneda's journey into shamanic wisdom and consciousness expansion.",
    excerpt: "Profound teachings from the Toltec tradition and shamanic wisdom."
  },
  {
    title: "Living in the Heart — Drunvalo Melchizedek (human voice(no ads))",
    youtubeId: "7j8c1lN_cNU",
    constellation: "Unity Pulse",
    family: "Ritual Grid",
    difficulty: "Multi-Layered",
    school: "God Mode",
    content: "Drunvalo Melchizedek teaches about living from the heart and spiritual evolution.",
    excerpt: "Advanced spiritual practices for heart-centered living."
  },

  // Insight School
  {
    title: "Irène Grosjean ou la vie en abondance (with English and Spanish subtitles)",
    youtubeId: "3pupDVbec2s",
    constellation: "Calm Cradles",
    family: "Heart Whisperers",
    difficulty: "Focused",
    school: "Insight",
    content: "Irène Grosjean shares wisdom about living in abundance and natural health.",
    excerpt: "Natural approaches to health and abundance through conscious living."
  },
  {
    title: "6 ways to heal trauma without medication | Bessel van der Kolk | Big Think",
    youtubeId: "ZoZT8-HqI64",
    constellation: "Calm Cradles",
    family: "Heart Whisperers",
    difficulty: "Focused",
    school: "Insight",
    content: "Dr. Bessel van der Kolk presents six effective ways to heal trauma naturally.",
    excerpt: "Evidence-based approaches to trauma healing without pharmaceuticals."
  },
  {
    title: "Le pouvoir des couleurs | Jean-Gabriel Causse | TEDxDunkerque",
    youtubeId: "Nxpl7judCwY",
    constellation: "Feeling Detectors",
    family: "Heart Whisperers",
    difficulty: "Focused",
    school: "Insight",
    content: "Exploring the power of colors and their impact on our emotions and well-being.",
    excerpt: "Understanding how colors influence our psychological and emotional states."
  },
  {
    title: "Denis Noble explains his revolutionary theory of genetics | Genes are not the blueprint for life",
    youtubeId: "iNhF8R1qQ0c",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight",
    content: "Denis Noble presents his revolutionary theory challenging traditional genetics.",
    excerpt: "Rethinking the fundamental assumptions about genes and life."
  },
  {
    title: "LES RÉALITÉS (IN)VISIBLES  DES INTERVENANTS",
    youtubeId: "e3hOfLiW_0g",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight",
    content: "Exploring the invisible realities of intervention and consciousness.",
    excerpt: "Understanding hidden dimensions of reality and intervention."
  },
  {
    title: "LES RÉALITÉS (IN)VISIBLES DES EXPÉRIENCEURS",
    youtubeId: "-7HBcwUyapA",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight",
    content: "The invisible realities experienced by consciousness explorers.",
    excerpt: "First-hand accounts of non-ordinary states of consciousness."
  },
  {
    title: "Le Belize, terre des Mayas | ARTE Family",
    youtubeId: "9fQhWZ6P1D8",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight",
    content: "Exploring the ancient Mayan civilization and their spiritual wisdom.",
    excerpt: "Discovering the spiritual heritage of the Maya in Belize."
  },
  {
    title: "[DOC] Les maitres de l'eau – Viktor Schauberger – Alexander Lauterwasser – Roland Plocher",
    youtubeId: "6hCHBd_nePM",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight",
    content: "Documentary about water masters and the hidden properties of water.",
    excerpt: "Understanding water's mysterious properties and consciousness."
  },
  {
    title: "C W Leadbeater, Dr Annie Besant and J Krishnamurti",
    youtubeId: "nzfr-5NeUcQ",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Blurred",
    school: "Insight",
    content: "Exploring the teachings of these spiritual pioneers and their impact.",
    excerpt: "Legacy of spiritual teachers and their contributions to consciousness."
  },
  {
    title: "Once You Know How To Think In 4 Dimensions, You Can See The Invisible",
    youtubeId: "tcUxtew1gA0",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Focused",
    school: "Insight",
    content: "Learning to think in four dimensions to perceive invisible realities.",
    excerpt: "Expanding consciousness to perceive higher dimensional realities."
  },
  {
    title: "Classroom: Mr. Randall Carlson Part 2",
    youtubeId: "mahwFzehYmY",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Focused",
    school: "Insight",
    content: "Randall Carlson's classroom teachings on ancient civilizations and cosmic cycles.",
    excerpt: "Understanding ancient wisdom and cosmic patterns in human history."
  },
  {
    title: "All Is Self (Documentary)",
    youtubeId: "Z2HEV4CcdFM",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Focused",
    school: "Insight",
    content: "Documentary exploring the fundamental unity of all existence.",
    excerpt: "Realizing the essential oneness underlying all apparent diversity."
  },
  {
    title: "Everything and Nothing: Part 1, Everything 4k",
    youtubeId: "2WFbWk_oHDE",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Focused",
    school: "Insight",
    content: "Exploring the nature of everything and nothing in the universe.",
    excerpt: "Understanding the fundamental nature of existence and non-existence."
  },
  {
    title: "Lawrence Krauss – Illusion 1: A Universe from Nothing – Scientifically Informed Philosophy S1E1",
    youtubeId: "LA1kyfEB1dE",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Lawrence Krauss explores how a universe can emerge from nothing.",
    excerpt: "Scientific and philosophical exploration of cosmic origins."
  },
  {
    title: "Cymatics full documentary (part 1 of 4). Bringing matter to life with sound",
    youtubeId: "Pmsfuj1Rk9c",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Exploring how sound creates patterns in matter and brings life to form.",
    excerpt: "Understanding the relationship between sound, vibration, and material form."
  },
  {
    title: "40 ans d'études des frontières de la Vie – Avec Raymond MOODY",
    youtubeId: "bszB9uFlOsg",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Raymond Moody's 40 years of research into near-death experiences.",
    excerpt: "Decades of research into consciousness beyond physical death."
  },
  {
    title: "A Mysterious Design That Appears Across Millennia | Terry Moore | TED",
    youtubeId: "XqUOgqlZ8bc",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Terry Moore reveals a mysterious design pattern that appears throughout human history.",
    excerpt: "Discovering ancient patterns that transcend time and culture."
  },
  {
    title: "ARTE | La Magie Du Son",
    youtubeId: "ZwgovJSQ5UM",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Exploring the magic of sound and its effects on consciousness and matter.",
    excerpt: "Understanding the transformative power of sound and vibration."
  },
  {
    title: "Avi Loeb: Aliens, Black Holes, and the Mystery of the Oumuamua | Lex Fridman Podcast #154",
    youtubeId: "plcc6E-E1uU",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Avi Loeb discusses aliens, black holes, and the mysterious Oumuamua object.",
    excerpt: "Exploring cosmic mysteries and potential extraterrestrial phenomena."
  },
  {
    title: "LES RÉALITÉS (IN)VISIBLES DE LAURENT BOULANGER",
    youtubeId: "c3jC3eQlqRo",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Laurent Boulanger's exploration of invisible realities and consciousness.",
    excerpt: "Personal journey into non-ordinary states of consciousness."
  },
  {
    title: "LES RÉALITÉS (IN)VISIBLES DE ROMUALD LETERRIER",
    youtubeId: "LmQIwdVo2wU",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Romuald Leterrier's experiences with invisible realities and consciousness.",
    excerpt: "Exploring hidden dimensions of reality through personal experience."
  },
  {
    title: "Joe Rogan Experience #2142 – Christopher Dunn",
    youtubeId: "R6xHjdF4jSU",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Christopher Dunn discusses ancient technology and lost knowledge.",
    excerpt: "Exploring advanced ancient technologies and forgotten wisdom."
  },
  {
    title: "The Future of Quantum Computing with Michio Kaku, Neil deGrasse Tyson & More",
    youtubeId: "lum6rdKr4To",
    constellation: "Pause Buttons",
    family: "Thought Catchers",
    difficulty: "Fuzzy",
    school: "Insight",
    content: "Panel discussion on the future of quantum computing and its implications.",
    excerpt: "Understanding the revolutionary potential of quantum computing."
  },

  // Ignition School
  {
    title: "Zetigest – Moving Forward",
    youtubeId: "2VBddaEYzBs",
    constellation: "Feed Puppets",
    family: "Mind Hackers",
    difficulty: "Glimpses",
    school: "Ignition",
    content: "Zetigest explores the evolution of consciousness and societal transformation.",
    excerpt: "Understanding the evolution of human consciousness and society."
  },
  {
    title: "PROPAGANDA For High School Kids In 1948!",
    youtubeId: "T2IaJwkqgPk",
    constellation: "Hidden Commands",
    family: "Mind Hackers",
    difficulty: "Blind",
    school: "Ignition",
    content: "Historical propaganda techniques and their impact on young minds.",
    excerpt: "Understanding how propaganda shapes perception and behavior."
  },
  {
    title: "Stefan Molyneux – The Story of Your Enslavement",
    youtubeId: "3uPY4AezWvY",
    constellation: "Hidden Commands",
    family: "Mind Hackers",
    difficulty: "Clear",
    school: "Ignition",
    content: "Stefan Molyneux explores the mechanisms of social control and enslavement.",
    excerpt: "Understanding the systems that limit human freedom and autonomy."
  },
  {
    title: "NOYAU DUR #14 ∴ MK-ULTRA Les Enfants dont on ne parle pas",
    youtubeId: "AoC4xUjfmVo",
    constellation: "Mind Traps",
    family: "Mind Hackers",
    difficulty: "Blurred",
    school: "Ignition",
    content: "Exploring the dark history of MK-ULTRA and mind control experiments.",
    excerpt: "Understanding the reality of psychological manipulation and control."
  },
  {
    title: "Question the Herd | Brain Games",
    youtubeId: "0IJCXXTMrv8",
    constellation: "Mind Traps",
    family: "Mind Hackers",
    difficulty: "Clear",
    school: "Ignition",
    content: "Learning to question groupthink and develop independent thinking.",
    excerpt: "Developing critical thinking skills to avoid herd mentality."
  },
  {
    title: "The Rise of Transhumanism: Do We Have the Wisdom to Not Forget What Makes Us Human? | Gregg Braden",
    youtubeId: "YpYDN1VtE5M",
    constellation: "Avatar Illusions",
    family: "Persona Shifters",
    difficulty: "Clear",
    school: "Ignition",
    content: "Gregg Braden discusses transhumanism and preserving human essence.",
    excerpt: "Balancing technological advancement with human wisdom and values."
  },
  {
    title: "Graham Hancock – The War on Consciousness BANNED TED TALK",
    youtubeId: "Y0c5nIvJH7w",
    constellation: "I-Dissolvers",
    family: "Persona Shifters",
    difficulty: "Glimpses",
    school: "Ignition",
    content: "Graham Hancock's banned TED talk on consciousness and psychedelics.",
    excerpt: "Understanding the suppression of consciousness research and psychedelics."
  },
  {
    title: "Live – Le Bon Gros Live #DATAGUEULE",
    youtubeId: "DK80UZgltvI",
    constellation: "Numbers Don't Lie",
    family: "Reality Shatters",
    difficulty: "Clear",
    school: "Ignition",
    content: "Data-driven analysis revealing hidden truths about society and power.",
    excerpt: "Using data and statistics to expose hidden realities."
  },
  {
    title: "The New Watchdogs",
    youtubeId: "OGt5ZuBy_KE",
    constellation: "Whistleblowers",
    family: "Reality Shatters",
    difficulty: "Zoomed In",
    school: "Ignition",
    content: "Exploring the role of whistleblowers in exposing truth and corruption.",
    excerpt: "Understanding the importance of truth-tellers in society."
  },
  {
    title: "13th (2016)",
    youtubeId: "krfcq5pF8u8",
    constellation: "Whistleblowers",
    family: "Reality Shatters",
    difficulty: "Zoomed In",
    school: "Ignition",
    content: "Documentary exploring the 13th Amendment and mass incarceration.",
    excerpt: "Understanding the systemic issues in the criminal justice system."
  },
  {
    title: "The Panama Papers: Behind the Scheme",
    youtubeId: "lTlzLADvLfA",
    constellation: "Whistleblowers",
    family: "Reality Shatters",
    difficulty: "Zoomed In",
    school: "Ignition",
    content: "Behind-the-scenes look at the Panama Papers leak and its impact.",
    excerpt: "Understanding global corruption and financial secrecy."
  },
  {
    title: "Inside Job",
    youtubeId: "T2IaJwkqgPk",
    constellation: "Golden Shackles",
    family: "Veil Piercers",
    difficulty: "3D",
    school: "Ignition",
    content: "Documentary exposing the 2008 financial crisis and its causes.",
    excerpt: "Understanding the systemic corruption behind financial crises."
  },
  {
    title: "Sucre, le doux mensonge",
    youtubeId: "WuWAlXkGbCg",
    constellation: "Golden Shackles",
    family: "Veil Piercers",
    difficulty: "Blurred",
    school: "Ignition",
    content: "The sweet lie of sugar and its impact on health and society.",
    excerpt: "Understanding the hidden dangers of sugar consumption."
  },
  {
    title: "Four Horsemen – Feature Documentary – Official Version",
    youtubeId: "5fbvquHSPJU",
    constellation: "Golden Shackles",
    family: "Veil Piercers",
    difficulty: "Fuzzy",
    school: "Ignition",
    content: "Documentary exploring the four horsemen of modern apocalypse.",
    excerpt: "Understanding the major challenges facing modern society."
  },
  {
    title: "Capitalism: A Love Story (2009)",
    youtubeId: "cK4H79j1I4A",
    constellation: "Golden Shackles",
    family: "Veil Piercers",
    difficulty: "Zoomed In",
    school: "Ignition",
    content: "Michael Moore's exploration of capitalism and its impact on society.",
    excerpt: "Critical examination of capitalism and economic inequality."
  },
  {
    title: "The Corporation (2003)",
    youtubeId: "6v8e7dUwq_Q",
    constellation: "Puppet Masters",
    family: "Veil Piercers",
    difficulty: "3D",
    school: "Ignition",
    content: "Documentary examining the nature and impact of corporations.",
    excerpt: "Understanding corporate power and its influence on society."
  },
  {
    title: "The Square: Egypt at War (2013)",
    youtubeId: "2a6SLuVtiVU",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "3D",
    school: "Ignition",
    content: "Documentary about the Egyptian revolution and its aftermath.",
    excerpt: "Understanding revolution, media manipulation, and social change."
  },
  {
    title: "Zeitgeist: The Great Deception",
    youtubeId: "LPhANpsR1gM",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Blind",
    school: "Ignition",
    content: "Exploring the great deception behind modern society and institutions.",
    excerpt: "Understanding the hidden mechanisms of social control."
  },
  {
    title: "Ce qui se passe ici est HALLUCINANT",
    youtubeId: "uwh5N5mtsks",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Blurred",
    school: "Ignition",
    content: "Revealing the hallucinatory nature of modern reality and perception.",
    excerpt: "Understanding how reality is constructed and manipulated."
  },
  {
    title: "L'ère de la pensée unique",
    youtubeId: "5ZMwV2IE6rs",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Blurred",
    school: "Ignition",
    content: "Exploring the era of single thought and its impact on society.",
    excerpt: "Understanding the dangers of ideological conformity."
  },
  {
    title: "Manufacturing Consent: Noam Chomsky and the Media",
    youtubeId: "BQXsPU25B60",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Clear",
    school: "Ignition",
    content: "Noam Chomsky explains how consent is manufactured through media.",
    excerpt: "Understanding media manipulation and propaganda techniques."
  },
  {
    title: "John Pilger – La Guerre Invisible (2010) – [VOSTFR]",
    youtubeId: "hJh_7Xjq1ek",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Clear",
    school: "Ignition",
    content: "John Pilger's documentary about invisible wars and media manipulation.",
    excerpt: "Understanding hidden conflicts and media distortion."
  },
  {
    title: "ROTHSCHILD GATE : OÙ SONT LES MILLIONS DE MACRON ? CE JOURNALISTE A ENQUÊTÉ",
    youtubeId: "VNh2o7cPiLM",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Clear",
    school: "Ignition",
    content: "Investigative journalism about financial corruption and power.",
    excerpt: "Understanding financial corruption and political power."
  },
  {
    title: "22 minutes pour sauver l'univers (ok un peu plus)",
    youtubeId: "Ss6vLmLcCbU",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Focused",
    school: "Ignition",
    content: "Urgent call to action to save the universe and consciousness.",
    excerpt: "Understanding the urgency of spiritual and environmental action."
  },
  {
    title: "Le fond de l'air est bleu  – LE FILM  (English Subtitle)",
    youtubeId: "D2KuKYXmLkQ",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Focused",
    school: "Ignition",
    content: "Documentary exploring the blue foundation of air and consciousness.",
    excerpt: "Understanding the fundamental nature of reality and perception."
  },
  {
    title: "The War You Don't See – John Pilger",
    youtubeId: "5mDuxFnn2RY",
    constellation: "Smoke & Mirrors",
    family: "Veil Piercers",
    difficulty: "Zoomed In",
    school: "Ignition",
    content: "John Pilger exposes the hidden wars and media manipulation.",
    excerpt: "Understanding the reality of war and media distortion."
  }
];

// Function to insert posts into database
async function insertAllPosts() {
  console.log('🚀 Starting to insert all 69 posts into the database...');
  
  let successCount = 0;
  let errorCount = 0;
  const errors = [];

  for (let i = 0; i < allPosts.length; i++) {
    const post = allPosts[i];
    
    try {
      // Prepare post data
      const postData = {
        title: post.title,
        content: post.content,
        excerpt: post.excerpt,
        post_type: 'video',
        video_url: `https://www.youtube.com/watch?v=${post.youtubeId}`,
        image_url: `https://img.youtube.com/vi/${post.youtubeId}/maxresdefault.jpg`,
        tags: [post.school, post.family, post.constellation].filter(Boolean),
        is_published: true,
        featured: false,
        user_id: 'system', // You may need to change this to a real user ID
        is_public: true,
        // Stellar Nexus fields
        difficulty: post.difficulty ? difficultyMap[post.difficulty] || 5 : 5,
        constellation_family: post.family || null,
        constellation: post.constellation || null,
        level: post.school,
        xp_reward: post.difficulty ? getXPReward(post.difficulty) : 100,
        youtube_id: post.youtubeId
      };

      // Insert post
      const { data, error } = await supabase
        .from('posts')
        .insert([postData])
        .select();

      if (error) {
        throw error;
      }

      successCount++;
      console.log(`✅ Inserted: ${post.title} (${post.school} - ${post.constellation})`);
      
      // Add a small delay to avoid overwhelming the database
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      errorCount++;
      errors.push({
        title: post.title,
        error: error.message
      });
      console.error(`❌ Error inserting: ${post.title} - ${error.message}`);
    }
  }

  console.log('\n📊 Insertion Complete:');
  console.log(`   Total posts: ${allPosts.length}`);
  console.log(`   Successful: ${successCount}`);
  console.log(`   Failed: ${errorCount}`);
  
  if (errors.length > 0) {
    console.log('\n❌ Errors:');
    errors.forEach(error => {
      console.log(`   - ${error.title}: ${error.error}`);
    });
  }

  return { successCount, errorCount, errors };
}

// Run the insertion
insertAllPosts()
  .then(result => {
    console.log('\n🎉 Database insertion process completed!');
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }); 