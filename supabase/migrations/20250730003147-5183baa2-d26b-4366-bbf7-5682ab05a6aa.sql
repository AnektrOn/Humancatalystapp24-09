-- Create sample achievements for the gamification system
INSERT INTO public.achievements (title, description, category, icon, xp_reward, rarity, unlock_criteria) VALUES
('First Steps', 'Complete your first lesson', 'learning', '🎓', 50, 'common', '{"lessons_completed": 1}'),
('Knowledge Seeker', 'Complete 5 lessons', 'learning', '📚', 100, 'common', '{"lessons_completed": 5}'),
('Scholar', 'Complete 10 lessons', 'learning', '👨‍🎓', 200, 'uncommon', '{"lessons_completed": 10}'),
('Course Master', 'Complete your first course', 'learning', '🏆', 300, 'rare', '{"courses_completed": 1}'),
('Habit Builder', 'Complete 7 days of habits', 'habits', '🔥', 150, 'common', '{"habit_streak": 7}'),
('Consistency King', 'Maintain a 30-day habit streak', 'habits', '👑', 500, 'epic', '{"habit_streak": 30}'),
('Social Butterfly', 'Make 5 friends', 'social', '🦋', 100, 'common', '{"friends_count": 5}'),
('Community Leader', 'Create a group', 'social', '👥', 200, 'uncommon', '{"groups_created": 1}'),
('Quiz Master', 'Score 100% on 5 quizzes', 'learning', '🧠', 250, 'uncommon', '{"perfect_quizzes": 5}'),
('Early Bird', 'Complete a task before 8 AM', 'productivity', '🌅', 75, 'common', '{"early_tasks": 1}'),
('XP Hunter', 'Earn 1000 total XP', 'general', '⚡', 100, 'common', '{"total_xp": 1000}'),
('XP Master', 'Earn 5000 total XP', 'general', '🌟', 300, 'rare', '{"total_xp": 5000}'),
('Level Up!', 'Reach level 5', 'general', '📈', 200, 'uncommon', '{"level": 5}'),
('Content Creator', 'Create your first post', 'content', '✍️', 150, 'common', '{"posts_created": 1}'),
('Prolific Writer', 'Create 10 posts', 'content', '📝', 400, 'rare', '{"posts_created": 10}');

-- Create notification system for achievements
CREATE OR REPLACE FUNCTION public.check_and_award_achievements()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    achievement_record RECORD;
    user_progress_data JSONB;
    meets_criteria BOOLEAN;
BEGIN
    -- Build user progress data
    SELECT jsonb_build_object(
        'lessons_completed', COALESCE(array_length(lessons_completed, 1), 0),
        'courses_completed', COALESCE(array_length(courses_completed, 1), 0),
        'total_xp', COALESCE(total_xp, 0)
    ) INTO user_progress_data
    FROM user_progress 
    WHERE user_id = NEW.user_id;

    -- Check each achievement
    FOR achievement_record IN 
        SELECT * FROM achievements 
        WHERE id NOT IN (
            SELECT achievement_id 
            FROM user_achievements 
            WHERE user_id = NEW.user_id
        )
    LOOP
        meets_criteria := TRUE;
        
        -- Simple criteria checking (can be expanded)
        IF achievement_record.unlock_criteria ? 'total_xp' THEN
            IF (user_progress_data->>'total_xp')::int < (achievement_record.unlock_criteria->>'total_xp')::int THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        IF achievement_record.unlock_criteria ? 'lessons_completed' THEN
            IF (user_progress_data->>'lessons_completed')::int < (achievement_record.unlock_criteria->>'lessons_completed')::int THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        IF achievement_record.unlock_criteria ? 'courses_completed' THEN
            IF (user_progress_data->>'courses_completed')::int < (achievement_record.unlock_criteria->>'courses_completed')::int THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        -- Award achievement if criteria met
        IF meets_criteria THEN
            INSERT INTO user_achievements (user_id, achievement_id)
            VALUES (NEW.user_id, achievement_record.id);
            
            -- Create notification
            INSERT INTO notifications (user_id, title, message, type, metadata)
            VALUES (
                NEW.user_id,
                'Achievement Unlocked!',
                'You earned the "' || achievement_record.title || '" achievement! +' || achievement_record.xp_reward || ' XP',
                'achievement',
                jsonb_build_object(
                    'achievement_id', achievement_record.id,
                    'achievement_title', achievement_record.title,
                    'achievement_icon', achievement_record.icon,
                    'xp_reward', achievement_record.xp_reward
                )
            );
        END IF;
    END LOOP;
    
    RETURN NEW;
END;
$$;

-- Create trigger to check achievements when user progress updates
CREATE TRIGGER check_achievements_on_progress_update
    AFTER UPDATE ON user_progress
    FOR EACH ROW
    EXECUTE FUNCTION check_and_award_achievements();