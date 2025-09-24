import { Lesson, Quiz } from '@/types/elearning';

export interface LessonSection {
  id: string;
  title: string;
  content: string;
  subsections?: Array<{
    id: string;
    title: string;
    content: string;
    examples?: Array<{
      title: string;
      description: string;
    }>;
  }>;
}

export interface LearningObjective {
  id: string;
  description: string;
  category: 'knowledge' | 'analysis' | 'application' | 'evaluation';
}

export interface KeyTakeaway {
  id: string;
  title: string;
  description: string;
  importance: 'low' | 'medium' | 'high';
}

export interface LessonImportData {
  title: string;
  overview: string;
  learning_objectives: LearningObjective[];
  duration_minutes: number;
  xp_reward: number;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  prerequisites?: string[];
  sections: LessonSection[];
  key_takeaways: KeyTakeaway[];
  quiz?: {
    title: string;
    description: string;
    questions: Array<{
      question: string;
      options: string[];
      correct_answer: number;
      explanation: string;
      difficulty: 'easy' | 'medium' | 'hard';
      category: string;
    }>;
    passing_score: number;
    xp_reward: number;
    time_limit_minutes: number;
  };
}

export const importLessonFromJSON = (jsonData: LessonImportData, lessonId: string, courseId: string, chapterId: string, orderIndex: number): { lesson: Lesson; quiz?: Quiz } => {
  // Convert structured content to markdown
  const content = convertStructuredContentToMarkdown(jsonData);
  
  const lesson: Lesson = {
    id: lessonId,
    title: jsonData.title,
    content: content,
    chapter_id: chapterId,
    course_id: courseId,
    order_index: orderIndex,
    xp_reward: jsonData.xp_reward,
    completed: false,
    duration_minutes: jsonData.duration_minutes,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    metadata: {
      difficulty_level: jsonData.difficulty_level,
      prerequisites: jsonData.prerequisites || [],
      learning_objectives: jsonData.learning_objectives,
      key_takeaways: jsonData.key_takeaways,
      sections: jsonData.sections
    }
  };

  let quiz: Quiz | undefined;

  if (jsonData.quiz) {
    quiz = {
      id: `quiz-${lessonId}`,
      title: jsonData.quiz.title,
      description: jsonData.quiz.description,
      lesson_id: lessonId,
      questions: jsonData.quiz.questions.map((q, index) => ({
        id: `q${index + 1}`,
        question: q.question,
        options: q.options,
        correct_answer: q.correct_answer,
        explanation: q.explanation,
        difficulty: q.difficulty,
        category: q.category
      })),
      passing_score: jsonData.quiz.passing_score,
      xp_reward: jsonData.quiz.xp_reward,
      time_limit_minutes: jsonData.quiz.time_limit_minutes,
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  return { lesson, quiz };
};

const convertStructuredContentToMarkdown = (lessonData: LessonImportData): string => {
  let markdown = `# ${lessonData.title}\n\n`;
  
  // Overview
  markdown += `## Overview\n\n${lessonData.overview}\n\n`;
  
  // Learning Objectives
  markdown += `## Learning Objectives\n\n`;
  lessonData.learning_objectives.forEach((objective, index) => {
    const categoryIcon = getCategoryIcon(objective.category);
    markdown += `${index + 1}. ${categoryIcon} **${objective.description}**\n`;
  });
  markdown += '\n';
  
  // Prerequisites
  if (lessonData.prerequisites && lessonData.prerequisites.length > 0) {
    markdown += `## Prerequisites\n\n`;
    lessonData.prerequisites.forEach((prereq, index) => {
      markdown += `${index + 1}. ${prereq}\n`;
    });
    markdown += '\n';
  }
  
  // Sections
  lessonData.sections.forEach((section, sectionIndex) => {
    markdown += `## ${section.title}\n\n${section.content}\n\n`;
    
    if (section.subsections) {
      section.subsections.forEach((subsection, subsectionIndex) => {
        markdown += `### ${subsection.title}\n\n${subsection.content}\n\n`;
        
        if (subsection.examples && subsection.examples.length > 0) {
          markdown += `**Examples:**\n\n`;
          subsection.examples.forEach((example, exampleIndex) => {
            markdown += `**${example.title}:** ${example.description}\n\n`;
          });
        }
      });
    }
  });
  
  // Key Takeaways
  markdown += `## Key Takeaways\n\n`;
  lessonData.key_takeaways.forEach((takeaway, index) => {
    const importanceIcon = getImportanceIcon(takeaway.importance);
    markdown += `${index + 1}. ${importanceIcon} **${takeaway.title}:** ${takeaway.description}\n`;
  });
  
  return markdown;
};

const getCategoryIcon = (category: string): string => {
  switch (category) {
    case 'knowledge': return '📚';
    case 'analysis': return '🔍';
    case 'application': return '⚡';
    case 'evaluation': return '🎯';
    default: return '•';
  }
};

const getImportanceIcon = (importance: string): string => {
  switch (importance) {
    case 'high': return '🔥';
    case 'medium': return '⭐';
    case 'low': return '💡';
    default: return '•';
  }
};

export const validateLessonJSON = (jsonData: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!jsonData.title || typeof jsonData.title !== 'string') {
    errors.push('Title is required and must be a string');
  }

  if (!jsonData.overview || typeof jsonData.overview !== 'string') {
    errors.push('Overview is required and must be a string');
  }

  if (!jsonData.learning_objectives || !Array.isArray(jsonData.learning_objectives)) {
    errors.push('Learning objectives are required and must be an array');
  } else {
    jsonData.learning_objectives.forEach((obj: any, index: number) => {
      if (!obj.description || typeof obj.description !== 'string') {
        errors.push(`Learning objective ${index + 1}: description is required`);
      }
      if (!obj.category || !['knowledge', 'analysis', 'application', 'evaluation'].includes(obj.category)) {
        errors.push(`Learning objective ${index + 1}: category must be one of: knowledge, analysis, application, evaluation`);
      }
    });
  }

  if (!jsonData.sections || !Array.isArray(jsonData.sections) || jsonData.sections.length === 0) {
    errors.push('At least one section is required');
  } else {
    jsonData.sections.forEach((section: any, sectionIndex: number) => {
      if (!section.title || typeof section.title !== 'string') {
        errors.push(`Section ${sectionIndex + 1}: title is required`);
      }
      if (!section.content || typeof section.content !== 'string') {
        errors.push(`Section ${sectionIndex + 1}: content is required`);
      }
      
      if (section.subsections) {
        if (!Array.isArray(section.subsections)) {
          errors.push(`Section ${sectionIndex + 1}: subsections must be an array`);
        } else {
          section.subsections.forEach((subsection: any, subsectionIndex: number) => {
            if (!subsection.title || typeof subsection.title !== 'string') {
              errors.push(`Section ${sectionIndex + 1}, Subsection ${subsectionIndex + 1}: title is required`);
            }
            if (!subsection.content || typeof subsection.content !== 'string') {
              errors.push(`Section ${sectionIndex + 1}, Subsection ${subsectionIndex + 1}: content is required`);
            }
          });
        }
      }
    });
  }

  if (!jsonData.key_takeaways || !Array.isArray(jsonData.key_takeaways)) {
    errors.push('Key takeaways are required and must be an array');
  } else {
    jsonData.key_takeaways.forEach((takeaway: any, index: number) => {
      if (!takeaway.title || typeof takeaway.title !== 'string') {
        errors.push(`Key takeaway ${index + 1}: title is required`);
      }
      if (!takeaway.description || typeof takeaway.description !== 'string') {
        errors.push(`Key takeaway ${index + 1}: description is required`);
      }
      if (!takeaway.importance || !['low', 'medium', 'high'].includes(takeaway.importance)) {
        errors.push(`Key takeaway ${index + 1}: importance must be one of: low, medium, high`);
      }
    });
  }

  if (!jsonData.duration_minutes || typeof jsonData.duration_minutes !== 'number') {
    errors.push('Duration is required and must be a number');
  }

  if (!jsonData.xp_reward || typeof jsonData.xp_reward !== 'number') {
    errors.push('XP reward is required and must be a number');
  }

  if (!jsonData.difficulty_level || !['beginner', 'intermediate', 'advanced'].includes(jsonData.difficulty_level)) {
    errors.push('Difficulty level must be one of: beginner, intermediate, advanced');
  }

  if (jsonData.quiz) {
    if (!jsonData.quiz.title || typeof jsonData.quiz.title !== 'string') {
      errors.push('Quiz title is required and must be a string');
    }

    if (!jsonData.quiz.questions || !Array.isArray(jsonData.quiz.questions)) {
      errors.push('Quiz questions must be an array');
    } else {
      jsonData.quiz.questions.forEach((q: any, index: number) => {
        if (!q.question || typeof q.question !== 'string') {
          errors.push(`Question ${index + 1}: question text is required`);
        }
        if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
          errors.push(`Question ${index + 1}: must have at least 2 options`);
        }
        if (typeof q.correct_answer !== 'number' || q.correct_answer < 0 || q.correct_answer >= q.options.length) {
          errors.push(`Question ${index + 1}: correct_answer must be a valid option index`);
        }
        if (!q.explanation || typeof q.explanation !== 'string') {
          errors.push(`Question ${index + 1}: explanation is required`);
        }
        if (!q.difficulty || !['easy', 'medium', 'hard'].includes(q.difficulty)) {
          errors.push(`Question ${index + 1}: difficulty must be one of: easy, medium, hard`);
        }
        if (!q.category || typeof q.category !== 'string') {
          errors.push(`Question ${index + 1}: category is required`);
        }
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

// Example JSON structure for reference
export const exampleLessonJSON = {
  title: "Introduction to Economic and Political Systems",
  overview: "This lesson provides a foundational understanding of economic and political systems, explaining their core structures and how they shape society. By examining capitalism, socialism, democracy, authoritarianism, and the interplay between these systems, students will grasp how power is distributed, resources are managed, and societal order is maintained.",
  learning_objectives: [
    {
      id: "obj1",
      description: "Understand foundational principles in economic and political theory",
      category: "knowledge"
    },
    {
      id: "obj2", 
      description: "Analyze the impact of economic and political systems on societal structures and individual freedoms",
      category: "analysis"
    },
    {
      id: "obj3",
      description: "Recognize the role of media in supporting and reinforcing power dynamics",
      category: "evaluation"
    }
  ],
  duration_minutes: 45,
  xp_reward: 150,
  difficulty_level: "intermediate",
  prerequisites: [
    "Basic understanding of social structures",
    "Familiarity with current events"
  ],
  sections: [
    {
      id: "intro",
      title: "Introduction to Economic and Political Systems",
      content: "Economic and political systems define how societies function at their most basic levels, shaping laws, policies, and everyday life. These systems influence who has power, how resources are distributed, and how social order is maintained.",
      subsections: [
        {
          id: "economic-systems",
          title: "Economic Systems",
          content: "At their core, economic systems govern the production, distribution, and consumption of goods and services. They establish who owns resources, who can access them, and under what conditions.",
          examples: [
            {
              title: "Resource Control",
              description: "Economic systems answer critical questions about wealth and resources: Who controls them? Who benefits? And at what cost?"
            }
          ]
        },
        {
          id: "political-systems",
          title: "Political Systems", 
          content: "Political systems determine how decisions are made, who has authority, and how laws are enforced. They set the rules for governance, establishing who holds power, how it is achieved, and how society's norms and policies are shaped.",
          examples: [
            {
              title: "Power Distribution",
              description: "Together, economic and political systems set the framework for society. They influence everything from job opportunities to social justice, shaping the very fabric of everyday life."
            }
          ]
        }
      ]
    },
    {
      id: "economic-types",
      title: "Types of Economic Systems",
      content: "Understanding different economic systems helps us see the trade-offs societies make regarding wealth distribution, innovation, and social welfare. Each economic model has unique approaches to ownership, wealth, and social equity.",
      subsections: [
        {
          id: "capitalism",
          title: "Capitalism",
          content: "Capitalism is characterized by private ownership of resources and businesses, with profit as the primary driver. Individuals and companies own the means of production, and markets are largely free from government intervention, allowing for competition and innovation.",
          examples: [
            {
              title: "Market Dynamics",
              description: "In capitalist societies, private companies produce goods and services, and prices are determined by supply and demand. Wealthier individuals or corporations may have greater influence over market dynamics, reinforcing social and economic hierarchies."
            }
          ]
        },
        {
          id: "socialism",
          title: "Socialism",
          content: "Socialism promotes collective ownership of resources and aims to reduce inequality by redistributing wealth. In a socialist economy, the government or community owns major resources and industries, theoretically ensuring that everyone benefits from society's wealth.",
          examples: [
            {
              title: "Public Services",
              description: "In socialist societies, healthcare, education, and other essential services might be publicly funded, allowing equal access regardless of individual wealth. However, critics argue that without profit motives, there's less incentive for innovation and efficiency."
            }
          ]
        }
      ]
    }
  ],
  key_takeaways: [
    {
      id: "kt1",
      title: "System Interdependence",
      description: "Economic and political systems are deeply interconnected and influence each other",
      importance: "high"
    },
    {
      id: "kt2",
      title: "Power Concentration",
      description: "Both systems can lead to power concentration in the hands of a few",
      importance: "high"
    },
    {
      id: "kt3",
      title: "Media's Role",
      description: "Media acts as a powerful intermediary in shaping public perception of these systems",
      importance: "medium"
    }
  ],
  quiz: {
    title: "Economic and Political Systems Quiz",
    description: "Test your understanding of economic and political systems and their interplay",
    questions: [
      {
        question: "What is the primary characteristic of capitalism?",
        options: [
          "Government control of all resources",
          "Private ownership of resources and businesses",
          "Equal distribution of wealth",
          "No market competition"
        ],
        correct_answer: 1,
        explanation: "Capitalism is characterized by private ownership of resources and businesses, with profit as the primary driver.",
        difficulty: "easy",
        category: "economic-systems"
      },
      {
        question: "How do economic and political systems interact?",
        options: [
          "They operate completely independently",
          "Economic interests often drive political decisions",
          "Political systems have no impact on economics",
          "They only interact during elections"
        ],
        correct_answer: 1,
        explanation: "Economic interests often drive political decisions, and political power shapes economic outcomes, creating interdependence.",
        difficulty: "medium",
        category: "system-interaction"
      },
      {
        question: "What role does media play in these systems?",
        options: [
          "No significant role",
          "Acts as a neutral observer",
          "Controls information flow and shapes public perception",
          "Only reports on economic news"
        ],
        correct_answer: 2,
        explanation: "Media acts as a powerful intermediary, often aligning with elite interests to shape public perception and control information flow.",
        difficulty: "hard",
        category: "media-role"
      }
    ],
    passing_score: 70,
    xp_reward: 50,
    time_limit_minutes: 20
  }
}; 