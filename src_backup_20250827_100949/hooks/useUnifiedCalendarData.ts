import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UniEvent {
  date: string; // ISO date (YYYY-MM-DD)
  title: string;
  time?: string;
  people?: string[];
  type?: 'task' | 'habit' | 'lesson';
}

export function useUnifiedCalendarData() {
  const [events, setEvents] = useState<UniEvent[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        // Tasks (due_at)
        const tasksRes = await supabase
          .from('tasks')
          .select('title, due_at, scheduled_at, deadline_at, due_date, created_at');
        const tasks: UniEvent[] = (tasksRes.data || [])
          .map((t: any) => ({
            title: t.title,
            dt: t.due_at || t.scheduled_at || t.deadline_at || t.due_date || t.created_at || null,
          }))
          .filter((t: any) => t.dt)
          .map((t: any) => {
            const d = new Date(t.dt);
            return {
              date: d.toISOString().slice(0, 10),
              time: d.toTimeString().slice(0, 5),
              title: t.title,
              type: 'task',
            } as UniEvent;
          })
          .sort((a: any, b: any) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));

        // Skip habits - now handled directly by LearningCalendar component
        const habits: UniEvent[] = [];

        // Lessons scheduled (if table exists)
        let lessons: UniEvent[] = [];
        try {
          const lessonsRes = await supabase.from('lessons').select('title,scheduled_at').order('scheduled_at', { ascending: true });
          lessons = (lessonsRes.data || [])
            .filter((l: any) => l?.scheduled_at)
            .map((l: any) => {
              const d = new Date(l.scheduled_at);
              return {
                date: d.toISOString().slice(0, 10),
                time: d.toTimeString().slice(0, 5),
                title: l.title,
                type: 'lesson',
              } as UniEvent;
            });
        } catch (_) {
          // silently ignore if lessons not present
        }

        const merged = [...tasks, ...habits, ...lessons].sort((a, b) => a.date.localeCompare(b.date));
        if (mounted) setEvents(merged);
      } catch (e) {
        console.log('Unified calendar load error:', e);
      }
    };
    load();

    // Optionally add realtime on these tables
    try {
      const channel = supabase.channel('calendar-sync');
      channel
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => load())
        .subscribe();
      return () => {
        mounted = false;
        supabase.removeChannel(channel);
      };
    } catch (_) {
      return () => {
        mounted = false;
      };
    }
  }, []);

  const grouped = useMemo(() => events, [events]);
  return { events: grouped };
}
