-- Helper functions and examples for adding courses with the new chapter structure

-- Function to add a course with chapters and lessons
CREATE OR REPLACE FUNCTION add_course_with_chapters(
  p_course_title VARCHAR(500),
  p_school_name VARCHAR(200),
  p_masterschool VARCHAR(50),
  p_difficulty_level VARCHAR(50),
  p_topic VARCHAR(200),
  p_duration_hours INTEGER,
  p_xp_threshold INTEGER,
  p_master_skill_linked VARCHAR(200),
  p_stats_linked VARCHAR(200),
  p_status VARCHAR(50) DEFAULT 'draft'
) RETURNS INTEGER AS $$
DECLARE
  new_course_id INTEGER;
BEGIN
  -- Insert into courses_metadata and get the new course_id
  INSERT INTO courses_metadata (
    course_title, school_name, masterschool, difficulty_level, topic,
    duration_hours, xp_threshold, master_skill_linked, stats_linked, status
  ) VALUES (
    p_course_title, p_school_name, p_masterschool, p_difficulty_level, p_topic,
    p_duration_hours, p_xp_threshold, p_master_skill_linked, p_stats_linked, p_status
  ) RETURNING course_id INTO new_course_id;
  
  RETURN new_course_id;
END;
$$ LANGUAGE plpgsql;

-- Function to add a chapter to a course
CREATE OR REPLACE FUNCTION add_chapter_to_course(
  p_course_id INTEGER,
  p_chapter_number INTEGER,
  p_chapter_title VARCHAR(500),
  p_chapter_description TEXT DEFAULT ''
) RETURNS VARCHAR(50) AS $$
DECLARE
  new_chapter_id VARCHAR(50);
BEGIN
  new_chapter_id := CONCAT(p_course_id, '-', p_chapter_number);
  
  INSERT INTO chapters (
    chapter_id, course_id, chapter_number, chapter_title, chapter_description
  ) VALUES (
    new_chapter_id, p_course_id, p_chapter_number, p_chapter_title, p_chapter_description
  );
  
  RETURN new_chapter_id;
END;
$$ LANGUAGE plpgsql;

-- Function to add a lesson to a chapter
CREATE OR REPLACE FUNCTION add_lesson_to_chapter(
  p_chapter_id VARCHAR(50),
  p_lesson_number INTEGER,
  p_lesson_title VARCHAR(500),
  p_the_hook TEXT DEFAULT NULL,
  p_key_terms_1 VARCHAR(200) DEFAULT NULL,
  p_key_terms_1_def TEXT DEFAULT NULL,
  p_key_terms_2 VARCHAR(200) DEFAULT NULL,
  p_key_terms_2_def TEXT DEFAULT NULL,
  p_core_concepts_1 VARCHAR(200) DEFAULT NULL,
  p_core_concepts_1_def TEXT DEFAULT NULL,
  p_core_concepts_2 VARCHAR(200) DEFAULT NULL,
  p_core_concepts_2_def TEXT DEFAULT NULL,
  p_synthesis TEXT DEFAULT NULL,
  p_connect_to_your_life TEXT DEFAULT NULL,
  p_key_takeaways_1 TEXT DEFAULT NULL,
  p_key_takeaways_2 TEXT DEFAULT NULL
) RETURNS VARCHAR(50) AS $$
DECLARE
  lesson_id VARCHAR(50);
  course_id INTEGER;
  chapter_number INTEGER;
BEGIN
  -- Parse chapter_id to get course_id and chapter_number
  SELECT 
    c.course_id, 
    c.chapter_number 
  INTO course_id, chapter_number
  FROM chapters c 
  WHERE c.chapter_id = p_chapter_id;
  
  IF course_id IS NULL THEN
    RAISE EXCEPTION 'Chapter % not found', p_chapter_id;
  END IF;
  
  lesson_id := CONCAT(course_id, '-', chapter_number, '-', p_lesson_number);
  
  INSERT INTO course_content_new (
    lesson_id, course_id, chapter_id, lesson_number, lesson_title,
    the_hook, key_terms_1, key_terms_1_def, key_terms_2, key_terms_2_def,
    core_concepts_1, core_concepts_1_def, core_concepts_2, core_concepts_2_def,
    synthesis, connect_to_your_life, key_takeaways_1, key_takeaways_2,
    attached_to_chapter, attached_to_course
  ) VALUES (
    lesson_id, course_id, p_chapter_id, p_lesson_number, p_lesson_title,
    p_the_hook, p_key_terms_1, p_key_terms_1_def, p_key_terms_2, p_key_terms_2_def,
    p_core_concepts_1, p_core_concepts_1_def, p_core_concepts_2, p_core_concepts_2_def,
    p_synthesis, p_connect_to_your_life, p_key_takeaways_1, p_key_takeaways_2,
    p_chapter_id, course_id::TEXT
  );
  
  RETURN lesson_id;
END;
$$ LANGUAGE plpgsql;

-- Example usage: Add a complete course with chapters and lessons
DO $$
DECLARE
  new_course_id INTEGER;
  chapter1_id VARCHAR(50);
  chapter2_id VARCHAR(50);
BEGIN
  -- Add the course
  new_course_id := add_course_with_chapters(
    'Advanced Data Science Techniques',
    'School of Technology',
    'Insight',
    'advanced',
    'Data Science',
    15,
    15000,
    'Data Analysis',
    'Technical Skills',
    'published'
  );
  
  -- Add Chapter 1
  chapter1_id := add_chapter_to_course(
    new_course_id,
    1,
    'Machine Learning Fundamentals',
    'Introduction to machine learning concepts and algorithms'
  );
  
  -- Add lessons to Chapter 1
  PERFORM add_lesson_to_chapter(
    chapter1_id,
    1,
    'Introduction to ML',
    'What if machines could learn like humans do?',
    'Machine Learning',
    'A subset of AI that enables computers to learn without explicit programming',
    'Algorithm',
    'A set of rules or instructions for solving problems',
    'Supervised Learning',
    'Learning with labeled training data to make predictions',
    'Pattern Recognition',
    'The ability to identify regularities in data',
    'Machine learning bridges the gap between data and intelligence',
    'Think about how you learn patterns - ML does something similar with data',
    'Machine learning enables computers to find patterns in data automatically',
    'Algorithms are the foundation of all machine learning systems'
  );
  
  PERFORM add_lesson_to_chapter(
    chapter1_id,
    2,
    'Types of Machine Learning',
    'Not all learning is the same - machines have different ways to learn too.',
    'Supervised Learning',
    'Learning with labeled examples',
    'Unsupervised Learning',
    'Finding patterns in data without labels'
  );
  
  -- Add Chapter 2
  chapter2_id := add_chapter_to_course(
    new_course_id,
    2,
    'Deep Learning Applications',
    'Exploring advanced neural networks and their applications'
  );
  
  -- Add lessons to Chapter 2
  PERFORM add_lesson_to_chapter(
    chapter2_id,
    1,
    'Neural Networks Basics',
    'How can we mimic the human brain to solve complex problems?'
  );
  
  RAISE NOTICE 'Successfully created course % with chapters and lessons', new_course_id;
END $$;

-- Query to verify the new structure
SELECT 
  cm.course_id,
  cm.course_title,
  cm.masterschool,
  c.chapter_id,
  c.chapter_title,
  COUNT(cc.lesson_id) as lesson_count
FROM courses_metadata cm
LEFT JOIN chapters c ON cm.course_id = c.course_id
LEFT JOIN course_content_new cc ON c.chapter_id = cc.chapter_id
WHERE cm.course_id = (SELECT MAX(course_id) FROM courses_metadata)
GROUP BY cm.course_id, cm.course_title, cm.masterschool, c.chapter_id, c.chapter_title
ORDER BY c.chapter_number;
