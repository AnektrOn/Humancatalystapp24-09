-- Add more sample courses for different masterschools
-- Run this in Supabase SQL Editor to see the full masterschool layout

-- Add Ignition courses (always available)
INSERT INTO courses_metadata (course_id, course_title, school_name, masterschool, difficulty_level, topic, duration_hours, xp_threshold, master_skill_linked, stats_linked, status) VALUES 
(2, 'Introduction to Critical Thinking', 'School of Foundational Knowledge', 'Ignition', 'beginner', 'Philosophy', 4, 0, 'Analytical Skills', 'Logic Points', 'published'),
(3, 'Basic Economics Principles', 'School of Foundational Knowledge', 'Ignition', 'beginner', 'Economics', 6, 0, 'Economic Literacy', 'Research Skills', 'published');

-- Add Insight courses (15,000 XP required)
INSERT INTO courses_metadata (course_id, course_title, school_name, masterschool, difficulty_level, topic, duration_hours, xp_threshold, master_skill_linked, stats_linked, status) VALUES 
(4, 'Advanced Political Theory', 'School of Advanced Studies', 'Insight', 'intermediate', 'Political Science', 10, 15000, 'Political Analysis', 'Critical Thinking', 'published'),
(5, 'Behavioral Psychology Deep Dive', 'School of Human Sciences', 'Insight', 'intermediate', 'Psychology', 8, 15000, 'Human Understanding', 'Empathy Points', 'published');

-- Add Transformation courses (30,000 XP required)
INSERT INTO courses_metadata (course_id, course_title, school_name, masterschool, difficulty_level, topic, duration_hours, xp_threshold, master_skill_linked, stats_linked, status) VALUES 
(6, 'Systems Thinking Mastery', 'School of Transformation', 'Transformation', 'advanced', 'Systems Theory', 12, 30000, 'Systems Analysis', 'Strategic Thinking', 'published'),
(7, 'Leadership in Complex Organizations', 'School of Leadership', 'Transformation', 'advanced', 'Leadership', 15, 30000, 'Leadership Skills', 'Influence Points', 'published');

-- Add God mode courses (99,999 XP required)
INSERT INTO courses_metadata (course_id, course_title, school_name, masterschool, difficulty_level, topic, duration_hours, xp_threshold, master_skill_linked, stats_linked, status) VALUES 
(8, 'Transcendent Consciousness Studies', 'School of Godhood', 'God mode', 'master', 'Consciousness', 20, 99999, 'Transcendence', 'Wisdom Points', 'published'),
(9, 'Reality Architecture Fundamentals', 'School of Creation', 'God mode', 'master', 'Metaphysics', 25, 99999, 'Reality Shaping', 'Creation Force', 'published');

-- Add basic course structures for the new courses
INSERT INTO course_structure (course_id, chapter_count, chapter_title_1, lesson_1_1, lesson_1_2, chapter_title_2, lesson_2_1, lesson_2_2) VALUES 
(2, 2, 'Foundations of Logic', 'What is Critical Thinking?', 'Common Logical Fallacies', 'Practical Applications', 'Analyzing Arguments', 'Making Better Decisions'),
(3, 2, 'Economic Basics', 'Supply and Demand', 'Market Forces', 'Personal Finance', 'Budgeting Essentials', 'Investment Principles'),
(4, 2, 'Political Frameworks', 'Power Structures', 'Governance Models', 'Modern Challenges', 'Democracy vs Authoritarianism', 'Global Political Trends'),
(5, 2, 'Mind and Behavior', 'Cognitive Biases', 'Decision Making Psychology', 'Social Psychology', 'Group Dynamics', 'Influence and Persuasion'),
(6, 2, 'Systems Fundamentals', 'What are Systems?', 'Feedback Loops', 'Complex Systems', 'Emergence and Adaptation', 'Systems Intervention'),
(7, 2, 'Leadership Essentials', 'Leadership vs Management', 'Emotional Intelligence', 'Advanced Leadership', 'Change Management', 'Building High-Performance Teams'),
(8, 2, 'Consciousness Exploration', 'States of Consciousness', 'Meditation and Awareness', 'Transcendent States', 'Unity Consciousness', 'Integration and Application'),
(9, 2, 'Reality Fundamentals', 'Nature of Reality', 'Perception and Creation', 'Advanced Techniques', 'Manifestation Principles', 'Mastering Reality');

-- Add course descriptions
INSERT INTO course_description (course_id, chapter_1_description, lesson_1_1_description, lesson_1_2_description, chapter_2_description, lesson_2_1_description, lesson_2_2_description) VALUES 
(2, 'Learn the foundations of logical thinking and reasoning.', 'Introduction to critical thinking principles.', 'Common mistakes in reasoning.', 'Apply critical thinking to real-world scenarios.', 'How to analyze complex arguments.', 'Improve your decision-making process.'),
(3, 'Understand basic economic principles that govern markets.', 'The fundamental forces of economics.', 'How markets self-regulate.', 'Apply economics to personal financial decisions.', 'Managing your personal finances.', 'Building wealth through smart investments.'),
(4, 'Explore advanced political theories and frameworks.', 'Understanding how power works in society.', 'Different models of government.', 'Contemporary political challenges.', 'Comparing democratic and authoritarian systems.', 'How global politics is evolving.'),
(5, 'Deep dive into human psychology and behavior.', 'How our minds trick us.', 'The psychology behind our choices.', 'Understanding group behavior.', 'How groups influence individuals.', 'The science of persuasion.'),
(6, 'Master the art of systems thinking.', 'Introduction to systems theory.', 'Understanding system dynamics.', 'Working with complex adaptive systems.', 'How complex systems evolve.', 'How to effectively intervene in systems.'),
(7, 'Advanced leadership for complex organizations.', 'Key differences between leaders and managers.', 'The role of emotions in leadership.', 'Leading in uncertain times.', 'How to manage organizational change.', 'Creating and leading high-performance teams.'),
(8, 'Explore the deepest levels of human consciousness.', 'Different levels of awareness.', 'Practices for expanding consciousness.', 'Accessing transcendent states.', 'The experience of unity consciousness.', 'Bringing transcendent insights into daily life.'),
(9, 'Learn to architect and shape reality itself.', 'Understanding the fundamental nature of reality.', 'How perception creates experience.', 'Advanced reality-shaping techniques.', 'The principles of conscious manifestation.', 'Becoming a master of reality.');

-- Verify the new courses
SELECT 
    course_id,
    course_title,
    masterschool,
    difficulty_level,
    xp_threshold
FROM courses_metadata 
ORDER BY 
    CASE masterschool 
        WHEN 'Ignition' THEN 1
        WHEN 'Insight' THEN 2  
        WHEN 'Transformation' THEN 3
        WHEN 'God mode' THEN 4
    END,
    course_id;
