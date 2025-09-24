-- Sample Course Data for New Structure
-- Disaster Capitalism and the Global Shock Doctrine Course

-- =====================================================
-- 1. INSERT COURSE METADATA
-- =====================================================
INSERT INTO courses_metadata (
    course_id, course_title, school_name, masterschool, difficulty_level, topic, 
    duration_hours, xp_threshold, master_skill_linked, stats_linked, status
) VALUES (
    1,
    'Disaster Capitalism and the Global Shock Doctrine: Historical and Contemporary Perspectives',
    'School of Foundational Knowledge',
    'Insight',
    'intermediate',
    'Political Economy',
    8,
    100,
    'Critical Analysis',
    'Research Skills',
    'published'
);

-- =====================================================
-- 2. INSERT COURSE STRUCTURE
-- =====================================================
INSERT INTO course_structure (
    course_id, chapter_count,
    chapter_title_1, lesson_1_1, lesson_1_2, lesson_1_3, lesson_1_4,
    chapter_title_2, lesson_2_1, lesson_2_2, lesson_2_3, lesson_2_4,
    chapter_title_3, lesson_3_1, lesson_3_2, lesson_3_3, lesson_3_4
) VALUES (
    1, 3,
    'Foundations of Shock Doctrine: Theory and Early Applications',
    'The Origins of Shock Therapy and Psychic Driving in Mid-20th Century Psychiatry',
    'The Chicago School of Economics and the Rise of Economic Shock Therapy',
    'Disaster Capitalism in Latin America: Coups, Torture and Economic Repression',
    'Deception, Corporate Power and the Ideological Sanitization of Neoliberal Crimes',
    
    'Challenges of Shock Doctrine in Democracies: Expanding Crises Beyond Dictatorships',
    'The Political Reality of Neoliberal Reforms in Democratic Contexts: From Thatcher to Clinton',
    'Economic Collapse as a Tool for Political and Economic Reform: The Case of Post-Communist Transitions',
    'The Expansion of Shock Therapy to Asia: Crisis, Collapse, and Corporate Resurgence',
    'The Booming Disaster Capitalism Complex: Post-9/11 Privatization of Security and War',
    
    'Shock Doctrine''s Global Expansion and Its Social Backlash',
    'Democracy Under Siege: Exploiting Crises to Limit Popular Sovereignty',
    'Oligarchic Capture and the Rise of Corporate Oligarchs in Post-Communist Societies',
    'The Intersection of War, Disaster, and Capital: The Disaster Capitalism Complex and Crisis Perpetuation',
    'Popular Resistance and Alternatives to Neoliberal Shock in the 21st Century'
);

-- =====================================================
-- 3. INSERT COURSE DESCRIPTIONS
-- =====================================================
INSERT INTO course_description (
    course_id,
    chapter_1_description, lesson_1_1_description, lesson_1_2_description, lesson_1_3_description, lesson_1_4_description,
    chapter_2_description, lesson_2_1_description, lesson_2_2_description, lesson_2_3_description, lesson_2_4_description,
    chapter_3_description, lesson_3_1_description, lesson_3_2_description, lesson_3_3_description, lesson_3_4_description
) VALUES (
    1,
    'This chapter explores the origins of the shock doctrine through the psychiatric experiments of Ewen Cameron funded by the CIA, the rise of the Chicago School of Economics, and the early application of economic shock therapy in Latin America.',
    'Focuses on Ewen Cameron''s pioneering use of electroshock therapy, sensory deprivation, and the CIA''s MKUltra program to depattern and remake minds, establishing the brutal psychological tactics that would underpin mass political repression.',
    'Discusses the development of the Chicago School under Milton Friedman and colleagues, their ideological framework advocating rapid free-market reforms during crises—termed shock therapy.',
    'Examines the violent application of shock therapy in Latin America''s military dictatorships, where economic liberalization was forcibly imposed alongside widespread political terror.',
    'Explores how neoliberalism grew shielded from accountability through the depoliticization of human rights abuses, the disavowal of violence by economists, and the complicity of corporate-backed institutions.',
    
    'This chapter analyzes the complex adaptation of shock therapy in democratic contexts such as the U.K. and U.S., the traumatic transitions in post-Communist Eastern Europe and Russia.',
    'Traces the difficulties neoliberal economists faced in implementing pure shock therapy reforms in established western democracies, highlighting the role of political constraints and labor disputes.',
    'Details the shock therapy experiments in Poland and Russia post-1990, showing how mass privatization, rapid economic liberalization, and institutional weakening caused severe social dislocation.',
    'Examines the 1997 Asian financial crisis as a critical test of neoliberal structural adjustment programs imposed by the IMF and Western powers.',
    'Analyzes the dramatic growth of privatized military, security, and intelligence contracting following the 9/11 attacks, detailing how corporate interests led the outsourcing of core state functions.',
    
    'This chapter explores the global spread of shock doctrine policies amid rising social resistance, focusing on constrained democratic sovereignties and the rise of oligarchic power.',
    'Discusses how neoliberal economic reforms have frequently undermined democratic processes in emerging democracies, using mechanisms from legal frameworks to security policies.',
    'Analyzes how rapid shock therapy in Russia, amid weak governance, allowed a wealthy oligarch class to capture state assets and political influence, exacerbating inequality and corruption.',
    'Explores the fusion of war, terror, and disaster with multinational corporations and government agencies to create an expansive disaster capitalism complex.',
    'Highlights the growing grassroots resistance to shock doctrine policies worldwide, especially Latin America, where movements and left-leaning governments promote redistributive, participatory democracy.'
);

-- =====================================================
-- 4. INSERT SAMPLE COURSE CONTENT (First few lessons)
-- =====================================================

-- Lesson 1-1
INSERT INTO course_content (
    lesson_id, course_id, chapter_number, lesson_number, lesson_title,
    the_hook, 
    key_terms_1, key_terms_1_def,
    key_terms_2, key_terms_2_def,
    core_concepts_1, core_concepts_1_def,
    core_concepts_2, core_concepts_2_def,
    synthesis, connect_to_your_life,
    key_takeaways_1, key_takeaways_2,
    attached_to_chapter, attached_to_course
) VALUES (
    '1-1-1', 1, 1, 1, 
    'The Origins of Shock Therapy and Psychic Driving in Mid-20th Century Psychiatry',
    'Imagine being stripped of your memories, your personality, your very sense of self—all in the name of "healing." This was the reality for patients subjected to Dr. Ewen Cameron''s psychiatric experiments, funded secretly by the CIA.',
    'Psychic Driving', 'A psychiatric technique developed by Ewen Cameron involving repetitive audio messages played to patients in drug-induced comas to "depattern" their minds and implant new thoughts.',
    'MKUltra', 'The CIA''s covert mind control program that funded psychiatric experiments aimed at developing techniques for interrogation and psychological manipulation.',
    'Depatterning', 'Cameron''s method of using electroshock therapy, sensory deprivation, and drugs to erase existing mental patterns and memories in psychiatric patients.',
    'Shock Doctrine Origins', 'The psychological techniques developed in psychiatric settings became the foundation for later economic and political shock therapies used to transform entire societies.',
    'The connection between individual psychological manipulation and mass social control reveals how techniques of domination scale from personal to political levels.',
    'Consider how modern advertising, social media algorithms, and political messaging use similar principles of repetition and psychological manipulation to influence behavior and beliefs.',
    'Psychiatric experiments funded by intelligence agencies established the scientific foundation for systematic psychological manipulation.',
    'The techniques developed for individual mind control were later adapted for use in political repression and social transformation.',
    1, 1
);

-- Lesson 1-2
INSERT INTO course_content (
    lesson_id, course_id, chapter_number, lesson_number, lesson_title,
    the_hook,
    key_terms_1, key_terms_1_def,
    key_terms_2, key_terms_2_def,
    core_concepts_1, core_concepts_1_def,
    core_concepts_2, core_concepts_2_def,
    synthesis, connect_to_your_life,
    key_takeaways_1, key_takeaways_2,
    attached_to_chapter, attached_to_course
) VALUES (
    '1-1-2', 1, 1, 2,
    'The Chicago School of Economics and the Rise of Economic Shock Therapy',
    'What if everything you believed about economics was wrong? In the 1970s, a group of economists from the University of Chicago convinced the world that rapid, painful economic reforms were not just necessary—they were the only path to prosperity.',
    'Chicago School', 'A school of economic thought led by Milton Friedman that advocates for free-market capitalism, minimal government intervention, and rapid economic liberalization.',
    'Shock Therapy', 'The economic policy of using rapid, comprehensive reforms to transition from a planned economy to a free-market economy, often implemented during times of crisis.',
    'Free Market Fundamentalism', 'The ideological belief that unrestricted markets are the most efficient and morally superior way to organize economic activity, regardless of social costs.',
    'Crisis Capitalism', 'The strategy of using economic, political, or natural crises as opportunities to implement radical free-market reforms that would be politically impossible under normal circumstances.',
    'The Chicago School transformed economic crises from problems to be solved into opportunities for radical transformation, making shock therapy appear both inevitable and beneficial.',
    'Think about how economic crises in your lifetime—like the 2008 financial crisis or COVID-19—have been used to justify major policy changes that might have been rejected in normal times.',
    'Economic shock therapy was designed to use the disorientation of crisis to implement rapid free-market reforms before opposition could organize.',
    'The Chicago School provided the intellectual framework that made economic shock treatment appear scientific rather than ideological.',
    1, 1
);

-- Add more lessons as needed...

-- =====================================================
-- 5. VERIFICATION QUERIES
-- =====================================================

-- Check course metadata
SELECT 
    course_id, course_title, school_name, status, difficulty_level
FROM courses_metadata 
WHERE course_id = 1;

-- Check course structure
SELECT 
    course_id, chapter_count,
    chapter_title_1, lesson_1_1, lesson_1_2,
    chapter_title_2, lesson_2_1, lesson_2_2
FROM course_structure 
WHERE course_id = 1;

-- Check course content
SELECT 
    lesson_id, lesson_title, 
    key_terms_1, core_concepts_1,
    attached_to_chapter, attached_to_course
FROM course_content 
WHERE course_id = 1
ORDER BY chapter_number, lesson_number;
