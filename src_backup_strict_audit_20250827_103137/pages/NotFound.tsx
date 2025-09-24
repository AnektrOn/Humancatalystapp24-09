import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Search, 
  ArrowLeft, 
  BookOpen, 
  Target, 
  Users, 
  Trophy,
  Brain,
  Settings
} from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  const quickLinks = [
    { name: "Dashboard", href: "/", icon: Home, description: "Return to your main dashboard" },
    { name: "Courses", href: "/courses", icon: BookOpen, description: "Browse available courses" },
    { name: "Habits", href: "/habits", icon: Target, description: "Track your habits and goals" },
    { name: "Social", href: "/social", icon: Users, description: "Connect with other learners" },
    { name: "Leaderboard", href: "/leaderboard", icon: Trophy, description: "See top performers" },
    { name: "AI Assistant", href: "/ai", icon: Brain, description: "Get help from Veilkeeper AI" },
    { name: "Settings", href: "/settings", icon: Settings, description: "Manage your account" },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mb-6">
            <h1 className="text-8xl font-bold text-primary mb-4">404</h1>
            <h2 className="text-3xl font-semibold mb-4">Page Not Found</h2>
            <p className="text-xl text-muted-foreground mb-6">
              The page you're looking for doesn't exist or has been moved.
            </p>
            <p className="text-sm text-muted-foreground">
              Attempted to access: <code className="bg-muted px-2 py-1 rounded">{location.pathname}</code>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link to="/">
                <Home className="h-4 w-4 mr-2" />
                Go to Dashboard
              </Link>
            </Button>
            <Button variant="outline" size="lg" onClick={() => window.history.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Quick Navigation
            </CardTitle>
            <CardDescription>
              Here are some popular pages you might be looking for:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quickLinks.map((link) => (
                <Link key={link.name} to={link.href}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <link.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{link.name}</h3>
                          <p className="text-sm text-muted-foreground">{link.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
            <CardDescription>
              If you're having trouble finding what you're looking for, here are some options:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Use the Navigation</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Use the main navigation menu at the top of the page to browse different sections.
                </p>
                <Button variant="outline" size="sm">
                  <Search className="h-4 w-4 mr-2" />
                  Explore Sections
                </Button>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Ask AI Assistant</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Get help from our AI assistant to find what you're looking for.
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/ai">
                    <Brain className="h-4 w-4 mr-2" />
                    Chat with AI
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NotFound;
