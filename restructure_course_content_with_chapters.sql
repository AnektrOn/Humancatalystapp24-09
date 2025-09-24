-- Restructure course system with proper chapter management
-- This creates a separate chapters table and updates course_content to use chapter_id

-- 1. Create a chapters table to manage chapters properly
CREATE TABLE IF NOT EXISTS public.chapters (
  id SERIAL PRIMARY KEY,
  chapter_id VARCHAR(50) UNIQUE NOT NULL, -- Format: courseId-chapterNum (e.g., "1-1", "1-2")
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

-- Create indexes for chapters table
CREATE INDEX IF NOT EXISTS idx_chapters_course_id ON public.chapters USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_chapters_chapter_id ON public.chapters USING btree (chapter_id);
CREATE INDEX IF NOT EXISTS idx_chapters_course_chapter ON public.chapters USING btree (course_id, chapter_number);

-- Add trigger for updated_at
CREATE TRIGGER update_chapters_updated_at 
  BEFORE UPDATE ON chapters 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- 2. Create new course_content table with chapter_id
CREATE TABLE IF NOT EXISTS public.course_content_new (
  id SERIAL PRIMARY KEY,
  lesson_id VARCHAR(50) UNIQUE NOT NULL,
  course_id INTEGER NOT NULL,
  chapter_id VARCHAR(50) NOT NULL, -- References chapters.chapter_id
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
  CONSTRAINT course_content_new_chapter_id_fkey FOREIGN KEY (chapter_id) 
    REFERENCES chapters (chapter_id) ON DELETE CASCADE,
  CONSTRAINT course_content_new_unique_chapter_lesson UNIQUE (chapter_id, lesson_number)
);

-- Create indexes for new course_content table
CREATE INDEX IF NOT EXISTS idx_course_content_new_course_id ON public.course_content_new USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_course_content_new_lesson_id ON public.course_content_new USING btree (lesson_id);
CREATE INDEX IF NOT EXISTS idx_course_content_new_chapter_id ON public.course_content_new USING btree (chapter_id);

-- Add trigger for updated_at
CREATE TRIGGER update_course_content_new_updated_at 
  BEFORE UPDATE ON course_content_new 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- 3. Migrate existing data from old structure to new structure

-- First, extract chapters from course_structure table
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

-- Now migrate existing course_content to new structure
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

-- 4. Verification queries
SELECT 'Chapters created:' as step, COUNT(*) as count FROM chapters;
SELECT 'Lessons migrated:' as step, COUNT(*) as count FROM course_content_new;

-- Show the new structure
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

-- IMPORTANT: After verifying the migration is successful, you can:
-- 1. Rename the tables:
-- ALTER TABLE course_content RENAME TO course_content_old;
-- ALTER TABLE course_content_new RENAME TO course_content;

-- 2. Update foreign key references in other tables like user_lesson_progress

-- 3. Drop the old structure tables (course_structure, course_description) if no longer needed
