import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Brain, 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  Sparkles,
  BookOpen,
  Target,
  Zap,
  Lightbulb,
  Clock,
  Star,
  ArrowRight,
  Mic,
  MicOff,
  Settings,
  Download,
  Share2
} from 'lucide-react';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type: 'text' | 'recommendation' | 'suggestion';
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  type: 'course' | 'habit' | 'resource' | 'goal';
  confidence: number;
  reason: string;
}

const mockRecommendations: Recommendation[] = [
  {
    id: '1',
    title: 'Complete the Habit Formation Course',
    description: 'Based on your recent activity, you might benefit from structured habit building.',
    type: 'course',
    confidence: 0.92,
    reason: 'You\'ve been tracking habits inconsistently'
  },
  {
    id: '2',
    title: 'Set a Daily Learning Goal',
    description: 'Establish a consistent 30-minute daily learning routine.',
    type: 'habit',
    confidence: 0.88,
    reason: 'Your learning sessions are irregular'
  },
  {
    id: '3',
    title: 'Try the Pomodoro Technique',
    description: 'Use focused 25-minute work sessions to improve concentration.',
    type: 'resource',
    confidence: 0.85,
    reason: 'You often get distracted during study sessions'
  }
];

const quickPrompts = [
  "Help me create a study schedule",
  "What habits should I focus on?",
  "Recommend learning resources",
  "How can I improve my productivity?",
  "Analyze my progress",
  "Set SMART goals for me"
];

export default function AI() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Hello! I'm Veilkeeper AI, your personal learning assistant. I'm here to help you optimize your learning journey, build better habits, and achieve your goals. How can I assist you today?",
      sender: 'ai',
      timestamp: new Date(),
      type: 'text'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: generateAIResponse(inputValue),
        sender: 'ai',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const generateAIResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes('schedule') || input.includes('plan')) {
      return "I'd be happy to help you create a study schedule! Based on your learning patterns, I recommend dedicating 30-45 minutes daily to focused learning sessions. Would you like me to create a personalized schedule for you?";
    } else if (input.includes('habit') || input.includes('routine')) {
      return "Great question! Building consistent habits is key to long-term success. I notice you're most productive in the morning. Consider starting with a 10-minute daily learning habit and gradually increasing it. What specific area would you like to focus on?";
    } else if (input.includes('productivity') || input.includes('focus')) {
      return "To improve your productivity, I recommend the Pomodoro Technique (25-minute focused sessions), eliminating distractions, and setting clear daily goals. Would you like me to suggest specific techniques based on your learning style?";
    } else if (input.includes('goal') || input.includes('target')) {
      return "Setting SMART goals is essential for progress. Let me help you create specific, measurable, achievable, relevant, and time-bound goals. What would you like to achieve in the next 30 days?";
    } else {
      return "That's an interesting question! I'm here to help you optimize your learning journey. Could you tell me more about what specific aspect you'd like to improve or what challenges you're facing?";
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputValue(prompt);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Brain className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Veilkeeper AI</h1>
        </div>
        <p className="text-muted-foreground">
          Your intelligent learning assistant powered by advanced AI to help you optimize your learning journey.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-primary" />
                  <CardTitle>AI Assistant</CardTitle>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Online
                  </Badge>
                </div>
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
              <CardDescription>
                Ask me anything about learning, habits, productivity, or your progress.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-full p-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.sender === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {message.sender === 'ai' && (
                            <Bot className="h-4 w-4 mt-0.5 text-primary" />
                          )}
                          <div>
                            <p className="text-sm">{message.content}</p>
                            <p className="text-xs opacity-70 mt-1">
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <Bot className="h-4 w-4 text-primary" />
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div ref={messagesEndRef} />
              </ScrollArea>
            </CardContent>

            {/* Input Area */}
            <div className="border-t p-4">
              <div className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask Veilkeeper AI anything..."
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsListening(!isListening)}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button onClick={handleSendMessage} disabled={!inputValue.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Quick Prompts */}
              <div className="mt-3">
                <p className="text-xs text-muted-foreground mb-2">Quick prompts:</p>
                <div className="flex flex-wrap gap-2">
                  {quickPrompts.map((prompt) => (
                    <Button
                      key={prompt}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickPrompt(prompt)}
                      className="text-xs"
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Recommendations Sidebar */}
        <div className="space-y-6">
          {/* AI Recommendations */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <CardTitle>AI Recommendations</CardTitle>
              </div>
              <CardDescription>
                Personalized suggestions based on your learning patterns
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockRecommendations.map((rec) => (
                <div key={rec.id} className="p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {rec.type === 'course' && <BookOpen className="h-4 w-4 text-blue-500" />}
                      {rec.type === 'habit' && <Target className="h-4 w-4 text-green-500" />}
                      {rec.type === 'resource' && <Lightbulb className="h-4 w-4 text-yellow-500" />}
                      <h4 className="font-medium text-sm">{rec.title}</h4>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {Math.round(rec.confidence * 100)}%
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{rec.description}</p>
                  <p className="text-xs text-primary font-medium">Why: {rec.reason}</p>
                  <Button size="sm" className="w-full mt-2">
                    <ArrowRight className="h-3 w-3 mr-1" />
                    Explore
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* AI Features */}
          <Card>
            <CardHeader>
              <CardTitle>AI Features</CardTitle>
              <CardDescription>
                Advanced AI-powered tools to enhance your learning
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Smart Quizzes</span>
                </div>
                <Badge variant="secondary">New</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Progress Prediction</span>
                </div>
                <Badge variant="secondary">Beta</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Content Summarization</span>
                </div>
                <Badge variant="secondary">Pro</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Usage Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Conversations</span>
                <span className="font-medium">47</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Recommendations</span>
                <span className="font-medium">23</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">XP Earned</span>
                <span className="font-medium text-primary">+150</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 