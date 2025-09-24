import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

const SupabaseTest: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<string>('Testing...');
  const [testResults, setTestResults] = useState<any[]>([]);

  useEffect(() => {
    testSupabaseConnection();
  }, []);

  const testSupabaseConnection = async () => {
    const results: any[] = [];
    
    try {
      // Test 0: URL reachability
      setConnectionStatus('Testing URL reachability...');
      const response = await fetch('https://isxubfqqyfhycfdaceem.supabase.co/rest/v1/', {
        method: 'GET',
        headers: {
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g'
        }
      });
      
      if (response.ok) {
        results.push({ test: 'URL Reachability', status: 'SUCCESS', statusCode: response.status });
      } else {
        results.push({ test: 'URL Reachability', status: 'FAILED', statusCode: response.status, error: response.statusText });
      }
    } catch (err) {
      results.push({ test: 'URL Reachability', status: 'ERROR', error: err.message, type: err.constructor.name });
    }
    
    try {
      // Test 1: Basic connection
      setConnectionStatus('Testing basic connection...');
      const { data, error } = await supabase
        .from('courses_metadata')
        .select('course_id, course_title')
        .limit(1);
      
      if (error) {
        results.push({ test: 'Basic Connection', status: 'FAILED', error: error.message, code: error.code });
      } else {
        results.push({ test: 'Basic Connection', status: 'SUCCESS', data: data?.length || 0 });
      }
    } catch (err) {
      results.push({ test: 'Basic Connection', status: 'ERROR', error: err.message, type: err.constructor.name });
    }

    try {
      // Test 2: Course structure
      setConnectionStatus('Testing course structure...');
      const { data, error } = await supabase
        .from('course_structure')
        .select('course_id, chapter_count')
        .limit(1);
      
      if (error) {
        results.push({ test: 'Course Structure', status: 'FAILED', error: error.message });
      } else {
        results.push({ test: 'Course Structure', status: 'SUCCESS', data: data?.length || 0 });
      }
    } catch (err) {
      results.push({ test: 'Course Structure', status: 'ERROR', error: err.message });
    }

    try {
      // Test 3: Course content
      setConnectionStatus('Testing course content...');
      const { data, error } = await supabase
        .from('course_content')
        .select('lesson_id, lesson_title')
        .limit(1);
      
      if (error) {
        results.push({ test: 'Course Content', status: 'FAILED', error: error.message });
      } else {
        results.push({ test: 'Course Content', status: 'SUCCESS', data: data?.length || 0 });
      }
    } catch (err) {
      results.push({ test: 'Course Content', status: 'ERROR', error: err.message });
    }

    setTestResults(results);
    setConnectionStatus('Test completed');
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md border-2 border-red-500">
      <h2 className="text-2xl font-bold mb-4 text-red-600">🔧 Supabase Connection Test</h2>
      
      <div className="mb-4">
        <p className="text-lg font-semibold">Status: {connectionStatus}</p>
      </div>

      <div className="space-y-2">
        {testResults.map((result, index) => (
          <div key={index} className={`p-3 rounded ${
            result.status === 'SUCCESS' ? 'bg-green-100 text-green-800' :
            result.status === 'FAILED' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            <div className="font-semibold">{result.test}: {result.status}</div>
            {result.error && <div className="text-sm mt-1">Error: {result.error}</div>}
            {result.data !== undefined && <div className="text-sm mt-1">Data: {result.data}</div>}
          </div>
        ))}
      </div>

      <button 
        onClick={testSupabaseConnection}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Run Test Again
      </button>
    </div>
  );
};

export default SupabaseTest;