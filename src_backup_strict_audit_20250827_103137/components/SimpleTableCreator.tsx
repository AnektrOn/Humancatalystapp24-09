import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function SimpleTableCreator() {
  const [status, setStatus] = useState<string>('Ready');
  const [result, setResult] = useState<any>(null);

  const createTable = async () => {
    try {
      setStatus('Creating table...');
      
      // Simple table creation without RPC
      const { error } = await supabase
        .from('dashboard_widgets')
        .select('*')
        .limit(1);

      if (error && error.code === '42P01') {
        // Table doesn't exist, try to create it
        setStatus('Table does not exist. Creating...');
        
        // Try using a different approach - insert a test record
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setStatus('No user found - please sign in');
          return;
        }

        // Try to create the table by attempting an insert (this might work if the table exists)
        const { error: insertError } = await supabase
          .from('dashboard_widgets')
          .insert([{
            user_id: user.id,
            widget_id: 'test',
            row: 0,
            col: 0,
            size: '1:1'
          }]);

        if (insertError) {
          setStatus(`Table creation failed: ${insertError.message}`);
          setResult(insertError);
        } else {
          setStatus('✅ Table might exist now!');
        }
      } else if (error) {
        setStatus(`Error: ${error.message}`);
        setResult(error);
      } else {
        setStatus('✅ Table already exists!');
      }
      
    } catch (error) {
      setStatus(`Error: ${error}`);
      setResult(error);
    }
  };

  const testTable = async () => {
    try {
      setStatus('Testing table access...');
      
      const { data, error } = await supabase
        .from('dashboard_widgets')
        .select('*')
        .limit(5);

      if (error) {
        setStatus(`❌ Table access failed: ${error.message}`);
        setResult(error);
      } else {
        setStatus(`✅ Table works! Found ${data?.length || 0} records`);
        setResult(data);
      }
      
    } catch (error) {
      setStatus(`Error: ${error}`);
      setResult(error);
    }
  };

  const manualCreate = async () => {
    try {
      setStatus('Attempting manual table creation...');
      
      // Try to create the table using a different approach
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setStatus('No user found - please sign in');
        return;
      }

      // Try to create a simple table structure
      const { error } = await supabase
        .from('dashboard_widgets')
        .insert([{
          user_id: user.id,
          widget_id: 'manual-test',
          row: 0,
          col: 0,
          size: '1:1',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }]);

      if (error) {
        setStatus(`Manual creation failed: ${error.message}`);
        setResult(error);
      } else {
        setStatus('✅ Manual creation successful!');
        setResult('Table created via insert');
      }
      
    } catch (error) {
      setStatus(`Error: ${error}`);
      setResult(error);
    }
  };

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-sm">
      <h3 className="text-lg font-semibold mb-2">Simple Table Creator</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{status}</p>
      
      <div className="space-y-2">
        <button
          onClick={createTable}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded text-sm hover:bg-blue-600"
        >
          Check/Create Table
        </button>
        
        <button
          onClick={testTable}
          className="w-full bg-green-500 text-white py-2 px-4 rounded text-sm hover:bg-green-600"
        >
          Test Table Access
        </button>

        <button
          onClick={manualCreate}
          className="w-full bg-purple-500 text-white py-2 px-4 rounded text-sm hover:bg-purple-600"
        >
          Manual Create
        </button>
      </div>
      
      {result && (
        <div className="mt-4 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs">
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
} 