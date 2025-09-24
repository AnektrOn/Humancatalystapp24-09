-- Simple migration fix - creates tables step by step
-- Run this in Supabase SQL Editor

-- Step 1: Create chapters table WITHOUT foreign key first
CREATE TABLE IF NOT EXISTS public.chapters (
  id SERIAL PRIMARY KEY,
  chapter_id VARCHAR(50) UNIQUE NOT NULL,
  course_id INTEGER NOT NULL,
  chapter_number INTEGER NOT NULL,
  chapter_title VARCHAR(500) NOT NULL,
  chapter_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 2: Create indexes for chapters
CREATE INDEX IF NOT EXISTS idx_chapters_course_id ON public.chapters USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_chapters_chapter_id ON public.chapters USING btree (chapter_id);
CREATE INDEX IF NOT EXISTS idx_chapters_course_chapter ON public.chapters USING btree (course_id, chapter_number);

-- Step 3: Create course_content_new table WITHOUT foreign key first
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
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 4: Create indexes for course_content_new
CREATE INDEX IF NOT EXISTS idx_course_content_new_course_id ON public.course_content_new USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_course_content_new_lesson_id ON public.course_content_new USING btree (lesson_id);
CREATE INDEX IF NOT EXISTS idx_course_content_new_chapter_id ON public.course_content_new USING btree (chapter_id);

-- Step 5: Add triggers if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_chapters_updated_at') THEN
    CREATE TRIGGER update_chapters_updated_at 
      BEFORE UPDATE ON chapters 
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_course_content_new_updated_at') THEN
    CREATE TRIGGER update_course_content_new_updated_at 
      BEFORE UPDATE ON course_content_new 
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Step 6: Add foreign key constraints AFTER tables exist
DO $$
BEGIN
  -- Add foreign key to chapters if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'chapters_course_id_fkey'
  ) THEN
    ALTER TABLE chapters 
    ADD CONSTRAINT chapters_course_id_fkey 
    FOREIGN KEY (course_id) REFERENCES courses_metadata (course_id) ON DELETE CASCADE;
  END IF;
  
  -- Add unique constraint to chapters if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'chapters_unique_course_chapter'
  ) THEN
    ALTER TABLE chapters 
    ADD CONSTRAINT chapters_unique_course_chapter 
    UNIQUE (course_id, chapter_number);
  END IF;
  
  -- Add foreign key to course_content_new if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'course_content_new_course_id_fkey'
  ) THEN
    ALTER TABLE course_content_new 
    ADD CONSTRAINT course_content_new_course_id_fkey 
    FOREIGN KEY (course_id) REFERENCES courses_metadata (course_id) ON DELETE CASCADE;
  END IF;
  
  -- Add foreign key to course_content_new for chapter_id if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'course_content_new_chapter_id_fkey'
  ) THEN
    ALTER TABLE course_content_new 
    ADD CONSTRAINT course_content_new_chapter_id_fkey 
    FOREIGN KEY (chapter_id) REFERENCES chapters (chapter_id) ON DELETE CASCADE;
  END IF;
  
  -- Add unique constraint to course_content_new if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'course_content_new_unique_chapter_lesson'
  ) THEN
    ALTER TABLE course_content_new 
    ADD CONSTRAINT course_content_new_unique_chapter_lesson 
    UNIQUE (chapter_id, lesson_number);
  END IF;
END $$;

-- Step 7: Check what tables we have
SELECT 'Tables created:' as step;
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('chapters', 'course_content_new')
ORDER BY table_name;

-- Step 8: Test inserting a simple chapter
INSERT INTO chapters (chapter_id, course_id, chapter_number, chapter_title, chapter_description)
VALUES ('1-1', 1, 1, 'Test Chapter', 'Test description')
ON CONFLICT (chapter_id) DO NOTHING;

-- Step 9: Test inserting a simple lesson
INSERT INTO course_content_new (
  lesson_id, course_id, chapter_id, lesson_number, lesson_title,
  attached_to_chapter, attached_to_course
)
VALUES (
  '1-1-1', 1, '1-1', 1, 'Test Lesson',
  '1-1', '1'
)
ON CONFLICT (lesson_id) DO NOTHING;

-- Step 10: Verify the test data
SELECT 'Test data verification:' as step;
SELECT 'Chapters:' as table_name, COUNT(*) as count FROM chapters;
SELECT 'Lessons:' as table_name, COUNT(*) as count FROM course_content_new;

-- Show the test data
SELECT 
  c.chapter_id,
  c.course_id,
  c.chapter_number,
  c.chapter_title,
  COUNT(cc.lesson_id) as lesson_count
FROM chapters c
LEFT JOIN course_content_new cc ON c.chapter_id = cc.chapter_id
GROUP BY c.chapter_id, c.course_id, c.chapter_number, c.chapter_title
ORDER BY c.course_id, c.chapter_number;
