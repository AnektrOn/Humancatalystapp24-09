-- Insert Course Data
-- Disaster Capitalism and the Global Shock Doctrine

-- Insert the main course
INSERT INTO courses (course_id, title, school_name, description) VALUES (
    1,
    'Disaster Capitalism and the Global Shock Doctrine: Historical and Contemporary Perspectives',
    'School of Foundational Knowledge',
    'A comprehensive exploration of how economic and political shocks have been systematically used to implement neoliberal reforms globally, from the CIA-funded psychiatric experiments to contemporary disaster capitalism.'
);

-- Insert Chapter 1: Foundations of Shock Doctrine
INSERT INTO chapters (course_id, chapter_number, title, description) VALUES (
    (SELECT id FROM courses WHERE course_id = 1),
    1,
    'Foundations of Shock Doctrine: Theory and Early Applications',
    'This chapter explores the origins of the shock doctrine through the psychiatric experiments of Ewen Cameron funded by the CIA, the rise of the Chicago School of Economics, and the early application of economic shock therapy in Latin America, highlighting the use of psychological and economic shocks as tools for population control and rapid market transformation.'
);

-- Insert lessons for Chapter 1
INSERT INTO lessons (chapter_id, lesson_number, title, description) VALUES
((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 1), 1, 
 'The Origins of Shock Therapy and Psychic Driving in Mid-20th Century Psychiatry',
 'Focuses on Ewen Cameron''s pioneering use of electroshock therapy, sensory deprivation, and the CIA''s MKUltra program to depattern and remake minds, establishing the brutal psychological tactics that would underpin mass political repression and later influence interrogation techniques used globally.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 1), 2,
 'The Chicago School of Economics and the Rise of Economic Shock Therapy',
 'Discusses the development of the Chicago School under Milton Friedman and colleagues, their ideological framework advocating rapid free-market reforms during crises—termed shock therapy—and their influential role in shaping economic policies aimed at dismantling state intervention globally.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 1), 3,
 'Disaster Capitalism in Latin America: Coups, Torture and Economic Repression',
 'Examines the violent application of shock therapy in Latin America''s military dictatorships, where economic liberalization was forcibly imposed alongside widespread political terror, disappearances, and systemic torture, with covert support from U.S. intelligence and corporations.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 1), 4,
 'Deception, Corporate Power and the Ideological Sanitization of Neoliberal Crimes',
 'Explores how neoliberalism grew shielded from accountability through the depoliticization of human rights abuses, the disavowal of violence by economists, and the complicity of corporate-backed institutions that normalized economic shock therapy while evading its ethical and political ramifications.');

-- Insert Chapter 2: Challenges of Shock Doctrine in Democracies
INSERT INTO chapters (course_id, chapter_number, title, description) VALUES (
    (SELECT id FROM courses WHERE course_id = 1),
    2,
    'Challenges of Shock Doctrine in Democracies: Expanding Crises Beyond Dictatorships',
    'This chapter analyzes the complex adaptation of shock therapy in democratic contexts such as the U.K. and U.S., the traumatic transitions in post-Communist Eastern Europe and Russia, and the exploitation of financial crises in Asia following the 1997 meltdown, illustrating how neoliberal reforms are often imposed through manufactured crises and emergency governance.'
);

-- Insert lessons for Chapter 2
INSERT INTO lessons (chapter_id, lesson_number, title, description) VALUES
((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 2), 1,
 'The Political Reality of Neoliberal Reforms in Democratic Contexts: From Thatcher to Clinton',
 'Traces the difficulties neoliberal economists faced in implementing pure shock therapy reforms in established western democracies, highlighting the role of political constraints, labor disputes, and how crises opened limited opportunities for radical free-market transformations under leaders like Thatcher and Reagan.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 2), 2,
 'Economic Collapse as a Tool for Political and Economic Reform: The Case of Post-Communist Transitions',
 'Details the shock therapy experiments in Poland and Russia post-1990, showing how mass privatization, rapid economic liberalization, and institutional weakening caused severe social dislocation and political upheaval, underscoring the limits and repercussions of imposed shock policies during democratic transitions.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 2), 3,
 'The Expansion of Shock Therapy to Asia: Crisis, Collapse, and Corporate Resurgence',
 'Examines the 1997 Asian financial crisis as a critical test of neoliberal structural adjustment programs imposed by the IMF and Western powers, the subsequent privatizations, foreign corporate acquisitions, and the rise of an extensive disaster capitalism market amidst economic instability and social hardship.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 2), 4,
 'The Booming Disaster Capitalism Complex: Post-9/11 Privatization of Security and War',
 'Analyzes the dramatic growth of privatized military, security, and intelligence contracting following the 9/11 attacks, detailing how corporate interests led the outsourcing of core state functions—from prisoner interrogation to homeland security—and created a permanent and highly profitable disaster capitalism economy.');

-- Insert Chapter 3: Shock Doctrine's Global Expansion and Its Social Backlash
INSERT INTO chapters (course_id, chapter_number, title, description) VALUES (
    (SELECT id FROM courses WHERE course_id = 1),
    3,
    'Shock Doctrine''s Global Expansion and Its Social Backlash',
    'This chapter explores the global spread of shock doctrine policies amid rising social resistance, focusing on constrained democratic sovereignties, the rise of oligarchic power in post-Communist societies, the embedded disaster capitalism complex profiting from perpetual insecurity including war and natural disasters, and the emergence of popular alternatives advocating economic justice and participatory democracy.'
);

-- Insert lessons for Chapter 3
INSERT INTO lessons (chapter_id, lesson_number, title, description) VALUES
((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 3), 1,
 'Democracy Under Siege: Exploiting Crises to Limit Popular Sovereignty',
 'Discusses how neoliberal economic reforms have frequently undermined democratic processes in emerging democracies, using mechanisms from legal frameworks to security policies to restrict social redistribution and popular power, particularly highlighting cases in South Africa and Poland.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 3), 2,
 'Oligarchic Capture and the Rise of Corporate Oligarchs in Post-Communist Societies',
 'Analyzes how rapid shock therapy in Russia, amid weak governance, allowed a wealthy oligarch class to capture state assets and political influence, exacerbating inequality and corruption and molding a corporatist system that lacked accountability.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 3), 3,
 'The Intersection of War, Disaster, and Capital: The Disaster Capitalism Complex and Crisis Perpetuation',
 'Explores the fusion of war, terror, and disaster with multinational corporations and government agencies to create an expansive disaster capitalism complex, profiting from continuous conflict and catastrophes and raising ethical concerns about the profiteering from human suffering.'),

((SELECT id FROM chapters WHERE course_id = 1 AND chapter_number = 3), 4,
 'Popular Resistance and Alternatives to Neoliberal Shock in the 21st Century',
 'Highlights the growing grassroots resistance to shock doctrine policies worldwide, especially Latin America, where movements and left-leaning governments promote redistributive, participatory democracy, reclaim national sovereignty, and challenge the Washington Consensus.');

-- Verify the data was inserted correctly
SELECT 
    c.title as course_title,
    ch.chapter_number,
    ch.title as chapter_title,
    COUNT(l.id) as lesson_count
FROM courses c
JOIN chapters ch ON c.id = ch.course_id
LEFT JOIN lessons l ON ch.id = l.chapter_id
WHERE c.course_id = 1
GROUP BY c.title, ch.chapter_number, ch.title
ORDER BY ch.chapter_number;
