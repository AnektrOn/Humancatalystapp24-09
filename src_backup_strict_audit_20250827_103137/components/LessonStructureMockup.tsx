import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Target, 
  Clock, 
  Star, 
  CheckCircle, 
  ArrowRight,
  ArrowLeft,
  Bookmark,
  Volume2,
  Maximize
} from 'lucide-react';

const LessonStructureMockup: React.FC = () => {
  const [currentSection, setCurrentSection] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);

  const lessonData = {
    title: "Understanding Personal Boundaries",
    metadata: {
      duration_minutes: 30,
      xp_reward: 80,
      difficulty: "intermediate",
      tags: ["boundaries", "relationships", "communication"]
    },
    sections: [
      {
        id: "intro",
        title: "Introduction",
        type: "overview",
        content: {
          heading: "Understanding Personal Boundaries",
          description: "Personal boundaries are the limits and rules we set for ourselves within relationships.",
          objectives: [
            "Define what personal boundaries are",
            "Identify different types of boundaries",
            "Understand why boundaries matter",
            "Learn how to set healthy boundaries"
          ]
        }
      },
      {
        id: "types",
        title: "Types of Boundaries",
        type: "content",
        content: {
          heading: "What Are Personal Boundaries?",
          categories: [
            {
              title: "Physical boundaries",
              description: "Your personal space and touch preferences"
            },
            {
              title: "Emotional boundaries", 
              description: "How you allow others to treat your feelings"
            },
            {
              title: "Mental boundaries",
              description: "Your thoughts, values, and opinions"
            }
          ]
        }
      },
      {
        id: "how_to",
        title: "How to Set Healthy Boundaries",
        type: "practical",
        content: {
          heading: "Step-by-Step Guide",
          steps: [
            {
              step: 1,
              title: "Identify Your Needs",
              questions: [
                "What makes me feel uncomfortable?",
                "What do I need to feel safe and respected?"
              ]
            },
            {
              step: 2,
              title: "Communicate Clearly",
              examples: [
                "\"I need some time to think about this\"",
                "\"I'm not comfortable with that\""
              ]
            }
          ]
        }
      }
    ]
  };

  const totalSections = lessonData.sections.length;
  const currentSectionData = lessonData.sections[currentSection];

  const renderSectionContent = () => {
    const section = currentSectionData;
    
    switch (section.type) {
      case 'overview':
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">{section.content.heading}</h1>
            <p className="text-lg text-gray-700">{section.content.description}</p>
            
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-800">
                  <Target className="h-5 w-5" />
                  Learning Objectives
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {section.content.objectives.map((objective, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                      <span className="text-blue-700">{objective}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        );

      case 'content':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">{section.content.heading}</h2>
            
            <div className="grid gap-4">
              {section.content.categories.map((category, i) => (
                <Card key={i} className="border-l-4 border-l-blue-500">
                  <CardHeader>
                    <CardTitle className="text-lg">{category.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{category.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'practical':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">{section.content.heading}</h2>
            
            <div className="space-y-6">
              {section.content.steps.map((step, i) => (
                <Card key={i} className="border-l-4 border-l-green-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-green-500 text-white rounded-full text-sm font-bold">
                        {step.step}
                      </div>
                      {step.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {step.questions && (
                      <div className="space-y-3">
                        <h4 className="font-semibold text-gray-800">Reflection Questions:</h4>
                        {step.questions.map((question, j) => (
                          <div key={j} className="p-3 bg-green-50 rounded-lg border border-green-200">
                            <span className="text-green-800">{question}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {step.examples && (
                      <div className="space-y-3">
                        <h4 className="font-semibold text-gray-800">Example Phrases:</h4>
                        {step.examples.map((example, j) => (
                          <div key={j} className="p-3 bg-green-50 rounded-lg border border-green-200">
                            <span className="text-green-800 font-mono">{example}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      default:
        return <div>Content not available</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">{lessonData.title}</h1>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {lessonData.metadata.duration_minutes} min
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4" />
                    {lessonData.metadata.xp_reward} XP
                  </span>
                  <Badge variant="secondary">{lessonData.metadata.difficulty}</Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={isBookmarked ? 'text-blue-600' : ''}
              >
                <Bookmark className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAudioEnabled(!isAudioEnabled)}
                className={isAudioEnabled ? 'text-blue-600' : ''}
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Maximize className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-gray-600">
              Progress: {Math.round((currentSection / totalSections) * 100)}%
            </span>
            <Progress 
              value={(currentSection / totalSections) * 100} 
              className="w-64" 
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card className="sticky top-32">
              <CardHeader>
                <CardTitle className="text-lg">Lesson Sections</CardTitle>
              </CardHeader>
              <CardContent>
                <nav className="space-y-2">
                  {lessonData.sections.map((section, index) => (
                    <button
                      key={section.id}
                      onClick={() => setCurrentSection(index)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        currentSection === index
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{section.title}</span>
                        {index < currentSection && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                    </button>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">{currentSectionData.title}</CardTitle>
                    <p className="text-gray-600 mt-1">
                      Section {currentSection + 1} of {totalSections}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
                      disabled={currentSection === 0}
                    >
                      <ArrowLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentSection(Math.min(totalSections - 1, currentSection + 1))}
                      disabled={currentSection === totalSections - 1}
                    >
                      Next
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {renderSectionContent()}
              </CardContent>
            </Card>

            {/* Interactive Elements */}
            <Card className="mt-6 border-l-4 border-l-yellow-500">
              <CardHeader>
                <CardTitle className="text-yellow-800">Interactive Elements</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="reflection" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="reflection">Reflection</TabsTrigger>
                    <TabsTrigger value="assessment">Assessment</TabsTrigger>
                    <TabsTrigger value="practice">Practice</TabsTrigger>
                  </TabsList>
                  <TabsContent value="reflection" className="space-y-3">
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <p className="text-yellow-800">
                        Think about a time when you felt your boundaries were crossed. How did it make you feel?
                      </p>
                    </div>
                  </TabsContent>
                  <TabsContent value="assessment" className="space-y-3">
                    <div className="space-y-3">
                      <div className="p-3 bg-yellow-50 rounded-lg">
                        <p className="text-yellow-800">Which type of boundary do you most identify with?</p>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded-lg">
                        <p className="text-yellow-800">What signs do you notice in your own behavior?</p>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="practice" className="space-y-3">
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <p className="text-yellow-800">
                        Write down three boundary-setting phrases you can use this week
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Resources */}
            {currentSection === totalSections - 1 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Additional Resources</CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="reading" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="reading">Further Reading</TabsTrigger>
                      <TabsTrigger value="tools">Tools & Templates</TabsTrigger>
                    </TabsList>
                    <TabsContent value="reading" className="space-y-3">
                      <h4 className="font-semibold">Books on Boundaries</h4>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        <li>Boundaries by Henry Cloud and John Townsend</li>
                        <li>The Art of Setting Boundaries by Anne Katherine</li>
                      </ul>
                    </TabsContent>
                    <TabsContent value="tools" className="space-y-3">
                      <h4 className="font-semibold">Boundary-Setting Tools</h4>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        <li>Boundary-setting worksheet</li>
                        <li>Communication templates</li>
                        <li>Self-assessment quiz</li>
                      </ul>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonStructureMockup; 