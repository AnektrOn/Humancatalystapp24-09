-- Debug Chapter Title Matching
-- This script helps identify why chapter titles aren't matching between tables

-- ========================================
-- STEP 1: SHOW ALL CHAPTER TITLES FROM COURSE_CONTENT
-- ========================================

SELECT 'All chapter titles from course_content:' as step;
SELECT DISTINCT 
    attached_to_chapter as chapter_title,
    chapter_id,
    COUNT(*) as lesson_count
FROM course_content 
WHERE attached_to_chapter IS NOT NULL AND chapter_id IS NOT NULL
ORDER BY attached_to_chapter;

-- ========================================
-- STEP 2: SHOW ALL CHAPTER TITLES FROM COURSE_STRUCTURE
-- ========================================

SELECT 'All chapter titles from course_structure:' as step;
SELECT 
    course_id,
    chapter_title_1,
    chapter_title_2,
    chapter_title_3,
    chapter_title_4,
    chapter_title_5
FROM course_structure
WHERE chapter_title_1 IS NOT NULL OR chapter_title_2 IS NOT NULL OR chapter_title_3 IS NOT NULL
ORDER BY course_id;

-- ========================================
-- STEP 3: ATTEMPT EXACT MATCHES
-- ========================================

SELECT 'Attempting exact matches:' as step;
SELECT 
    cs.course_id,
    cs.chapter_title_1,
    cc1.chapter_id as found_chapter_id_1,
    cs.chapter_title_2,
    cc2.chapter_id as found_chapter_id_2,
    cs.chapter_title_3,
    cc3.chapter_id as found_chapter_id_3
FROM course_structure cs
LEFT JOIN course_content cc1 ON cs.chapter_title_1 = cc1.attached_to_chapter
LEFT JOIN course_content cc2 ON cs.chapter_title_2 = cc2.attached_to_chapter
LEFT JOIN course_content cc3 ON cs.chapter_title_3 = cc3.attached_to_chapter
ORDER BY cs.course_id;

-- ========================================
-- STEP 4: CHECK FOR SIMILAR TITLES (FUZZY MATCHING)
-- ========================================

SELECT 'Checking for similar titles (fuzzy matching):' as step;
SELECT 
    cs.course_id,
    cs.chapter_title_1,
    cc.attached_to_chapter as similar_title,
    cc.chapter_id,
    -- Calculate similarity (simple character overlap)
    LENGTH(cs.chapter_title_1) as title1_length,
    LENGTH(cc.attached_to_chapter) as title2_length,
    CASE 
        WHEN cs.chapter_title_1 = cc.attached_to_chapter THEN 'EXACT MATCH'
        WHEN cs.chapter_title_1 ILIKE '%' || cc.attached_to_chapter || '%' THEN 'CONTAINS'
        WHEN cc.attached_to_chapter ILIKE '%' || cs.chapter_title_1 || '%' THEN 'IS CONTAINED'
        ELSE 'NO MATCH'
    END as match_type
FROM course_structure cs
CROSS JOIN course_content cc
WHERE cs.chapter_title_1 IS NOT NULL 
  AND cc.attached_to_chapter IS NOT NULL
  AND (
    cs.chapter_title_1 ILIKE '%' || cc.attached_to_chapter || '%' 
    OR cc.attached_to_chapter ILIKE '%' || cs.chapter_title_1 || '%'
  )
ORDER BY cs.course_id, match_type;

-- ========================================
-- STEP 5: SHOW CHARACTER-BY-CHARACTER COMPARISON
-- ========================================

SELECT 'Character-by-character comparison for first few titles:' as step;

-- Show course_structure titles
SELECT 
    'course_structure' as source,
    cs.chapter_title_1 as title,
    LENGTH(cs.chapter_title_1) as length,
    ASCII(SUBSTRING(cs.chapter_title_1, 1, 1)) as first_char_ascii
FROM course_structure cs
WHERE cs.chapter_title_1 IS NOT NULL
LIMIT 3;

-- Show course_content titles
SELECT 
    'course_content' as source,
    cc.attached_to_chapter as title,
    LENGTH(cc.attached_to_chapter) as length,
    ASCII(SUBSTRING(cc.attached_to_chapter, 1, 1)) as first_char_ascii
FROM course_content cc
WHERE cc.attached_to_chapter IS NOT NULL
LIMIT 3;
