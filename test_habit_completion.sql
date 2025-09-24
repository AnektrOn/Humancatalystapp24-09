-- Test habit completion and skill XP awarding
-- This script will help verify that the system works correctly

-- ========================================
-- CHECK CURRENT STATE
-- ========================================

-- Show current skill values
SELECT 
    'Current Skills' as status,
    s.display_name as skill_name,
    us.current_value as value,
    us.total_xp_earned as total_xp
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid()
ORDER BY s.display_name;

-- ========================================
-- TEST: COMPLETE A HABIT
-- ========================================

-- Let's test completing "10 minute meditation" habit
-- This should award XP to: meditation_habit (20 XP), awareness (15 XP)

-- Award XP for completing the habit
SELECT award_skill_xp(
    auth.uid(),
    'meditation_habit',
    20,
    'habit_pattern',
    'meditation'
);

SELECT award_skill_xp(
    auth.uid(),
    'awareness',
    15,
    'habit_pattern',
    'meditation'
);

-- ========================================
-- CHECK RESULTS
-- ========================================

-- Show updated skills
SELECT 
    'Skills After Meditation Habit' as status,
    s.display_name as skill_name,
    us.current_value as value,
    us.total_xp_earned as total_xp
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid()
    AND s.name IN ('meditation_habit', 'awareness')
ORDER BY s.display_name;

-- Show updated master stats
SELECT 
    'Master Stats After Meditation' as status,
    ms.display_name as master_stat,
    ums.calculated_value as value,
    ms.color
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = auth.uid()
    AND ms.name IN ('inner_awareness')
ORDER BY ms.display_name;

-- ========================================
-- TEST: COMPLETE ANOTHER HABIT
-- ========================================

-- Let's also test "30 minute exercise" which should award:
-- movement (20 XP), workout_habit (15 XP)

SELECT award_skill_xp(
    auth.uid(),
    'movement',
    20,
    'habit_pattern',
    'exercise'
);

SELECT award_skill_xp(
    auth.uid(),
    'workout_habit',
    15,
    'habit_pattern',
    'exercise'
);

-- ========================================
-- FINAL RESULTS
-- ========================================

-- Show final skill values
SELECT 
    'Final Skills After Both Habits' as status,
    s.display_name as skill_name,
    us.current_value as value,
    us.total_xp_earned as total_xp
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid()
    AND s.name IN ('meditation_habit', 'awareness', 'movement', 'workout_habit')
ORDER BY s.display_name;

-- Show final master stats
SELECT 
    'Final Master Stats' as status,
    ms.display_name as master_stat,
    ums.calculated_value as value,
    ms.color
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = auth.uid()
    AND ms.name IN ('physical_mastery', 'inner_awareness')
ORDER BY ms.display_name; 