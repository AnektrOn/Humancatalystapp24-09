-- Create sample course data for testing
-- This will populate the courses_metadata and course_structure tables

-- Insert sample courses into courses_metadata
INSERT INTO courses_metadata (
  course_id,
  course_title,
  course_description,
  school_name,
  masterschool,
  difficulty_level,
  topic,
  duration_hours,
  xp_threshold,
  status,
  created_at
) VALUES 
(
  1,
  'The Shock Doctrine: Understanding Disaster Capitalism',
  'Explore Naomi Klein''s groundbreaking analysis of how economic shock therapy has been used to implement radical free-market policies during times of crisis.',
  'Critical Theory Institute',
  'Political Economy',
  'intermediate',
  'Political Science',
  12,
  500,
  'published',
  NOW()
),
(
  2,
  'The Politics of Ecstasy: Psychedelics and Social Change',
  'Dive into Timothy Leary''s exploration of consciousness expansion and its implications for personal and social transformation.',
  'Consciousness Studies Center',
  'Psychedelic Research',
  'beginner',
  'Psychology',
  8,
  300,
  'published',
  NOW()
),
(
  3,
  'The Kybalion: Hermetic Philosophy and Mental Transmutation',
  'Study the seven hermetic principles and their application to understanding the universe and mastering mental processes.',
  'Hermetic Academy',
  'Esoteric Studies',
  'advanced',
  'Philosophy',
  15,
  750,
  'published',
  NOW()
);

-- Insert sample course structures
INSERT INTO course_structure (
  course_id,
  chapter_id_1,
  chapter_id_2,
  chapter_id_3,
  chapter_id_4,
  chapter_id_5,
  chapter_title_1,
  chapter_title_2,
  chapter_title_3,
  chapter_title_4,
  chapter_title_5,
  chapter_count,
  created_at
) VALUES 
(
  1,
  'ch_1_1',
  'ch_1_2',
  'ch_1_3',
  'ch_1_4',
  'ch_1_5',
  'Psychological and Political Roots: From Electroshock Experiments to State Repression',
  'The Rise of Neoliberalism: The Intellectual Laboratory and Global Expansion',
  'Crisis as Opportunity: Economic Shock Therapy and Its Early Trials',
  'The Intertwining of Torture, Trauma, and Economic Policy',
  'Latin America''s Shock Laboratory: Coups, Dictatorships, and Economic Overhauls',
  5,
  NOW()
),
(
  2,
  'ch_2_1',
  'ch_2_2',
  'ch_2_3',
  'ch_2_4',
  'ch_2_5',
  'Defining Ecstasy: The Meaning, Process, and Political Context',
  'The Seven Basic Spiritual Questions: Science, Religion, and the Psychedelic Experience',
  'Historical Context: From Tribal Shamanism to the Psychedelic Counterculture',
  'The Psychedelic Experience: Practices, Preparation, and the Good Friday Study',
  'Psychedelics, Policy, and Cultural Opposition',
  5,
  NOW()
),
(
  3,
  'ch_3_1',
  'ch_3_2',
  'ch_3_3',
  'ch_3_4',
  'ch_3_5',
  'Hermes Trismegistus and the Hermetic Tradition',
  'Nature and Preservation of the Hermetic Teachings',
  'The Master Key: The Kybalion and Hermetic Alchemy',
  'Mental Transmutation and the Mastery of Mind',
  'Mentalism, Correspondence, and Vibration',
  5,
  NOW()
);

-- Insert sample course content (lessons)
INSERT INTO course_content (
  lesson_id,
  lesson_title,
  lesson_content,
  attached_to_chapter,
  chapter_id,
  chapter_number,
  lesson_number,
  is_published,
  created_at
) VALUES 
-- Course 1 lessons
('l_1_1_1', 'Getting Started', 'Introduction to the concept of disaster capitalism and its historical roots.', 'Psychological and Political Roots: From Electroshock Experiments to State Repression', 'ch_1_1', 1, 1, true, NOW()),
('l_1_1_2', 'Electroshock Experiments', 'Understanding the psychological basis of shock therapy and its political applications.', 'Psychological and Political Roots: From Electroshock Experiments to State Repression', 'ch_1_1', 1, 2, true, NOW()),
('l_1_2_1', 'The Chicago School', 'Exploring the intellectual foundations of neoliberal economic theory.', 'The Rise of Neoliberalism: The Intellectual Laboratory and Global Expansion', 'ch_1_2', 2, 1, true, NOW()),
('l_1_2_2', 'Global Expansion', 'How neoliberal policies spread worldwide through international institutions.', 'The Rise of Neoliberalism: The Intellectual Laboratory and Global Expansion', 'ch_1_2', 2, 2, true, NOW()),

-- Course 2 lessons
('l_2_1_1', 'Defining Ecstasy', 'Understanding the true meaning of ecstasy beyond recreational drug use.', 'Defining Ecstasy: The Meaning, Process, and Political Context', 'ch_2_1', 1, 1, true, NOW()),
('l_2_1_2', 'Political Context', 'The social and political implications of consciousness expansion.', 'Defining Ecstasy: The Meaning, Process, and Political Context', 'ch_2_1', 1, 2, true, NOW()),
('l_2_2_1', 'Seven Questions', 'The fundamental spiritual questions that psychedelics help us explore.', 'The Seven Basic Spiritual Questions: Science, Religion, and the Psychedelic Experience', 'ch_2_2', 2, 1, true, NOW()),
('l_2_2_2', 'Science vs Religion', 'Bridging the gap between scientific understanding and spiritual experience.', 'The Seven Basic Spiritual Questions: Science, Religion, and the Psychedelic Experience', 'ch_2_2', 2, 2, true, NOW()),

-- Course 3 lessons
('l_3_1_1', 'Hermes Trismegistus', 'Introduction to the legendary figure and his teachings.', 'Hermes Trismegistus and the Hermetic Tradition', 'ch_3_1', 1, 1, true, NOW()),
('l_3_1_2', 'Hermetic Tradition', 'The historical development and preservation of hermetic knowledge.', 'Hermes Trismegistus and the Hermetic Tradition', 'ch_3_1', 1, 2, true, NOW()),
('l_3_2_1', 'Nature of Teachings', 'Understanding the fundamental nature of hermetic philosophy.', 'Nature and Preservation of the Hermetic Teachings', 'ch_3_2', 2, 1, true, NOW()),
('l_3_2_2', 'Preservation Methods', 'How hermetic knowledge has been preserved through the ages.', 'Nature and Preservation of the Hermetic Teachings', 'ch_3_2', 2, 2, true, NOW());

-- Verify the data was inserted
SELECT 'courses_metadata' as table_name, COUNT(*) as row_count FROM courses_metadata
UNION ALL
SELECT 'course_structure' as table_name, COUNT(*) as row_count FROM course_structure
UNION ALL
SELECT 'course_content' as table_name, COUNT(*) as row_count FROM course_content;
