-- Create test lesson data for debugging
-- Run this SQL in your Supabase SQL editor to create test lessons

-- First, let's see what courses exist
SELECT course_id, course_title FROM courses_metadata LIMIT 5;

-- Insert test lessons for debugging
-- Replace '1' with an actual course_id from your courses_metadata table
INSERT INTO course_content (
  lesson_id,
  lesson_title,
  the_hook,
  key_terms_1,
  key_terms_1_def,
  key_terms_2,
  key_terms_2_def,
  core_concepts_1,
  core_concepts_1_def,
  core_concepts_2,
  core_concepts_2_def,
  synthesis,
  connect_to_your_life,
  key_takeaways_1,
  key_takeaways_2,
  attached_to_chapter,
  attached_to_course
) VALUES 
(
  'test-lesson-1',
  'Introduction to Test Lessons',
  'Welcome to this test lesson! This lesson will help you understand how the lesson system works.',
  'Testing',
  'The process of verifying that software works as expected.',
  'Debugging',
  'The process of finding and fixing errors in code.',
  'Quality Assurance',
  'Ensuring that software meets specified requirements and functions correctly.',
  'User Experience',
  'The overall experience a user has when interacting with a product or service.',
  'Testing and debugging are essential skills for any developer. They help ensure that your applications work correctly and provide a good user experience.',
  'Think about times when you''ve encountered bugs in apps or websites. How did those experiences affect your perception of the product?',
  'Always test your code thoroughly before deploying to production.',
  'Use debugging tools and techniques to quickly identify and fix issues.',
  'Chapter 1',
  '1'
),
(
  'test-lesson-2',
  'Advanced Testing Techniques',
  'In this lesson, we''ll explore more advanced testing strategies and methodologies.',
  'Unit Testing',
  'Testing individual components or functions in isolation.',
  'Integration Testing',
  'Testing how different parts of an application work together.',
  'Test-Driven Development',
  'A development approach where tests are written before the actual code.',
  'Continuous Integration',
  'The practice of regularly integrating code changes and running automated tests.',
  'Advanced testing techniques help create more robust and reliable software. By implementing comprehensive testing strategies, you can catch issues early and improve code quality.',
  'Consider how testing practices in your daily life (like checking your work) can be applied to software development.',
  'Implement automated testing to catch issues early.',
  'Use a variety of testing types to ensure comprehensive coverage.',
  'Chapter 1',
  '1'
);

-- Verify the lessons were created
SELECT lesson_id, lesson_title, attached_to_course FROM course_content WHERE lesson_id LIKE 'test-lesson%';

-- Note: Replace '1' in attached_to_course with an actual course_id from your database
-- You can find valid course_ids by running: SELECT course_id FROM courses_metadata LIMIT 5;
