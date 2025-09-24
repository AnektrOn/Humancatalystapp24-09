-- Test script to manually award skill XP
-- Use this to test if the skill reward system works

-- ========================================
-- TEST: AWARD XP FOR COMPLETING A TOOLBOX ITEM
-- ========================================

-- Example: Complete "Prana Pulse" toolbox item
-- This should award XP to: breathwork (20 XP), awareness (15 XP)

-- First, let's see what toolbox items exist
SELECT 
    'Available Toolbox Items' as info,
    t.title,
    t.description,
    t.duration,
    t.recommended_frequency
FROM toolbox_items t
ORDER BY t.title;

-- Let's see what skill rewards are set up for Prana Pulse
SELECT 
    'Skill Rewards for Prana Pulse' as info,
    t.title as toolbox_item,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN toolbox_items t ON sr.activity_id = t.id
JOIN skills s ON sr.skill_id = s.id
WHERE t.title = 'Prana Pulse'
ORDER BY sr.xp_reward DESC;

-- ========================================
-- MANUAL TEST: Award XP for completing Prana Pulse
-- ========================================

-- Award XP to breathwork skill
SELECT award_skill_xp(
    auth.uid(),           -- your user ID
    'breathwork',         -- skill name
    20,                   -- XP amount
    'toolbox_item',       -- activity type
    (SELECT id FROM toolbox_items WHERE title = 'Prana Pulse')  -- activity ID
);

-- Award XP to awareness skill
SELECT award_skill_xp(
    auth.uid(),           -- your user ID
    'awareness',          -- skill name
    15,                   -- XP amount
    'toolbox_item',       -- activity type
    (SELECT id FROM toolbox_items WHERE title = 'Prana Pulse')  -- activity ID
);

-- ========================================
-- CHECK RESULTS
-- ========================================

-- Check your updated skills
SELECT 
    'Skills After Prana Pulse Completion' as status,
    s.display_name as skill_name,
    us.current_value as current_value,
    us.total_xp_earned as total_xp
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid()
    AND s.name IN ('breathwork', 'awareness')
ORDER BY s.display_name;

-- Check your updated master stats
SELECT 
    'Master Stats After Prana Pulse' as status,
    ms.display_name as master_stat,
    ums.calculated_value as value,
    ms.color
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = auth.uid()
ORDER BY ms.display_name;

-- ========================================
-- TEST: COMPLETE ANOTHER TOOLBOX ITEM
-- ========================================

-- Let's also test "Inner Voyage" which should award:
-- meditation_habit (25 XP), awareness (20 XP), psychology (15 XP)

-- Award XP for Inner Voyage completion
SELECT award_skill_xp(
    auth.uid(),
    'meditation_habit',
    25,
    'toolbox_item',
    (SELECT id FROM toolbox_items WHERE title = 'Inner Voyage')
);

SELECT award_skill_xp(
    auth.uid(),
    'awareness',
    20,
    'toolbox_item',
    (SELECT id FROM toolbox_items WHERE title = 'Inner Voyage')
);

SELECT award_skill_xp(
    auth.uid(),
    'psychology',
    15,
    'toolbox_item',
    (SELECT id FROM toolbox_items WHERE title = 'Inner Voyage')
);

-- Check final results
SELECT 
    'Final Skills After Both Activities' as status,
    s.display_name as skill_name,
    us.current_value as current_value,
    us.total_xp_earned as total_xp
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid()
    AND s.name IN ('breathwork', 'awareness', 'meditation_habit', 'psychology')
ORDER BY s.display_name; 