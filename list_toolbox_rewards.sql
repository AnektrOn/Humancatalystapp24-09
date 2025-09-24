-- List All Toolbox Items and Their Skill Rewards
-- =============================================

-- 1. List all toolbox items
SELECT 
    'TOOLBOX_ITEMS' as section,
    id,
    title,
    description,
    category,
    content,
    tags,
    created_at
FROM toolbox_items
ORDER BY title;

-- 2. List all skill rewards for toolbox items
SELECT 
    'TOOLBOX_SKILL_REWARDS' as section,
    sr.id,
    sr.activity_type,
    sr.activity_id,
    s.name as skill_name,
    s.display_name as skill_display_name,
    ms.display_name as master_stat,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE sr.activity_type = 'toolbox_item'
ORDER BY sr.activity_id, s.display_name;

-- 3. List all habit pattern rewards (for calendar completion)
SELECT 
    'HABIT_PATTERN_REWARDS' as section,
    sr.id,
    sr.activity_type,
    sr.activity_id,
    s.name as skill_name,
    s.display_name as skill_display_name,
    ms.display_name as master_stat,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id, s.display_name;

-- 4. Summary by toolbox item
SELECT 
    'SUMMARY_BY_TOOLBOX' as section,
    sr.activity_id as toolbox_item,
    COUNT(*) as total_skills_linked,
    STRING_AGG(s.display_name, ', ' ORDER BY s.display_name) as linked_skills,
    SUM(sr.xp_reward) as total_xp_reward,
    SUM(sr.skill_value_increase) as total_skill_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'toolbox_item'
GROUP BY sr.activity_id
ORDER BY sr.activity_id;

-- 5. Summary by habit pattern
SELECT 
    'SUMMARY_BY_HABIT_PATTERN' as section,
    sr.activity_id as habit_pattern,
    COUNT(*) as total_skills_linked,
    STRING_AGG(s.display_name, ', ' ORDER BY s.display_name) as linked_skills,
    SUM(sr.xp_reward) as total_xp_reward,
    SUM(sr.skill_value_increase) as total_skill_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'habit_pattern'
GROUP BY sr.activity_id
ORDER BY sr.activity_id;

-- 6. Check if Inner Voyage has any rewards
SELECT 
    'INNER_VOYAGE_CHECK' as section,
    sr.activity_type,
    sr.activity_id,
    s.name as skill_name,
    s.display_name as skill_display_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id = 'inner_voyage'
ORDER BY sr.activity_type, s.display_name;

-- 7. Check what skills exist that might match Inner Voyage
SELECT 
    'POTENTIAL_INNER_VOYAGE_SKILLS' as section,
    s.name,
    s.display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE s.name LIKE '%meditation%' 
   OR s.name LIKE '%aware%' 
   OR s.name LIKE '%psychology%'
   OR s.display_name LIKE '%meditation%'
   OR s.display_name LIKE '%aware%'
   OR s.display_name LIKE '%psychology%'
ORDER BY ms.display_name, s.display_name; 