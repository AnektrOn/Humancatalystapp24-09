-- Complete Course System Database Schema
-- Designed for N8N automation with Google Sheets integration
-- Supports 200+ courses with flexible structure

-- =====================================================
-- 1. COURSE METADATA (Parent Table)
-- =====================================================
CREATE TABLE IF NOT EXISTS courses_metadata (
    id SERIAL PRIMARY KEY,
    course_id INTEGER UNIQUE NOT NULL,
    course_title VARCHAR(500) NOT NULL,
    school_name VARCHAR(200) NOT NULL,
    masterschool VARCHAR(50) NOT NULL, -- Ignition, Insight, Transformation, God mode
    teacher_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    difficulty_level VARCHAR(50) DEFAULT 'beginner', -- beginner, intermediate, advanced
    topic VARCHAR(200),
    duration_hours INTEGER DEFAULT 0,
    xp_threshold INTEGER DEFAULT 0, -- XP required to unlock
    master_skill_linked VARCHAR(200),
    stats_linked VARCHAR(200),
    status VARCHAR(50) DEFAULT 'draft', -- draft, published, archived, waiting_review
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. COURSE STRUCTURE TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS course_structure (
    id SERIAL PRIMARY KEY,
    course_id INTEGER REFERENCES courses_metadata(course_id) ON DELETE CASCADE,
    chapter_count INTEGER NOT NULL,
    
    -- Chapter 1
    chapter_title_1 VARCHAR(500),
    lesson_1_1 VARCHAR(500),
    lesson_1_2 VARCHAR(500),
    lesson_1_3 VARCHAR(500),
    lesson_1_4 VARCHAR(500),
    
    -- Chapter 2
    chapter_title_2 VARCHAR(500),
    lesson_2_1 VARCHAR(500),
    lesson_2_2 VARCHAR(500),
    lesson_2_3 VARCHAR(500),
    lesson_2_4 VARCHAR(500),
    
    -- Chapter 3
    chapter_title_3 VARCHAR(500),
    lesson_3_1 VARCHAR(500),
    lesson_3_2 VARCHAR(500),
    lesson_3_3 VARCHAR(500),
    lesson_3_4 VARCHAR(500),
    
    -- Additional chapters (for flexibility)
    chapter_title_4 VARCHAR(500),
    lesson_4_1 VARCHAR(500),
    lesson_4_2 VARCHAR(500),
    lesson_4_3 VARCHAR(500),
    lesson_4_4 VARCHAR(500),
    
    chapter_title_5 VARCHAR(500),
    lesson_5_1 VARCHAR(500),
    lesson_5_2 VARCHAR(500),
    lesson_5_3 VARCHAR(500),
    lesson_5_4 VARCHAR(500),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. COURSE DESCRIPTION TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS course_description (
    id SERIAL PRIMARY KEY,
    course_id INTEGER REFERENCES courses_metadata(course_id) ON DELETE CASCADE,
    
    -- Chapter 1 Descriptions
    chapter_1_description TEXT,
    lesson_1_1_description TEXT,
    lesson_1_2_description TEXT,
    lesson_1_3_description TEXT,
    lesson_1_4_description TEXT,
    
    -- Chapter 2 Descriptions
    chapter_2_description TEXT,
    lesson_2_1_description TEXT,
    lesson_2_2_description TEXT,
    lesson_2_3_description TEXT,
    lesson_2_4_description TEXT,
    
    -- Chapter 3 Descriptions
    chapter_3_description TEXT,
    lesson_3_1_description TEXT,
    lesson_3_2_description TEXT,
    lesson_3_3_description TEXT,
    lesson_3_4_description TEXT,
    
    -- Additional chapters descriptions
    chapter_4_description TEXT,
    lesson_4_1_description TEXT,
    lesson_4_2_description TEXT,
    lesson_4_3_description TEXT,
    lesson_4_4_description TEXT,
    
    chapter_5_description TEXT,
    lesson_5_1_description TEXT,
    lesson_5_2_description TEXT,
    lesson_5_3_description TEXT,
    lesson_5_4_description TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 4. COURSE CONTENT TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS course_content (
    id SERIAL PRIMARY KEY,
    lesson_id VARCHAR(50) NOT NULL, -- Pattern: courseId-chapterNum-lessonNum (e.g., "1-2-3")
    course_id INTEGER REFERENCES courses_metadata(course_id) ON DELETE CASCADE,
    chapter_number INTEGER NOT NULL,
    lesson_number INTEGER NOT NULL,
    lesson_title VARCHAR(500) NOT NULL,
    
    -- Lesson Content Structure
    the_hook TEXT, -- Opening hook to engage students
    
    -- Key Terms (limited to 2 as requested)
    key_terms_1 VARCHAR(200),
    key_terms_1_def TEXT,
    key_terms_2 VARCHAR(200),
    key_terms_2_def TEXT,
    
    -- Core Concepts (limited to 2 as requested)
    core_concepts_1 VARCHAR(200),
    core_concepts_1_def TEXT,
    core_concepts_2 VARCHAR(200),
    core_concepts_2_def TEXT,
    
    -- Lesson Conclusion
    synthesis TEXT, -- How concepts connect together
    connect_to_your_life TEXT, -- Real-world applications
    key_takeaways_1 TEXT,
    key_takeaways_2 TEXT,
    
    -- Metadata
    attached_to_chapter INTEGER NOT NULL,
    attached_to_course INTEGER NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(lesson_id)
);

-- =====================================================
-- 5. USER PROGRESS TRACKING
-- =====================================================

-- Lesson Progress
CREATE TABLE IF NOT EXISTS user_lesson_progress (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    lesson_id VARCHAR(50) REFERENCES course_content(lesson_id) ON DELETE CASCADE,
    course_id INTEGER REFERENCES courses_metadata(course_id) ON DELETE CASCADE,
    chapter_number INTEGER NOT NULL,
    lesson_number INTEGER NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP WITH TIME ZONE,
    time_spent_minutes INTEGER DEFAULT 0,
    progress_percentage INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, lesson_id)
);

-- Chapter Progress
CREATE TABLE IF NOT EXISTS user_chapter_progress (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id INTEGER REFERENCES courses_metadata(course_id) ON DELETE CASCADE,
    chapter_number INTEGER NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP WITH TIME ZONE,
    lessons_completed INTEGER DEFAULT 0,
    total_lessons INTEGER DEFAULT 0,
    progress_percentage INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, course_id, chapter_number)
);

-- Course Progress
CREATE TABLE IF NOT EXISTS user_course_progress (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id INTEGER REFERENCES courses_metadata(course_id) ON DELETE CASCADE,
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP WITH TIME ZONE,
    chapters_completed INTEGER DEFAULT 0,
    total_chapters INTEGER DEFAULT 0,
    lessons_completed INTEGER DEFAULT 0,
    total_lessons INTEGER DEFAULT 0,
    progress_percentage INTEGER DEFAULT 0,
    last_accessed_lesson VARCHAR(50),
    total_time_spent_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, course_id)
);

-- =====================================================
-- 6. BOOKMARKS SYSTEM
-- =====================================================
CREATE TABLE IF NOT EXISTS user_bookmarks (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    lesson_id VARCHAR(50) REFERENCES course_content(lesson_id) ON DELETE CASCADE,
    course_id INTEGER REFERENCES courses_metadata(course_id) ON DELETE CASCADE,
    bookmark_note TEXT, -- Optional note for the bookmark
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, lesson_id)
);

-- =====================================================
-- 7. INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_courses_metadata_course_id ON courses_metadata(course_id);
CREATE INDEX IF NOT EXISTS idx_courses_metadata_school ON courses_metadata(school_name);
CREATE INDEX IF NOT EXISTS idx_courses_metadata_masterschool ON courses_metadata(masterschool);
CREATE INDEX IF NOT EXISTS idx_courses_metadata_status ON courses_metadata(status);
CREATE INDEX IF NOT EXISTS idx_courses_metadata_difficulty ON courses_metadata(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_courses_metadata_topic ON courses_metadata(topic);
CREATE INDEX IF NOT EXISTS idx_courses_metadata_teacher ON courses_metadata(teacher_id);

CREATE INDEX IF NOT EXISTS idx_course_structure_course_id ON course_structure(course_id);
CREATE INDEX IF NOT EXISTS idx_course_description_course_id ON course_description(course_id);
CREATE INDEX IF NOT EXISTS idx_course_content_course_id ON course_content(course_id);
CREATE INDEX IF NOT EXISTS idx_course_content_lesson_id ON course_content(lesson_id);
CREATE INDEX IF NOT EXISTS idx_course_content_chapter ON course_content(chapter_number);

CREATE INDEX IF NOT EXISTS idx_user_lesson_progress_user ON user_lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_lesson_progress_course ON user_lesson_progress(course_id);
CREATE INDEX IF NOT EXISTS idx_user_chapter_progress_user ON user_chapter_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_course_progress_user ON user_course_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user ON user_bookmarks(user_id);

-- =====================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- =====================================================
ALTER TABLE courses_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_structure ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_description ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_chapter_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_course_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_bookmarks ENABLE ROW LEVEL SECURITY;

-- Course content is viewable by authenticated users (published courses only)
CREATE POLICY "Published courses viewable by authenticated users" ON courses_metadata
    FOR SELECT USING (auth.role() = 'authenticated' AND status = 'published');

-- Teachers and admins can view all courses including drafts
CREATE POLICY "Teachers and admins can view all courses" ON courses_metadata
    FOR ALL USING (
        auth.role() = 'authenticated' AND (
            EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('teacher', 'admin'))
            OR teacher_id = auth.uid()
        )
    );

-- Course structure, description, and content follow same pattern
CREATE POLICY "Course structure viewable with course access" ON course_structure
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM courses_metadata cm 
            WHERE cm.course_id = course_structure.course_id 
            AND (
                (cm.status = 'published' AND auth.role() = 'authenticated')
                OR (EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('teacher', 'admin')))
                OR cm.teacher_id = auth.uid()
            )
        )
    );

CREATE POLICY "Course description viewable with course access" ON course_description
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM courses_metadata cm 
            WHERE cm.course_id = course_description.course_id 
            AND (
                (cm.status = 'published' AND auth.role() = 'authenticated')
                OR (EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('teacher', 'admin')))
                OR cm.teacher_id = auth.uid()
            )
        )
    );

CREATE POLICY "Course content viewable with course access" ON course_content
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM courses_metadata cm 
            WHERE cm.course_id = course_content.course_id 
            AND (
                (cm.status = 'published' AND auth.role() = 'authenticated')
                OR (EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('teacher', 'admin')))
                OR cm.teacher_id = auth.uid()
            )
        )
    );

-- User progress and bookmarks - users can only access their own
CREATE POLICY "Users can manage their lesson progress" ON user_lesson_progress
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their chapter progress" ON user_chapter_progress
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their course progress" ON user_course_progress
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their bookmarks" ON user_bookmarks
    FOR ALL USING (auth.uid() = user_id);

-- =====================================================
-- 9. TRIGGERS FOR AUTOMATIC UPDATES
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables
CREATE TRIGGER update_courses_metadata_updated_at BEFORE UPDATE ON courses_metadata
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_structure_updated_at BEFORE UPDATE ON course_structure
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_description_updated_at BEFORE UPDATE ON course_description
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_content_updated_at BEFORE UPDATE ON course_content
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_lesson_progress_updated_at BEFORE UPDATE ON user_lesson_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_chapter_progress_updated_at BEFORE UPDATE ON user_chapter_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_course_progress_updated_at BEFORE UPDATE ON user_course_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 10. HELPER FUNCTIONS FOR PROGRESS CALCULATION
-- =====================================================

-- Function to update chapter progress when lesson is completed
CREATE OR REPLACE FUNCTION update_chapter_progress()
RETURNS TRIGGER AS $$
BEGIN
    -- Update chapter progress
    INSERT INTO user_chapter_progress (
        user_id, course_id, chapter_number, 
        lessons_completed, total_lessons, progress_percentage
    )
    SELECT 
        NEW.user_id,
        NEW.course_id,
        NEW.chapter_number,
        COUNT(CASE WHEN ulp.completed THEN 1 END) as lessons_completed,
        COUNT(*) as total_lessons,
        ROUND((COUNT(CASE WHEN ulp.completed THEN 1 END) * 100.0) / COUNT(*)) as progress_percentage
    FROM user_lesson_progress ulp
    WHERE ulp.user_id = NEW.user_id 
    AND ulp.course_id = NEW.course_id 
    AND ulp.chapter_number = NEW.chapter_number
    GROUP BY ulp.user_id, ulp.course_id, ulp.chapter_number
    ON CONFLICT (user_id, course_id, chapter_number) 
    DO UPDATE SET
        lessons_completed = EXCLUDED.lessons_completed,
        total_lessons = EXCLUDED.total_lessons,
        progress_percentage = EXCLUDED.progress_percentage,
        completed = (EXCLUDED.progress_percentage = 100),
        completed_at = CASE WHEN EXCLUDED.progress_percentage = 100 THEN NOW() ELSE NULL END;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update course progress when chapter is completed
CREATE OR REPLACE FUNCTION update_course_progress()
RETURNS TRIGGER AS $$
BEGIN
    -- Update course progress
    INSERT INTO user_course_progress (
        user_id, course_id, 
        chapters_completed, total_chapters,
        lessons_completed, total_lessons,
        progress_percentage, last_accessed_lesson
    )
    SELECT 
        NEW.user_id,
        NEW.course_id,
        COUNT(CASE WHEN ucp.completed THEN 1 END) as chapters_completed,
        (SELECT chapter_count FROM course_structure WHERE course_id = NEW.course_id) as total_chapters,
        COUNT(ulp.id) FILTER (WHERE ulp.completed) as lessons_completed,
        COUNT(ulp.id) as total_lessons,
        ROUND((COUNT(ulp.id) FILTER (WHERE ulp.completed) * 100.0) / COUNT(ulp.id)) as progress_percentage,
        (SELECT lesson_id FROM user_lesson_progress WHERE user_id = NEW.user_id AND course_id = NEW.course_id ORDER BY updated_at DESC LIMIT 1) as last_accessed_lesson
    FROM user_chapter_progress ucp
    LEFT JOIN user_lesson_progress ulp ON ulp.user_id = ucp.user_id AND ulp.course_id = ucp.course_id
    WHERE ucp.user_id = NEW.user_id 
    AND ucp.course_id = NEW.course_id
    GROUP BY ucp.user_id, ucp.course_id
    ON CONFLICT (user_id, course_id) 
    DO UPDATE SET
        chapters_completed = EXCLUDED.chapters_completed,
        total_chapters = EXCLUDED.total_chapters,
        lessons_completed = EXCLUDED.lessons_completed,
        total_lessons = EXCLUDED.total_lessons,
        progress_percentage = EXCLUDED.progress_percentage,
        last_accessed_lesson = EXCLUDED.last_accessed_lesson,
        completed = (EXCLUDED.progress_percentage = 100),
        completed_at = CASE WHEN EXCLUDED.progress_percentage = 100 THEN NOW() ELSE NULL END;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers for automatic progress updates
CREATE TRIGGER trigger_update_chapter_progress 
    AFTER INSERT OR UPDATE ON user_lesson_progress
    FOR EACH ROW EXECUTE FUNCTION update_chapter_progress();

CREATE TRIGGER trigger_update_course_progress 
    AFTER INSERT OR UPDATE ON user_chapter_progress
    FOR EACH ROW EXECUTE FUNCTION update_course_progress();
