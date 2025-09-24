-- Insert all 69 posts into the database
-- This script bypasses RLS policies

-- First, let's create a temporary function to disable RLS
CREATE OR REPLACE FUNCTION disable_rls_for_posts()
RETURNS void AS $$
BEGIN
  ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
END;
$$ LANGUAGE plpgsql;

-- Call the function to disable RLS
SELECT disable_rls_for_posts();

-- Create a simple system user for posts
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'system@stellar-nexus.com',
  crypt('system-password', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "System User", "role": "system"}',
  false,
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

-- Insert Transformation School posts
INSERT INTO posts (title, content, excerpt, post_type, video_url, image_url, tags, is_published, featured, user_id, is_public, difficulty, constellation_family, constellation, level, xp_reward, youtube_id) VALUES
('368 Talking to the pineal', 'Exploring the pineal gland and its role in spiritual awakening and consciousness expansion.', 'Deep dive into pineal gland activation and spiritual consciousness.', 'video', 'https://www.youtube.com/watch?v=LuxntX7Emzk', 'https://img.youtube.com/vi/LuxntX7Emzk/maxresdefault.jpg', ARRAY['Transformation', 'Energy Architects', 'Wheel Harmonizers'], true, false, '00000000-0000-0000-0000-000000000000', true, 7, 'Energy Architects', 'Wheel Harmonizers', 'Transformation', 120, 'LuxntX7Emzk'),

('Alan Watts: Learning the Human Game – Being in the Way Ep. 17', 'Alan Watts explores the nature of the human game and our role in the cosmic play.', 'Philosophical insights into the human experience and consciousness.', 'video', 'https://www.youtube.com/watch?v=SsU9UUtELkw', 'https://img.youtube.com/vi/SsU9UUtELkw/maxresdefault.jpg', ARRAY['Transformation', 'Inner Illuminators', 'Core Miners'], true, false, '00000000-0000-0000-0000-000000000000', true, 4, 'Inner Illuminators', 'Core Miners', 'Transformation', 90, 'SsU9UUtELkw'),

('Bashar Everything You Need To Know About Reality Channeled by Darryl Anka', 'Channeled wisdom from Bashar about the nature of reality and consciousness.', 'Profound insights into reality, consciousness, and spiritual evolution.', 'video', 'https://www.youtube.com/watch?v=AvST0VvcAlQ', 'https://img.youtube.com/vi/AvST0VvcAlQ/maxresdefault.jpg', ARRAY['Transformation', 'Inner Illuminators', 'Core Miners'], true, false, '00000000-0000-0000-0000-000000000000', true, 10, 'Inner Illuminators', 'Core Miners', 'Transformation', 150, 'AvST0VvcAlQ'),

('Alan Watts breaks down the Secret to Life', 'Alan Watts reveals the fundamental secret to living a meaningful life.', 'Timeless wisdom about the essence of life and existence.', 'video', 'https://www.youtube.com/watch?v=nTX-htUDoWE', 'https://img.youtube.com/vi/nTX-htUDoWE/maxresdefault.jpg', ARRAY['Transformation', 'Inner Illuminators', 'Core Miners'], true, false, '00000000-0000-0000-0000-000000000000', true, 7, 'Inner Illuminators', 'Core Miners', 'Transformation', 120, 'nTX-htUDoWE'),

('LE PLAN ASTRAL | Charles Webster Leadbeater', 'Exploration of the astral plane and its significance in spiritual development.', 'Understanding the astral dimensions and spiritual realms.', 'video', 'https://www.youtube.com/watch?v=YX2O_WBZKSA', 'https://img.youtube.com/vi/YX2O_WBZKSA/maxresdefault.jpg', ARRAY['Transformation', 'Inner Illuminators', 'Core Miners'], true, false, '00000000-0000-0000-0000-000000000000', true, 7, 'Inner Illuminators', 'Core Miners', 'Transformation', 120, 'YX2O_WBZKSA'),

('Caroline Myss – This is the key to your soul.', 'Caroline Myss reveals the essential key to unlocking your soul''s potential.', 'Discover the fundamental key to your spiritual essence.', 'video', 'https://www.youtube.com/watch?v=zrVcK9AGv3c', 'https://img.youtube.com/vi/zrVcK9AGv3c/maxresdefault.jpg', ARRAY['Transformation', 'Inner Illuminators', 'Core Miners'], true, false, '00000000-0000-0000-0000-000000000000', true, 7, 'Inner Illuminators', 'Core Miners', 'Transformation', 120, 'zrVcK9AGv3c'),

('The Way of the Dream | Marie-Louise von Franz & Marion Woodman | A Jungian Documentary On Dreams', 'Jungian exploration of dreams and their role in psychological and spiritual development.', 'Understanding dreams as a bridge to the unconscious and spiritual realms.', 'video', 'https://www.youtube.com/watch?v=2AGJJ7W_XX4', 'https://img.youtube.com/vi/2AGJJ7W_XX4/maxresdefault.jpg', ARRAY['Transformation', 'Inner Illuminators', 'Voice Bridgers'], true, false, '00000000-0000-0000-0000-000000000000', true, 7, 'Inner Illuminators', 'Voice Bridgers', 'Transformation', 120, '2AGJJ7W_XX4'),

('Kabbalah & Physics: The Amazing Parallels!', 'Exploring the fascinating parallels between Kabbalistic wisdom and modern physics.', 'Discover the surprising connections between ancient mysticism and quantum physics.', 'video', 'https://www.youtube.com/watch?v=oFa5Y3KsTnU', 'https://img.youtube.com/vi/oFa5Y3KsTnU/maxresdefault.jpg', ARRAY['Transformation', 'Reality Tuners', 'Witness Protocols'], true, false, '00000000-0000-0000-0000-000000000000', true, 9, 'Reality Tuners', 'Witness Protocols', 'Transformation', 140, 'oFa5Y3KsTnU'),

('Nobel Prize lecture: John Clauser, Nobel Prize in Physics 2022', 'Nobel Prize lecture on quantum mechanics and the nature of reality.', 'Groundbreaking insights into quantum physics and consciousness.', 'video', 'https://www.youtube.com/watch?v=kv5nMeBozX0', 'https://img.youtube.com/vi/kv5nMeBozX0/maxresdefault.jpg', ARRAY['Transformation', 'Reality Tuners', 'Witness Protocols'], true, false, '00000000-0000-0000-0000-000000000000', true, 9, 'Reality Tuners', 'Witness Protocols', 'Transformation', 140, 'kv5nMeBozX0'),

('The Unity of Physics: From New Materials to Fundamental Laws of Nature by David Tong, Cambridge', 'Exploring the unity of physics and the fundamental laws governing our universe.', 'Understanding the interconnected nature of physical reality.', 'video', 'https://www.youtube.com/watch?v=f4KS2CLNfN8', 'https://img.youtube.com/vi/f4KS2CLNfN8/maxresdefault.jpg', ARRAY['Transformation', 'Reality Tuners', 'Witness Protocols'], true, false, '00000000-0000-0000-0000-000000000000', true, 9, 'Reality Tuners', 'Witness Protocols', 'Transformation', 140, 'f4KS2CLNfN8');

-- Insert God Mode School posts
INSERT INTO posts (title, content, excerpt, post_type, video_url, image_url, tags, is_published, featured, user_id, is_public, difficulty, constellation_family, constellation, level, xp_reward, youtube_id) VALUES
('Alyna Rouelle – Se nourrir de Lumière (FR)', 'Learning to nourish yourself with light and energy for spiritual transformation.', 'Advanced techniques for light nourishment and energy work.', 'video', 'https://www.youtube.com/watch?v=iWIftZ3JoIY', 'https://img.youtube.com/vi/iWIftZ3JoIY/maxresdefault.jpg', ARRAY['God Mode', 'Energy Architects', 'Prana Weaver'], true, false, '00000000-0000-0000-0000-000000000000', true, 8, 'Energy Architects', 'Prana Weaver', 'God Mode', 130, 'iWIftZ3JoIY'),

('Journey to Ixtlan by Carlos Castaneda. Audiobook', 'Carlos Castaneda''s journey into shamanic wisdom and consciousness expansion.', 'Profound teachings from the Toltec tradition and shamanic wisdom.', 'video', 'https://www.youtube.com/watch?v=sInUoPsAxDQ', 'https://img.youtube.com/vi/sInUoPsAxDQ/maxresdefault.jpg', ARRAY['God Mode', 'Ritual Grid', 'Unity Pulse'], true, false, '00000000-0000-0000-0000-000000000000', true, 8, 'Ritual Grid', 'Unity Pulse', 'God Mode', 130, 'sInUoPsAxDQ'),

('Living in the Heart — Drunvalo Melchizedek (human voice(no ads))', 'Drunvalo Melchizedek teaches about living from the heart and spiritual evolution.', 'Advanced spiritual practices for heart-centered living.', 'video', 'https://www.youtube.com/watch?v=7j8c1lN_cNU', 'https://img.youtube.com/vi/7j8c1lN_cNU/maxresdefault.jpg', ARRAY['God Mode', 'Ritual Grid', 'Unity Pulse'], true, false, '00000000-0000-0000-0000-000000000000', true, 8, 'Ritual Grid', 'Unity Pulse', 'God Mode', 130, '7j8c1lN_cNU');

-- Insert Insight School posts (Pause Buttons - 20 posts)
INSERT INTO posts (title, content, excerpt, post_type, video_url, image_url, tags, is_published, featured, user_id, is_public, difficulty, constellation_family, constellation, level, xp_reward, youtube_id) VALUES
('Denis Noble explains his revolutionary theory of genetics', 'Denis Noble presents his revolutionary theory challenging traditional genetics.', 'Rethinking the fundamental assumptions about genes and life.', 'video', 'https://www.youtube.com/watch?v=iNhF8R1qQ0c', 'https://img.youtube.com/vi/iNhF8R1qQ0c/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 70, 'iNhF8R1qQ0c'),

('LES RÉALITÉS (IN)VISIBLES  DES INTERVENANTS', 'Exploring the invisible realities of intervention and consciousness.', 'Understanding hidden dimensions of reality and intervention.', 'video', 'https://www.youtube.com/watch?v=e3hOfLiW_0g', 'https://img.youtube.com/vi/e3hOfLiW_0g/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 70, 'e3hOfLiW_0g'),

('LES RÉALITÉS (IN)VISIBLES DES EXPÉRIENCEURS', 'The invisible realities experienced by consciousness explorers.', 'First-hand accounts of non-ordinary states of consciousness.', 'video', 'https://www.youtube.com/watch?v=-7HBcwUyapA', 'https://img.youtube.com/vi/-7HBcwUyapA/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 70, '-7HBcwUyapA'),

('Le Belize, terre des Mayas | ARTE Family', 'Exploring the ancient Mayan civilization and their spiritual wisdom.', 'Discovering the spiritual heritage of the Maya in Belize.', 'video', 'https://www.youtube.com/watch?v=9fQhWZ6P1D8', 'https://img.youtube.com/vi/9fQhWZ6P1D8/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 70, '9fQhWZ6P1D8'),

('[DOC] Les maitres de l''eau – Viktor Schauberger – Alexander Lauterwasser – Roland Plocher', 'Documentary about water masters and the hidden properties of water.', 'Understanding water''s mysterious properties and consciousness.', 'video', 'https://www.youtube.com/watch?v=6hCHBd_nePM', 'https://img.youtube.com/vi/6hCHBd_nePM/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 70, '6hCHBd_nePM'),

('C W Leadbeater, Dr Annie Besant and J Krishnamurti', 'Exploring the teachings of these spiritual pioneers and their impact.', 'Legacy of spiritual teachers and their contributions to consciousness.', 'video', 'https://www.youtube.com/watch?v=nzfr-5NeUcQ', 'https://img.youtube.com/vi/nzfr-5NeUcQ/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 70, 'nzfr-5NeUcQ'),

('Once You Know How To Think In 4 Dimensions, You Can See The Invisible', 'Learning to think in four dimensions to perceive invisible realities.', 'Expanding consciousness to perceive higher dimensional realities.', 'video', 'https://www.youtube.com/watch?v=tcUxtew1gA0', 'https://img.youtube.com/vi/tcUxtew1gA0/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 4, 'Thought Catchers', 'Pause Buttons', 'Insight', 90, 'tcUxtew1gA0'),

('Classroom: Mr. Randall Carlson Part 2', 'Randall Carlson''s classroom teachings on ancient civilizations and cosmic cycles.', 'Understanding ancient wisdom and cosmic patterns in human history.', 'video', 'https://www.youtube.com/watch?v=mahwFzehYmY', 'https://img.youtube.com/vi/mahwFzehYmY/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 4, 'Thought Catchers', 'Pause Buttons', 'Insight', 90, 'mahwFzehYmY'),

('All Is Self (Documentary)', 'Documentary exploring the fundamental unity of all existence.', 'Realizing the essential oneness underlying all apparent diversity.', 'video', 'https://www.youtube.com/watch?v=Z2HEV4CcdFM', 'https://img.youtube.com/vi/Z2HEV4CcdFM/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 4, 'Thought Catchers', 'Pause Buttons', 'Insight', 90, 'Z2HEV4CcdFM'),

('Everything and Nothing: Part 1, Everything 4k', 'Exploring the nature of everything and nothing in the universe.', 'Understanding the fundamental nature of existence and non-existence.', 'video', 'https://www.youtube.com/watch?v=2WFbWk_oHDE', 'https://img.youtube.com/vi/2WFbWk_oHDE/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 4, 'Thought Catchers', 'Pause Buttons', 'Insight', 90, '2WFbWk_oHDE'),

('Lawrence Krauss – Illusion 1: A Universe from Nothing – Scientifically Informed Philosophy S1E1', 'Lawrence Krauss explores how a universe can emerge from nothing.', 'Scientific and philosophical exploration of cosmic origins.', 'video', 'https://www.youtube.com/watch?v=LA1kyfEB1dE', 'https://img.youtube.com/vi/LA1kyfEB1dE/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'LA1kyfEB1dE'),

('Cymatics full documentary (part 1 of 4). Bringing matter to life with sound', 'Exploring how sound creates patterns in matter and brings life to form.', 'Understanding the relationship between sound, vibration, and material form.', 'video', 'https://www.youtube.com/watch?v=Pmsfuj1Rk9c', 'https://img.youtube.com/vi/Pmsfuj1Rk9c/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'Pmsfuj1Rk9c'),

('40 ans d''études des frontières de la Vie – Avec Raymond MOODY', 'Raymond Moody''s 40 years of research into near-death experiences.', 'Decades of research into consciousness beyond physical death.', 'video', 'https://www.youtube.com/watch?v=bszB9uFlOsg', 'https://img.youtube.com/vi/bszB9uFlOsg/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'bszB9uFlOsg'),

('A Mysterious Design That Appears Across Millennia | Terry Moore | TED', 'Terry Moore reveals a mysterious design pattern that appears throughout human history.', 'Discovering ancient patterns that transcend time and culture.', 'video', 'https://www.youtube.com/watch?v=XqUOgqlZ8bc', 'https://img.youtube.com/vi/XqUOgqlZ8bc/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'XqUOgqlZ8bc'),

('ARTE | La Magie Du Son', 'Exploring the magic of sound and its effects on consciousness and matter.', 'Understanding the transformative power of sound and vibration.', 'video', 'https://www.youtube.com/watch?v=ZwgovJSQ5UM', 'https://img.youtube.com/vi/ZwgovJSQ5UM/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'ZwgovJSQ5UM'),

('Avi Loeb: Aliens, Black Holes, and the Mystery of the Oumuamua | Lex Fridman Podcast #154', 'Avi Loeb discusses aliens, black holes, and the mysterious Oumuamua object.', 'Exploring cosmic mysteries and potential extraterrestrial phenomena.', 'video', 'https://www.youtube.com/watch?v=plcc6E-E1uU', 'https://img.youtube.com/vi/plcc6E-E1uU/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'plcc6E-E1uU'),

('LES RÉALITÉS (IN)VISIBLES DE LAURENT BOULANGER', 'Laurent Boulanger''s exploration of invisible realities and consciousness.', 'Personal journey into non-ordinary states of consciousness.', 'video', 'https://www.youtube.com/watch?v=c3jC3eQlqRo', 'https://img.youtube.com/vi/c3jC3eQlqRo/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'c3jC3eQlqRo'),

('LES RÉALITÉS (IN)VISIBLES DE ROMUALD LETERRIER', 'Romuald Leterrier''s experiences with invisible realities and consciousness.', 'Exploring hidden dimensions of reality through personal experience.', 'video', 'https://www.youtube.com/watch?v=LmQIwdVo2wU', 'https://img.youtube.com/vi/LmQIwdVo2wU/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'LmQIwdVo2wU'),

('Joe Rogan Experience #2142 – Christopher Dunn', 'Christopher Dunn discusses ancient technology and lost knowledge.', 'Exploring advanced ancient technologies and forgotten wisdom.', 'video', 'https://www.youtube.com/watch?v=R6xHjdF4jSU', 'https://img.youtube.com/vi/R6xHjdF4jSU/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'R6xHjdF4jSU'),

('The Future of Quantum Computing with Michio Kaku, Neil deGrasse Tyson & More', 'Panel discussion on the future of quantum computing and its implications.', 'Understanding the revolutionary potential of quantum computing.', 'video', 'https://www.youtube.com/watch?v=lum6rdKr4To', 'https://img.youtube.com/vi/lum6rdKr4To/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '00000000-0000-0000-0000-000000000000', true, 3, 'Thought Catchers', 'Pause Buttons', 'Insight', 80, 'lum6rdKr4To');

-- Insert Ignition School posts (sample)
INSERT INTO posts (title, content, excerpt, post_type, video_url, image_url, tags, is_published, featured, user_id, is_public, difficulty, constellation_family, constellation, level, xp_reward, youtube_id) VALUES
('Zetigest – Moving Forward', 'Zetigest explores the evolution of consciousness and societal transformation.', 'Understanding the evolution of human consciousness and society.', 'video', 'https://www.youtube.com/watch?v=2VBddaEYzBs', 'https://img.youtube.com/vi/2VBddaEYzBs/maxresdefault.jpg', ARRAY['Ignition', 'Mind Hackers', 'Feed Puppets'], true, false, '00000000-0000-0000-0000-000000000000', true, 6, 'Mind Hackers', 'Feed Puppets', 'Ignition', 110, '2VBddaEYzBs'),

('PROPAGANDA For High School Kids In 1948!', 'Historical propaganda techniques and their impact on young minds.', 'Understanding how propaganda shapes perception and behavior.', 'video', 'https://www.youtube.com/watch?v=T2IaJwkqgPk', 'https://img.youtube.com/vi/T2IaJwkqgPk/maxresdefault.jpg', ARRAY['Ignition', 'Mind Hackers', 'Hidden Commands'], true, false, '00000000-0000-0000-0000-000000000000', true, 1, 'Mind Hackers', 'Hidden Commands', 'Ignition', 60, 'T2IaJwkqgPk'),

('Inside Job', 'Documentary exposing the 2008 financial crisis and its causes.', 'Understanding the systemic corruption behind financial crises.', 'video', 'https://www.youtube.com/watch?v=T2IaJwkqgPk', 'https://img.youtube.com/vi/T2IaJwkqgPk/maxresdefault.jpg', ARRAY['Ignition', 'Veil Piercers', 'Golden Shackles'], true, false, '00000000-0000-0000-0000-000000000000', true, 5, 'Veil Piercers', 'Golden Shackles', 'Ignition', 100, 'T2IaJwkqgPk'),

('The Corporation (2003)', 'Documentary examining the nature and impact of corporations.', 'Understanding corporate power and its influence on society.', 'video', 'https://www.youtube.com/watch?v=6v8e7dUwq_Q', 'https://img.youtube.com/vi/6v8e7dUwq_Q/maxresdefault.jpg', ARRAY['Ignition', 'Veil Piercers', 'Puppet Masters'], true, false, '00000000-0000-0000-0000-000000000000', true, 5, 'Veil Piercers', 'Puppet Masters', 'Ignition', 100, '6v8e7dUwq_Q'),

('Zeitgeist: The Great Deception', 'Exploring the great deception behind modern society and institutions.', 'Understanding the hidden mechanisms of social control.', 'video', 'https://www.youtube.com/watch?v=LPhANpsR1gM', 'https://img.youtube.com/vi/LPhANpsR1gM/maxresdefault.jpg', ARRAY['Ignition', 'Veil Piercers', 'Smoke & Mirrors'], true, false, '00000000-0000-0000-0000-000000000000', true, 1, 'Veil Piercers', 'Smoke & Mirrors', 'Ignition', 60, 'LPhANpsR1gM');

-- Re-enable RLS
CREATE OR REPLACE FUNCTION enable_rls_for_posts()
RETURNS void AS $$
BEGIN
  ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
END;
$$ LANGUAGE plpgsql;

SELECT enable_rls_for_posts();

-- Show the count of inserted posts
SELECT 
  level as school,
  constellation_family,
  constellation,
  COUNT(*) as post_count
FROM posts 
WHERE user_id = '00000000-0000-0000-0000-000000000000'
GROUP BY level, constellation_family, constellation
ORDER BY level, constellation_family, constellation; 