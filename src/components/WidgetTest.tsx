import React, { useState } from 'react';
import { WidgetService } from '@/services/widgetService';
import { supabase } from '@/integrations/supabase/client';

export function WidgetTest() {
  const [status, setStatus] = useState<string>('Ready to test');
  const [result, setResult] = useState<any>(null);

  const createDashboardWidgetsTable = async () => {
    try {
      setStatus('Creating dashboard_widgets table...');
      
      // Create the table using SQL
      const { error } = await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS dashboard_widgets (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
            widget_id TEXT NOT NULL,
            row INTEGER NOT NULL,
            col INTEGER NOT NULL,
            size TEXT NOT NULL,
            img TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      });

      if (error) {
        console.error('Table creation error:', error);
        setStatus(`Table creation failed: ${error.message}`);
        return;
      }

      // Create indexes
      const { error: indexError } = await supabase.rpc('exec_sql', {
        sql: `
          CREATE INDEX IF NOT EXISTS idx_dashboard_widgets_user_id ON dashboard_widgets(user_id);
          CREATE INDEX IF NOT EXISTS idx_dashboard_widgets_position ON dashboard_widgets(user_id, row, col);
        `
      });

      if (indexError) {
        console.error('Index creation error:', indexError);
      }

      // Enable RLS
      const { error: rlsError } = await supabase.rpc('exec_sql', {
        sql: `ALTER TABLE dashboard_widgets ENABLE ROW LEVEL SECURITY;`
      });

      if (rlsError) {
        console.error('RLS error:', rlsError);
      }

      // Create RLS policies
      const policies = [
        `CREATE POLICY "Users can view their own widgets" ON dashboard_widgets FOR SELECT USING (auth.uid() = user_id);`,
        `CREATE POLICY "Users can insert their own widgets" ON dashboard_widgets FOR INSERT WITH CHECK (auth.uid() = user_id);`,
        `CREATE POLICY "Users can update their own widgets" ON dashboard_widgets FOR UPDATE USING (auth.uid() = user_id);`,
        `CREATE POLICY "Users can delete their own widgets" ON dashboard_widgets FOR DELETE USING (auth.uid() = user_id);`
      ];

      for (const policy of policies) {
        const { error: policyError } = await supabase.rpc('exec_sql', { sql: policy });
        if (policyError) {
          console.error('Policy creation error:', policyError);
        }
      }

      setStatus('✅ dashboard_widgets table created successfully!');
      
      // Test inserting a widget
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error: insertError } = await supabase
          .from('dashboard_widgets')
          .insert([{
            user_id: user.id,
            widget_id: 'xp-level',
            row: 0,
            col: 0,
            size: '1:1'
          }])
          .select();

        if (insertError) {
          setStatus(`Insert test failed: ${insertError.message}`);
        } else {
          setStatus('✅ Widget inserted successfully!');
          setResult(data);
        }
      } else {
        setStatus('No user found - please sign in');
      }
      
    } catch (error) {
      setStatus(`Error: ${error}`);
    }
  };

  const testWidgetService = async () => {
    try {
      setStatus('Testing WidgetService...');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setStatus('No user found - please sign in');
        return;
      }

      // Test adding a widget
      const newWidget = await WidgetService.addWidget({
        user_id: user.id,
        widget_id: 'streak',
        row: 1,
        col: 1,
        size: '2:2'
      });

      if (newWidget) {
        setStatus('✅ WidgetService.addWidget() successful!');
        setResult(newWidget);
      } else {
        setStatus('❌ WidgetService.addWidget() failed');
      }
      
    } catch (error) {
      setStatus(`WidgetService error: ${error}`);
    }
  };

  const testGetWidgets = async () => {
    try {
      setStatus('Testing getWidgets...');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setStatus('No user found - please sign in');
        return;
      }

      const widgets = await WidgetService.getUserWidgets(user.id);
      setStatus(`✅ Found ${widgets.length} widgets`);
      setResult(widgets);
      
    } catch (error) {
      setStatus(`GetWidgets error: ${error}`);
    }
  };

  const clearAllWidgets = async () => {
    try {
      setStatus('Clearing all widgets...');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setStatus('No user found - please sign in');
        return;
      }

      const success = await WidgetService.deleteAllUserWidgets(user.id);
      if (success) {
        setStatus('✅ All widgets cleared!');
        setResult([]);
      } else {
        setStatus('❌ Failed to clear widgets');
      }
      
    } catch (error) {
      setStatus(`Clear error: ${error}`);
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-sm">
      <h3 className="text-lg font-semibold mb-2">Widget System Test</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{status}</p>
      
      <div className="space-y-2">
        <button
          onClick={createDashboardWidgetsTable}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded text-sm hover:bg-blue-600"
        >
          Create Table
        </button>
        
        <button
          onClick={testWidgetService}
          className="w-full bg-green-500 text-white py-2 px-4 rounded text-sm hover:bg-green-600"
        >
          Test WidgetService
        </button>
        
        <button
          onClick={testGetWidgets}
          className="w-full bg-purple-500 text-white py-2 px-4 rounded text-sm hover:bg-purple-600"
        >
          Test Get Widgets
        </button>

        <button
          onClick={clearAllWidgets}
          className="w-full bg-red-500 text-white py-2 px-4 rounded text-sm hover:bg-red-600"
        >
          Clear All Widgets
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