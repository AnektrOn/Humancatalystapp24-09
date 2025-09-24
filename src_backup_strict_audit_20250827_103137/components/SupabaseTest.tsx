import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DashboardDataService } from '@/services/dashboardDataService';

export function SupabaseTest() {
  const [status, setStatus] = useState<string>('Testing connection...');
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    async function testConnection() {
      try {
        setStatus('Testing basic connection...');
        
        // Test basic connection
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .limit(1);

        if (profileError) {
          setError(`Connection error: ${profileError.message}`);
          setStatus('Connection failed');
          return;
        }

        setStatus('✅ Supabase connection successful!');
        setData(profileData);

        // Test auth
        const { data: authData, error: authError } = await supabase.auth.getSession();
        if (authError) {
          console.log('⚠️  Auth test failed:', authError.message);
        } else {
          console.log('✅ Auth connection successful');
        }

        // Test data service
        setStatus('Testing data service...');
        const announcements = await DashboardDataService.getAnnouncements(1);
        console.log('Announcements:', announcements);

      } catch (err) {
        setError(`Unexpected error: ${err}`);
        setStatus('Connection failed');
      }
    }

    testConnection();
  }, []);

  return (
    <div className="fixed top-4 left-4 z-50 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-sm">
      <h3 className="text-lg font-semibold mb-2">Supabase Connection Test</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{status}</p>
      {error && (
        <div className="text-red-600 text-sm bg-red-50 dark:bg-red-900/20 p-2 rounded">
          {error}
        </div>
      )}
      {data && (
        <div className="text-green-600 text-sm bg-green-50 dark:bg-green-900/20 p-2 rounded">
          Data loaded: {data.length} records
        </div>
      )}
    </div>
  );
} 