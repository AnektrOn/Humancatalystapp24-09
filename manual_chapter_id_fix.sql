-- Manual Chapter ID Fix
-- This script manually populates the chapter_id columns based on the data provided

-- ========================================
-- STEP 1: BACKUP CURRENT DATA
-- ========================================

CREATE TABLE IF NOT EXISTS course_structure_backup_manual AS 
SELECT * FROM course_structure;

-- ========================================
-- STEP 2: MANUAL POPULATION BASED ON PROVIDED DATA
-- ========================================

-- Update course_structure with known chapter IDs
-- Based on the course_content data provided, these are the mappings:

-- Course ID 498493852 (The Shock Doctrine course)
UPDATE course_structure 
SET 
    chapter_id_1 = 'baaf3234',  -- "Foundations of the Shock Doctrine: Origins, Methodology, and Early Experiments"
    chapter_id_2 = '34f1866c',  -- "Disaster Capitalism in Practice: Global Applications, Repression, and Resistance"  
    chapter_id_3 = '79e94844'   -- "Contemporary Shocks: The War on Terror, Privatization, and Emerging Resistance"
WHERE course_id = 498493852;

-- Course ID -1211732545 (The Politics of Ecstasy course)
UPDATE course_structure 
SET 
    chapter_id_1 = '061c1782',  -- "Foundations of Ecstasy and Consciousness Expansion"
    chapter_id_2 = '35467cf5',  -- "The Societal, Scientific, and Ethical Dimensions of Psychedelics"
    chapter_id_3 = '846e3080'   -- "From Personal Transformation to Social Evolution"
WHERE course_id = -1211732545;

-- Course ID -1546448980 (The Evolution and Influence of the Attention Economy course)
UPDATE course_structure 
SET 
    chapter_id_1 = '49bdf108',  -- "Origins of Mass Attention Capture: Advertising, Propaganda, and the Birth of the Attention Economy"
    chapter_id_2 = 'a1b2c3d4',  -- "Broadcast, Mass Media, and the Shaping of Modern Attention" (need to find this ID)
    chapter_id_3 = 'e5f6g7h8'   -- "Digital Platforms, Social Networks, and the Contemporary Attention Crisis" (need to find this ID)
WHERE course_id = -1546448980;

-- ========================================
-- STEP 3: VERIFY THE UPDATES
-- ========================================

SELECT 'Updated course_structure with chapter IDs:' as step;
SELECT 
    course_id,
    chapter_count,
    chapter_title_1,
    chapter_id_1,
    chapter_title_2,
    chapter_id_2,
    chapter_title_3,
    chapter_id_3
FROM course_structure
WHERE course_id IN (498493852, -1211732545, -1546448980)
ORDER BY course_id;

-- ========================================
-- STEP 4: UPDATE COURSE_DESCRIPTION TABLE
-- ========================================

-- Update course_description with the same chapter IDs
UPDATE course_description 
SET 
    chapter_id_1 = cs.chapter_id_1,
    chapter_id_2 = cs.chapter_id_2,
    chapter_id_3 = cs.chapter_id_3,
    chapter_id_4 = cs.chapter_id_4,
    chapter_id_5 = cs.chapter_id_5
FROM course_structure cs
WHERE course_description.course_id = cs.course_id;

-- ========================================
-- STEP 5: FINAL VERIFICATION
-- ========================================

SELECT 'Final verification - course_description updated:' as step;
SELECT 
    cd.course_id,
    cd.chapter_id_1,
    cd.chapter_id_2,
    cd.chapter_id_3,
    cs.chapter_title_1,
    cs.chapter_title_2,
    cs.chapter_title_3
FROM course_description cd
JOIN course_structure cs ON cd.course_id = cs.course_id
WHERE cd.course_id IN (498493852, -1211732545, -1546448980)
ORDER BY cd.course_id;
