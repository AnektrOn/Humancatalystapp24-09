-- Sample Quiz Data Migration
-- This migration adds sample quiz questions and quizzes for testing

-- 1. Insert sample quiz questions
INSERT INTO quiz_questions (id, question, options, correct_answer, explanation) VALUES
-- Mindfulness Questions
('q1', 'What is mindfulness?', 
 ARRAY['A type of meditation', 'The practice of focusing attention on the present moment', 'A breathing exercise', 'A form of exercise'], 
 1, 'Mindfulness is the practice of purposely focusing your attention on the present moment and accepting it without judgment.'),

('q2', 'Which of the following is NOT a benefit of mindfulness?', 
 ARRAY['Reduced stress', 'Better sleep', 'Increased muscle mass', 'Improved focus'], 
 2, 'While mindfulness has many benefits, increased muscle mass is not one of them. That comes from exercise.'),

('q3', 'What is the purpose of mindful breathing?', 
 ARRAY['To fall asleep faster', 'To anchor your attention in the present moment', 'To increase heart rate', 'To reduce appetite'], 
 1, 'Mindful breathing serves as an anchor to bring your attention back to the present moment when your mind wanders.'),

-- Existential Autopilot Questions
('q4', 'What is existential autopilot?', 
 ARRAY['A type of meditation', 'A state where habits override conscious choice', 'A breathing technique', 'A form of exercise'], 
 1, 'Existential autopilot is a pervasive state where your mind and habits override conscious choice.'),

('q5', 'Which brain network is associated with autopilot behavior?', 
 ARRAY['Default Mode Network (DMN)', 'Executive Control Network', 'Salience Network', 'Attention Network'], 
 0, 'The Default Mode Network (DMN) activates when you''re not engaged in focused, goal-directed tasks.'),

('q6', 'What is the Cue-Routine-Reward loop?', 
 ARRAY['A meditation technique', 'A process that explains how behaviors become automatic', 'A breathing exercise', 'A form of therapy'], 
 1, 'The Cue-Routine-Reward loop explains how repeated behaviors become automatic through cue triggers, routine execution, and reward feedback.'),

-- Breathing Techniques Questions
('q7', 'What is the 4-7-8 breathing technique?', 
 ARRAY['Inhale for 4, hold for 7, exhale for 8 seconds', 'Inhale for 8, hold for 4, exhale for 7 seconds', 'Inhale for 7, hold for 8, exhale for 4 seconds', 'Inhale for 4, hold for 8, exhale for 7 seconds'], 
 0, 'The 4-7-8 technique involves inhaling for 4 seconds, holding for 7 seconds, and exhaling for 8 seconds.'),

('q8', 'What is diaphragmatic breathing?', 
 ARRAY['Breathing through your nose', 'Breathing using your diaphragm instead of chest', 'Breathing quickly', 'Breathing through your mouth'], 
 1, 'Diaphragmatic breathing involves using your diaphragm (belly breathing) instead of shallow chest breathing.'),

-- Body Scan Questions
('q9', 'What is the purpose of a body scan meditation?', 
 ARRAY['To fall asleep', 'To develop body awareness and release tension', 'To increase heart rate', 'To reduce appetite'], 
 1, 'Body scan meditation helps develop awareness of bodily sensations and release physical tension.'),

('q10', 'How should you approach a body scan?', 
 ARRAY['Rush through it quickly', 'Move slowly and pay attention to each body part', 'Skip uncomfortable areas', 'Only focus on painful areas'], 
 1, 'In a body scan, you should move slowly and pay attention to each body part without judgment.');

-- 2. Insert sample quizzes for lessons
INSERT INTO quizzes (id, title, lesson_id, course_id, questions, xp_reward) VALUES
-- Quiz for Lesson 1: Introduction to Mindfulness
('quiz1', 'Mindfulness Basics Quiz', 
 '550e8400-e29b-41d4-a716-446655440001', -- lesson_id (you'll need to replace with actual lesson ID)
 '550e8400-e29b-41d4-a716-446655440000', -- course_id (you'll need to replace with actual course ID)
 ARRAY['q1', 'q2', 'q3'], 
 50),

-- Quiz for Lesson 2: Defining Existential Autopilot  
('quiz2', 'Existential Autopilot Quiz',
 '550e8400-e29b-41d4-a716-446655440002', -- lesson_id (you'll need to replace with actual lesson ID)
 '550e8400-e29b-41d4-a716-446655440000', -- course_id (you'll need to replace with actual course ID)
 ARRAY['q4', 'q5', 'q6'],
 50),

-- Quiz for Lesson 3: Breathing Techniques
('quiz3', 'Breathing Techniques Quiz',
 '550e8400-e29b-41d4-a716-446655440003', -- lesson_id (you'll need to replace with actual lesson ID)
 '550e8400-e29b-41d4-a716-446655440000', -- course_id (you'll need to replace with actual course ID)
 ARRAY['q7', 'q8'],
 50),

-- Quiz for Lesson 4: Body Scan Meditation
('quiz4', 'Body Scan Quiz',
 '550e8400-e29b-41d4-a716-446655440004', -- lesson_id (you'll need to replace with actual lesson ID)
 '550e8400-e29b-41d4-a716-446655440000', -- course_id (you'll need to replace with actual course ID)
 ARRAY['q9', 'q10'],
 50); 