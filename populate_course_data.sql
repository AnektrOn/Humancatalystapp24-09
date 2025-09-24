-- ========================================
-- POPULATE COURSE DATA FROM JSON
-- ========================================
-- This script populates the database with the course structure from the JSON

-- 1. Get the school ID
DO $$
DECLARE
    school_uuid UUID;
    course_uuid UUID;
    chapter1_uuid UUID;
    chapter2_uuid UUID;
    chapter3_uuid UUID;
BEGIN
    -- Get the school ID
    SELECT id INTO school_uuid FROM public.schools WHERE name = 'School of Foundational Knowledge';
    
    -- Insert the course
    INSERT INTO public.courses (
        title,
        description,
        school_id,
        difficulty,
        duration_hours,
        xp_reward,
        is_published,
        order_index,
        chapter_count,
        lesson_count,
        tags
    ) VALUES (
        'A Practical Guide to Psychic Healing Modalities',
        'Learn the principles and techniques of psychic healing including pranic healing, thought-force healing, and spiritual healing methods.',
        school_uuid,
        'beginner',
        6.0,
        500,
        true,
        1,
        3,
        12,
        ARRAY['healing', 'psychic', 'energy', 'prana', 'spiritual']
    ) RETURNING id INTO course_uuid;
    
    -- Insert Chapter 1
    INSERT INTO public.chapters (
        course_id,
        title,
        description,
        order_index,
        lesson_count
    ) VALUES (
        course_uuid,
        'Understanding the Principles of Psychic Healing',
        'Learn the foundational principles and natural laws that govern psychic healing.',
        1,
        4
    ) RETURNING id INTO chapter1_uuid;
    
    -- Insert Chapter 2
    INSERT INTO public.chapters (
        course_id,
        title,
        description,
        order_index,
        lesson_count
    ) VALUES (
        course_uuid,
        'Core Techniques in Energetic and Mental Healing',
        'Master the core techniques of energetic and mental healing modalities.',
        2,
        4
    ) RETURNING id INTO chapter2_uuid;
    
    -- Insert Chapter 3
    INSERT INTO public.chapters (
        course_id,
        title,
        description,
        order_index,
        lesson_count
    ) VALUES (
        course_uuid,
        'Advanced Applications and Spiritual Dimensions of Healing',
        'Explore advanced applications and spiritual dimensions of healing.',
        3,
        4
    ) RETURNING id INTO chapter3_uuid;
    
    -- Insert Chapter 1 Lessons
    INSERT INTO public.lessons (chapter_id, course_id, title, order_index, xp_reward, estimated_duration_minutes) VALUES
    (chapter1_uuid, course_uuid, 'Natural Laws of the Body and the Mind-Body Connection', 1, 25, 45),
    (chapter1_uuid, course_uuid, 'The Role of the Instinctive Mind and Cell Consciousness', 2, 25, 45),
    (chapter1_uuid, course_uuid, 'An Overview of Prana and Its Significance in Healing', 3, 25, 45),
    (chapter1_uuid, course_uuid, 'Exploring the Three Forms of Psychic Healing', 4, 25, 45);
    
    -- Insert Chapter 2 Lessons
    INSERT INTO public.lessons (chapter_id, course_id, title, order_index, xp_reward, estimated_duration_minutes) VALUES
    (chapter2_uuid, course_uuid, 'Pranic Healing: Methods of Transmitting Vital Force', 1, 25, 45),
    (chapter2_uuid, course_uuid, 'Thought-Force Healing: Directing Mental Energy to Cells and Organs', 2, 25, 45),
    (chapter2_uuid, course_uuid, 'Suggestive Healing: Harnessing the Power of Positive Suggestions', 3, 25, 45),
    (chapter2_uuid, course_uuid, 'Auto-Pranic Treatments: Self-Healing Techniques', 4, 25, 45);
    
    -- Insert Chapter 3 Lessons
    INSERT INTO public.lessons (chapter_id, course_id, title, order_index, xp_reward, estimated_duration_minutes) VALUES
    (chapter3_uuid, course_uuid, 'Pranic Breathing: Enhancing Vital Force and Energy Flow', 1, 25, 45),
    (chapter3_uuid, course_uuid, 'Mental Healing: Telepathic Influence and Distant Treatments', 2, 25, 45),
    (chapter3_uuid, course_uuid, 'Metaphysical Healing: Utilizing Higher Consciousness for Healing', 3, 25, 45),
    (chapter3_uuid, course_uuid, 'Spiritual Healing: Channeling Universal Healing Energy', 4, 25, 45);
    
END $$;

-- 2. Verify the data was inserted correctly
SELECT 
    'Course Structure Created' as status,
    COUNT(*) as total_lessons
FROM public.lessons l
JOIN public.chapters c ON l.chapter_id = c.id
JOIN public.courses co ON c.course_id = co.id
WHERE co.title = 'A Practical Guide to Psychic Healing Modalities';

-- 3. Show the complete course structure
SELECT 
    co.title as course_title,
    s.name as school_name,
    c.title as chapter_title,
    l.title as lesson_title,
    l.order_index as lesson_order
FROM public.courses co
JOIN public.schools s ON co.school_id = s.id
JOIN public.chapters c ON c.course_id = co.id
JOIN public.lessons l ON l.chapter_id = c.id
WHERE co.title = 'A Practical Guide to Psychic Healing Modalities'
ORDER BY c.order_index, l.order_index;
