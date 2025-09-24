-- Check Table Structure
-- Let's see what columns actually exist in our tables

-- Check course_structure table structure
SELECT 'course_structure table structure:' as step;
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_structure' 
ORDER BY ordinal_position;

-- Check course_description table structure
SELECT 'course_description table structure:' as step;
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_description' 
ORDER BY ordinal_position;

-- Check course_content table structure
SELECT 'course_content table structure:' as step;
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_content' 
ORDER BY ordinal_position;

-- Check courses_metadata table structure
SELECT 'courses_metadata table structure:' as step;
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'courses_metadata' 
ORDER BY ordinal_position;
