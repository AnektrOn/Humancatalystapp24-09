-- Debug and fix - check current state and create tables safely
-- Run this in Supabase SQL Editor

-- Step 1: Check what tables currently exist
SELECT 'Current course-related tables:' as step;
SELECT table_name, table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%course%' 
ORDER BY table_name;

-- Step 2: Check if chapters table already exists
SELECT 'Checking for existing chapters table:' as step;
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'chapters'
) as chapters_exists;

-- Step 3: Check if course_content_new table already exists
SELECT 'Checking for existing course_content_new table:' as step;
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'course_content_new'
) as course_content_new_exists;

-- Step 4: Drop existing tables if they exist (BE CAREFUL - this will delete data)
-- Uncomment the lines below ONLY if you want to start fresh
/*
DROP TABLE IF EXISTS course_content_new CASCADE;
DROP TABLE IF EXISTS chapters CASCADE;
*/

-- Step 5: Create chapters table with a different name first
CREATE TABLE IF NOT EXISTS public.chapters_temp (
  id SERIAL PRIMARY KEY,
  chapter_id VARCHAR(50) UNIQUE NOT NULL,
  course_id INTEGER NOT NULL,
  chapter_number INTEGER NOT NULL,
  chapter_title VARCHAR(500) NOT NULL,
  chapter_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 6: Create course_content table with a different name
CREATE TABLE IF NOT EXISTS public.course_content_temp (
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

-- Step 7: Create indexes
CREATE INDEX IF NOT EXISTS idx_chapters_temp_course_id ON public.chapters_temp USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_chapters_temp_chapter_id ON public.chapters_temp USING btree (chapter_id);
CREATE INDEX IF NOT EXISTS idx_course_content_temp_course_id ON public.course_content_temp USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_course_content_temp_lesson_id ON public.course_content_temp USING btree (lesson_id);
CREATE INDEX IF NOT EXISTS idx_course_content_temp_chapter_id ON public.course_content_temp USING btree (chapter_id);

-- Step 8: Test inserting data into temp tables
INSERT INTO chapters_temp (chapter_id, course_id, chapter_number, chapter_title, chapter_description)
VALUES ('1-1', 1, 1, 'Test Chapter', 'Test description')
ON CONFLICT (chapter_id) DO NOTHING;

INSERT INTO course_content_temp (
  lesson_id, course_id, chapter_id, lesson_number, lesson_title,
  attached_to_chapter, attached_to_course
)
VALUES (
  '1-1-1', 1, '1-1', 1, 'Test Lesson',
  '1-1', '1'
)
ON CONFLICT (lesson_id) DO NOTHING;

-- Step 9: Verify temp tables work
SELECT 'Temp tables verification:' as step;
SELECT 'Chapters temp:' as table_name, COUNT(*) as count FROM chapters_temp;
SELECT 'Course content temp:' as table_name, COUNT(*) as count FROM course_content_temp;

-- Step 10: Show the test data
SELECT 
  c.chapter_id,
  c.course_id,
  c.chapter_number,
  c.chapter_title,
  COUNT(cc.lesson_id) as lesson_count
FROM chapters_temp c
LEFT JOIN course_content_temp cc ON c.chapter_id = cc.chapter_id
GROUP BY c.chapter_id, c.course_id, c.chapter_number, c.chapter_title
ORDER BY c.course_id, c.chapter_number;

-- Step 11: If temp tables work, rename them to final names
-- Uncomment these lines ONLY if the temp tables work correctly
/*
ALTER TABLE chapters_temp RENAME TO chapters;
ALTER TABLE course_content_temp RENAME TO course_content_new;

-- Add foreign key constraints after renaming
ALTER TABLE chapters 
ADD CONSTRAINT chapters_course_id_fkey 
FOREIGN KEY (course_id) REFERENCES courses_metadata (course_id) ON DELETE CASCADE;

ALTER TABLE chapters 
ADD CONSTRAINT chapters_unique_course_chapter 
UNIQUE (course_id, chapter_number);

ALTER TABLE course_content_new 
ADD CONSTRAINT course_content_new_course_id_fkey 
FOREIGN KEY (course_id) REFERENCES courses_metadata (course_id) ON DELETE CASCADE;

ALTER TABLE course_content_new 
ADD CONSTRAINT course_content_new_chapter_id_fkey 
FOREIGN KEY (chapter_id) REFERENCES chapters (chapter_id) ON DELETE CASCADE;

ALTER TABLE course_content_new 
ADD CONSTRAINT course_content_new_unique_chapter_lesson 
UNIQUE (chapter_id, lesson_number);
*/

-- Step 12: Final verification
SELECT 'Final tables:' as step;
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('chapters', 'course_content_new', 'chapters_temp', 'course_content_temp')
ORDER BY table_name;
