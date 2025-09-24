-- Fix the migration step by step
-- Run this in Supabase SQL Editor

-- Step 1: Check current state
SELECT 'Current tables:' as step;
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%course%' 
ORDER BY table_name;

-- Step 2: Check if chapters table exists
SELECT 'Checking chapters table:' as step;
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'chapters'
) as chapters_table_exists;

-- Step 3: Create chapters table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.chapters (
  id SERIAL PRIMARY KEY,
  chapter_id VARCHAR(50) UNIQUE NOT NULL,
  course_id INTEGER NOT NULL,
  chapter_number INTEGER NOT NULL,
  chapter_title VARCHAR(500) NOT NULL,
  chapter_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT chapters_course_id_fkey FOREIGN KEY (course_id) 
    REFERENCES courses_metadata (course_id) ON DELETE CASCADE,
  CONSTRAINT chapters_unique_course_chapter UNIQUE (course_id, chapter_number)
);

-- Step 4: Create indexes for chapters
CREATE INDEX IF NOT EXISTS idx_chapters_course_id ON public.chapters USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_chapters_chapter_id ON public.chapters USING btree (chapter_id);
CREATE INDEX IF NOT EXISTS idx_chapters_course_chapter ON public.chapters USING btree (course_id, chapter_number);

-- Step 5: Add trigger for chapters if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_chapters_updated_at') THEN
    CREATE TRIGGER update_chapters_updated_at 
      BEFORE UPDATE ON chapters 
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Step 6: Check if course_content_new table exists
SELECT 'Checking course_content_new table:' as step;
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'course_content_new'
) as course_content_new_exists;

-- Step 7: Create course_content_new table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.course_content_new (
  id SERIAL PRIMARY KEY,
  lesson_id VARCHAR(50) UNIQUE NOT NULL,
  course_id INTEGER NOT NULL,
  chapter_id VARCHAR(50) NOT NULL,
  lesson_number INTEGER NOT NULL,
  lesson_title VARCHAR(500) NOT NULL,
  the_hook TEXT,
  key_terms_1 VARCHAR(200),
  key_terms_1_def TEXT,
  key_terms_2 VARCHAR(200),
  key_terms_2_def TEXT,
  core_concepts_1 VARCHAR(200),
  core_concepts_1_def TEXT,
  core_concepts_2 VARCHAR(200),
  core_concepts_2_def TEXT,
  synthesis TEXT,
  connect_to_your_life TEXT,
  key_takeaways_1 TEXT,
  key_takeaways_2 TEXT,
  attached_to_chapter TEXT NOT NULL,
  attached_to_course TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT course_content_new_course_id_fkey FOREIGN KEY (course_id) 
    REFERENCES courses_metadata (course_id) ON DELETE CASCADE,
  CONSTRAINT course_content_new_unique_chapter_lesson UNIQUE (chapter_id, lesson_number)
);

-- Step 8: Create indexes for course_content_new
CREATE INDEX IF NOT EXISTS idx_course_content_new_course_id ON public.course_content_new USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_course_content_new_lesson_id ON public.course_content_new USING btree (lesson_id);
CREATE INDEX IF NOT EXISTS idx_course_content_new_chapter_id ON public.course_content_new USING btree (chapter_id);

-- Step 9: Add trigger for course_content_new if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_course_content_new_updated_at') THEN
    CREATE TRIGGER update_course_content_new_updated_at 
      BEFORE UPDATE ON course_content_new 
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Step 10: Check if we have the old structure tables
SELECT 'Checking old structure tables:' as step;
SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'course_structure') as course_structure_exists;
SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'course_description') as course_description_exists;
SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'course_content') as course_content_exists;

-- Step 11: Migrate data only if old tables exist and new tables are empty
DO $$
BEGIN
  -- Only migrate if we have old data and new tables are empty
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'course_structure') 
     AND EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'course_content')
     AND NOT EXISTS (SELECT 1 FROM chapters LIMIT 1) THEN
    
    -- Migrate chapters from course_structure
    INSERT INTO chapters (chapter_id, course_id, chapter_number, chapter_title, chapter_description)
    SELECT 
      CONCAT(course_id, '-', 1) as chapter_id,
      course_id,
      1 as chapter_number,
      chapter_title_1 as chapter_title,
      COALESCE(cd.chapter_1_description, '') as chapter_description
    FROM course_structure cs
    LEFT JOIN course_description cd ON cs.course_id = cd.course_id
    WHERE chapter_title_1 IS NOT NULL AND chapter_title_1 != ''

    UNION ALL

    SELECT 
      CONCAT(course_id, '-', 2) as chapter_id,
      course_id,
      2 as chapter_number,
      chapter_title_2 as chapter_title,
      COALESCE(cd.chapter_2_description, '') as chapter_description
    FROM course_structure cs
    LEFT JOIN course_description cd ON cs.course_id = cd.course_id
    WHERE chapter_title_2 IS NOT NULL AND chapter_title_2 != ''

    UNION ALL

    SELECT 
      CONCAT(course_id, '-', 3) as chapter_id,
      course_id,
      3 as chapter_number,
      chapter_title_3 as chapter_title,
      COALESCE(cd.chapter_3_description, '') as chapter_description
    FROM course_structure cs
    LEFT JOIN course_description cd ON cs.course_id = cd.course_id
    WHERE chapter_title_3 IS NOT NULL AND chapter_title_3 != ''

    UNION ALL

    SELECT 
      CONCAT(course_id, '-', 4) as chapter_id,
      course_id,
      4 as chapter_number,
      chapter_title_4 as chapter_title,
      COALESCE(cd.chapter_4_description, '') as chapter_description
    FROM course_structure cs
    LEFT JOIN course_description cd ON cs.course_id = cd.course_id
    WHERE chapter_title_4 IS NOT NULL AND chapter_title_4 != ''

    UNION ALL

    SELECT 
      CONCAT(course_id, '-', 5) as chapter_id,
      course_id,
      5 as chapter_number,
      chapter_title_5 as chapter_title,
      COALESCE(cd.chapter_5_description, '') as chapter_description
    FROM course_structure cs
    LEFT JOIN course_description cd ON cs.course_id = cd.course_id
    WHERE chapter_title_5 IS NOT NULL AND chapter_title_5 != ''

    ON CONFLICT (chapter_id) DO NOTHING;

    -- Migrate lessons from course_content
    INSERT INTO course_content_new (
      lesson_id, course_id, chapter_id, lesson_number, lesson_title,
      the_hook, key_terms_1, key_terms_1_def, key_terms_2, key_terms_2_def,
      core_concepts_1, core_concepts_1_def, core_concepts_2, core_concepts_2_def,
      synthesis, connect_to_your_life, key_takeaways_1, key_takeaways_2,
      attached_to_chapter, attached_to_course, created_at, updated_at
    )
    SELECT 
      cc.lesson_id,
      cc.course_id,
      CONCAT(cc.course_id, '-', cc.chapter_number) as chapter_id,
      cc.lesson_number,
      cc.lesson_title,
      cc.the_hook,
      cc.key_terms_1,
      cc.key_terms_1_def,
      cc.key_terms_2,
      cc.key_terms_2_def,
      cc.core_concepts_1,
      cc.core_concepts_1_def,
      cc.core_concepts_2,
      cc.core_concepts_2_def,
      cc.synthesis,
      cc.connect_to_your_life,
      cc.key_takeaways_1,
      cc.key_takeaways_2,
      cc.attached_to_chapter,
      cc.attached_to_course,
      cc.created_at,
      cc.updated_at
    FROM course_content cc
    WHERE EXISTS (
      SELECT 1 FROM chapters c 
      WHERE c.chapter_id = CONCAT(cc.course_id, '-', cc.chapter_number)
    )
    ON CONFLICT (lesson_id) DO NOTHING;

    RAISE NOTICE 'Migration completed successfully';
  ELSE
    RAISE NOTICE 'Migration skipped - either no old data or new data already exists';
  END IF;
END $$;

-- Step 12: Verify the new structure
SELECT 'Verification:' as step;
SELECT 'Chapters created:' as info, COUNT(*) as count FROM chapters;
SELECT 'Lessons migrated:' as info, COUNT(*) as count FROM course_content_new;

-- Show sample data
SELECT 
  c.chapter_id,
  c.course_id,
  c.chapter_number,
  c.chapter_title,
  COUNT(cc.lesson_id) as lesson_count
FROM chapters c
LEFT JOIN course_content_new cc ON c.chapter_id = cc.chapter_id
GROUP BY c.chapter_id, c.course_id, c.chapter_number, c.chapter_title
ORDER BY c.course_id, c.chapter_number
LIMIT 10;
