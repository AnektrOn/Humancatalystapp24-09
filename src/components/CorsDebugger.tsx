import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';

interface TestResult {
  test: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: any;
}

const CorsDebugger: React.FC = () => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (test: string, status: 'success' | 'error' | 'warning', message: string, details?: any) => {
    setResults(prev => [...prev, { test, status, message, details }]);
  };

  const runDiagnostics = async () => {
    setLoading(true);
    setResults([]);

    try {
      // Test 1: Basic Supabase connection
      addResult('Basic Connection', 'warning', 'Testing basic Supabase connection...');
      
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) {
        addResult('Authentication', 'error', `Auth error: ${authError.message}`, authError);
      } else if (!user) {
        addResult('Authentication', 'warning', 'No user logged in - some tests may fail');
      } else {
        addResult('Authentication', 'success', `User authenticated: ${user.id}`);
      }

      // Test 2: Direct fetch to Supabase REST API
      addResult('Direct API Call', 'warning', 'Testing direct API call...');
      
      try {
        const response = await fetch('https://isxubfqqyfhycfdaceem.supabase.co/rest/v1/courses_metadata?select=course_id&limit=1', {
          method: 'GET',
          headers: {
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g',
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          addResult('Direct API Call', 'success', `API call successful: ${data.length} records`, data);
        } else {
          addResult('Direct API Call', 'error', `API call failed: ${response.status} ${response.statusText}`);
        }
      } catch (err) {
        addResult('Direct API Call', 'error', `API call error: ${err instanceof Error ? err.message : 'Unknown error'}`, err);
      }

      // Test 3: Supabase client query
      addResult('Supabase Client', 'warning', 'Testing Supabase client query...');
      
      try {
        const { data, error } = await supabase
          .from('courses_metadata')
          .select('course_id, course_title')
          .limit(1);

        if (error) {
          addResult('Supabase Client', 'error', `Client query error: ${error.message}`, error);
        } else {
          addResult('Supabase Client', 'success', `Client query successful: ${data?.length || 0} records`, data);
        }
      } catch (err) {
        addResult('Supabase Client', 'error', `Client query exception: ${err instanceof Error ? err.message : 'Unknown error'}`, err);
      }

      // Test 4: Profiles table access (the problematic one)
      addResult('Profiles Table', 'warning', 'Testing profiles table access...');
      
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, username')
          .limit(1);

        if (error) {
          addResult('Profiles Table', 'error', `Profiles query error: ${error.message}`, error);
        } else {
          addResult('Profiles Table', 'success', `Profiles query successful: ${data?.length || 0} records`, data);
        }
      } catch (err) {
        addResult('Profiles Table', 'error', `Profiles query exception: ${err instanceof Error ? err.message : 'Unknown error'}`, err);
      }

      // Test 5: Check browser environment
      addResult('Browser Environment', 'warning', 'Checking browser environment...');
      
      const userAgent = navigator.userAgent;
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const protocol = window.location.protocol;
      
      addResult('Browser Environment', 'success', 
        `Browser: ${userAgent.includes('Chrome') ? 'Chrome' : userAgent.includes('Firefox') ? 'Firefox' : 'Other'}, 
         Localhost: ${isLocalhost}, 
         Protocol: ${protocol}`);

    } catch (err) {
      addResult('Diagnostics', 'error', `Diagnostics failed: ${err instanceof Error ? err.message : 'Unknown error'}`, err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🔧 CORS Debugger
          <Badge variant="outline">Diagnostic Tool</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <Button 
            onClick={runDiagnostics} 
            disabled={loading}
            className="flex-1"
          >
            {loading ? 'Running Diagnostics...' : 'Run CORS Diagnostics'}
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setResults([])}
            disabled={loading}
          >
            Clear Results
          </Button>
        </div>

        {results.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Diagnostic Results:</h3>
            {results.map((result, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={getStatusColor(result.status)}>
                    {result.status.toUpperCase()}
                  </Badge>
                  <span className="font-medium">{result.test}</span>
                </div>
                <p className="text-sm text-gray-700 mb-2">{result.message}</p>
                {result.details && (
                  <details className="text-xs">
                    <summary className="cursor-pointer text-gray-500 hover:text-gray-700">
                      View Details
                    </summary>
                    <pre className="mt-2 p-2 bg-gray-50 rounded text-xs overflow-auto">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2">CORS Troubleshooting Steps:</h4>
          <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
            <li>Check your Supabase Dashboard → Settings → API → CORS Origins</li>
            <li>Add your domain (localhost:3000, your-domain.com) to allowed origins</li>
            <li>Ensure RLS policies allow authenticated users to access data</li>
            <li>Check browser console for specific CORS error details</li>
            <li>Verify your Supabase project URL and anon key are correct</li>
            <li>Try running the SQL script: fix_supabase_cors.sql</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
};

export default CorsDebugger;
