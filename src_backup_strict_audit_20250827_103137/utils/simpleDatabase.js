// Simple Database Functions - Easy to understand for beginners!
// This file replaces all the complex TypeScript services

import { supabase } from '../integrations/supabase/client'

// ========================================
// USER DATA FUNCTIONS
// ========================================

/**
 * Get the current logged-in user
 */
export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      console.log('Error getting user:', error.message)
      return null
    }
    
    return user
  } catch (error) {
    console.log('Failed to get user:', error.message)
    return null
  }
}

/**
 * Get user profile data (username, avatar, etc.)
 */
export async function getUserProfile(userId) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    
    if (error) {
      console.log('Error getting profile:', error.message)
      return null
    }
    
    return data
  } catch (error) {
    console.log('Failed to get profile:', error.message)
    return null
  }
}

/**
 * Get user progress data (XP, level, streak, etc.)
 */
export async function getUserProgress(userId) {
  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    if (error) {
      console.log('Error getting progress:', error.message)
      return null
    }
    
    return data
  } catch (error) {
    console.log('Failed to get progress:', error.message)
    return null
  }
}

/**
 * Get all user data in one call (profile + progress)
 */
export async function getAllUserData() {
  const user = await getCurrentUser()
  if (!user) {
    console.log('No user logged in')
    return null
  }
  
  const profile = await getUserProfile(user.id)
  const progress = await getUserProgress(user.id)
  
  return {
    user: user,
    profile: profile,
    progress: progress
  }
}

// ========================================
// XP AND LEVEL FUNCTIONS
// ========================================

/**
 * Add XP to user (simple version)
 */
export async function addXP(xpAmount, activityType = 'manual') {
  try {
    const user = await getCurrentUser()
    if (!user) {
      console.log('No user logged in')
      return false
    }
    
    // Use the master activity function we created
    const { data, error } = await supabase.rpc('record_activity', {
      activity_type: activityType,
      xp_amount: xpAmount
    })
    
    if (error) {
      console.log('Error adding XP:', error.message)
      return false
    }
    
    console.log('XP added successfully:', data)
    return true
  } catch (error) {
    console.log('Failed to add XP:', error.message)
    return false
  }
}

/**
 * Get user's current XP
 */
export async function getCurrentXP() {
  try {
    const user = await getCurrentUser()
    if (!user) return 0
    
    const progress = await getUserProgress(user.id)
    return progress ? progress.total_xp || 0 : 0
  } catch (error) {
    console.log('Failed to get XP:', error.message)
    return 0
  }
}

// ========================================
// PROFILE UPDATE FUNCTIONS
// ========================================

/**
 * Update user's username
 */
export async function updateUsername(newUsername) {
  try {
    const user = await getCurrentUser()
    if (!user) return false
    
    const { error } = await supabase
      .from('profiles')
      .update({ username: newUsername })
      .eq('id', user.id)
    
    if (error) {
      console.log('Error updating username:', error.message)
      return false
    }
    
    console.log('Username updated successfully')
    return true
  } catch (error) {
    console.log('Failed to update username:', error.message)
    return false
  }
}

/**
 * Upload user avatar
 */
export async function uploadAvatar(file) {
  try {
    const user = await getCurrentUser()
    if (!user) return false
    
    // Check file type
    if (!file.type.startsWith('image/')) {
      console.log('File must be an image')
      return false
    }
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      console.log('File too large (max 5MB)')
      return false
    }
    
    // Upload to Supabase Storage
    const fileName = `avatar-${user.id}-${Date.now()}.jpg`
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(`${user.id}/${fileName}`, file)
    
    if (error) {
      console.log('Error uploading avatar:', error.message)
      return false
    }
    
    // Get the public URL
    const { data: urlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(`${user.id}/${fileName}`)
    
    // Update profile with new avatar URL
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: urlData.publicUrl })
      .eq('id', user.id)
    
    if (updateError) {
      console.log('Error updating profile:', updateError.message)
      return false
    }
    
    console.log('Avatar uploaded successfully')
    return true
  } catch (error) {
    console.log('Failed to upload avatar:', error.message)
    return false
  }
}

// ========================================
// EVENT SOURCING HABIT FUNCTIONS
// ========================================

/**
 * Get user's dashboard cache (ultra-fast)
 */
export async function getUserDashboardCache() {
  try {
    const user = await getCurrentUser()
    if (!user) return null

    const { data, error } = await supabase
      .from('user_dashboard_cache')
      .select('data, updated_at')
      .eq('user_id', user.id)
      .single()

    if (error) {
      console.log('getUserDashboardCache error:', error.message)
      return null
    }
    return data
  } catch (e) {
    console.log('getUserDashboardCache failed:', e?.message)
    return null
  }
}

/**
 * Record a habit event (completion, skip, etc.)
 */
export async function recordHabitEvent(habitId, eventType = 'completed', eventDate = null, metadata = {}) {
  try {
    const user = await getCurrentUser()
    if (!user) return false

    const { data, error } = await supabase.rpc('record_habit_event', {
      p_habit_id: habitId,
      p_event_type: eventType,
      p_event_date: eventDate || new Date().toISOString().slice(0, 10),
      p_metadata: metadata
    })

    if (error) {
      console.log('recordHabitEvent error:', error.message)
      return false
    }
    return data === true
  } catch (e) {
    console.log('recordHabitEvent failed:', e?.message)
    return false
  }
}

/**
 * Remove a habit event (for erase functionality)
 */
export async function removeHabitEvent(habitId, eventDate = null) {
  try {
    const user = await getCurrentUser()
    if (!user) return false

    const { data, error } = await supabase.rpc('remove_habit_event', {
      p_habit_id: habitId,
      p_event_date: eventDate || new Date().toISOString().slice(0, 10)
    })

    if (error) {
      console.log('removeHabitEvent error:', error.message)
      return false
    }
    return data === true
  } catch (e) {
    console.log('removeHabitEvent failed:', e?.message)
    return false
  }
}

/**
 * Complete a habit (legacy function - now uses event sourcing)
 */
export async function completeHabit(habitId, habitName) {
  try {
    const success = await recordHabitEvent(habitId, 'completed')
    
    if (success) {
      // Add XP for completing habit
      await addXP(10, 'habit')
      console.log(`Habit "${habitName}" completed! +10 XP`)
      return true
    } else {
      console.log('Failed to record habit completion')
      return false
    }
  } catch (error) {
    console.log('Failed to complete habit:', error.message)
    return false
  }
}

/**
 * List habits for the current user
 */
export async function listHabits() {
  try {
    const user = await getCurrentUser()
    if (!user) return []

    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('created_at', { ascending: true })

    if (error) {
      console.log('listHabits error:', error.message)
      return []
    }
    return data || []
  } catch (e) {
    console.log('listHabits failed:', e?.message)
    return []
  }
}

/**
 * Create a new habit for the current user
 */
export async function createHabit(habit) {
  try {
    const user = await getCurrentUser()
    if (!user) return null

    const payload = {
      user_id: user.id,
      name: habit.name,
      description: habit.description || null,
      icon: habit.icon || '⭐',
      color: habit.color || '#3B82F6',
      frequency: habit.frequency || 'daily',
      custom_days: habit.customDays || [],
      target_count: habit.target_count || 1,
      is_active: true,
    }

    const { data, error } = await supabase
      .from('habits')
      .insert([payload])
      .select('*')
      .single()

    if (error) {
      console.log('createHabit error:', error.message)
      return null
    }
    return data
  } catch (e) {
    console.log('createHabit failed:', e?.message)
    return null
  }
}

/**
 * Delete a habit (and cascade logs via FK if configured)
 */
export async function deleteHabit(habitId) {
  try {
    const user = await getCurrentUser()
    if (!user) return false

    // Try RPC first (handles logs + habit under SECURITY DEFINER)
    const rpc = await supabase.rpc('delete_user_habit', { _habit_id: habitId })
    if (!rpc.error && rpc.data === true) {
      return true
    }

    const { error } = await supabase
      .from('habits')
      .delete()
      .eq('id', habitId)
      .eq('user_id', user.id)

    if (error) {
      console.log('deleteHabit error:', error.message)
      // Fallback to soft-delete if hard delete blocked by RLS or FK
      const soft = await supabase
        .from('habits')
        .update({ is_active: false })
        .eq('id', habitId)
        .eq('user_id', user.id)
      if (soft.error) {
        console.log('soft deleteHabit error:', soft.error.message)
        return false
      }
      return true
    }
    return true
  } catch (e) {
    console.log('deleteHabit failed:', e?.message)
    return false
  }
}

/**
 * Toggle completion for a specific habit and date (using event sourcing)
 */
export async function toggleHabitForDate(habitId, dateISO, completed) {
  try {
    const dateOnly = (dateISO || new Date().toISOString()).slice(0, 10)
    
    if (completed) {
      // Record completion
      return await recordHabitEvent(habitId, 'completed', dateOnly)
    } else {
      // Remove completion
      return await removeHabitEvent(habitId, dateOnly)
    }
  } catch (e) {
    console.log('toggleHabitForDate failed:', e?.message)
    return false
  }
}

/**
 * Erase a habit log for a specific date (using event sourcing)
 */
export async function eraseHabitForDate(habitId, dateISO) {
  try {
    const dateOnly = (dateISO || new Date().toISOString()).slice(0, 10)
    return await removeHabitEvent(habitId, dateOnly)
  } catch (e) {
    console.log('eraseHabitForDate failed:', e?.message)
    return false
  }
}

/**
 * Get habit events within an inclusive date range for current user
 */
export async function getHabitLogsByRange(startISO, endISO) {
  try {
    const user = await getCurrentUser()
    if (!user) return []
    
    const { data, error } = await supabase
      .from('habit_events')
      .select('*')
      .eq('user_id', user.id)
      .eq('event_type', 'completed')
      .gte('event_date', startISO.slice(0, 10))
      .lte('event_date', endISO.slice(0, 10))
      .order('event_date', { ascending: true })

    if (error) {
      console.log('getHabitLogsByRange error:', error.message)
      return []
    }
    
    // Convert to format expected by existing code
    return (data || []).map(event => ({
      habit_id: event.habit_id,
      date: event.event_date,
      completed: true,
      user_id: event.user_id
    }))
  } catch (e) {
    console.log('getHabitLogsByRange failed:', e?.message)
    return []
  }
}

/**
 * Get calendar data for a specific month (optimized for calendar view)
 */
export async function getHabitCalendarData(year, month) {
  try {
    const user = await getCurrentUser()
    if (!user) return []
    
    const startDate = `${year}-${month.toString().padStart(2, '0')}-01`
    const endDate = new Date(year, month, 0).toISOString().slice(0, 10) // Last day of month
    
    const { data, error } = await supabase
      .from('habit_events')
      .select('habit_id, event_date, event_type, metadata')
      .eq('user_id', user.id)
      .gte('event_date', startDate)
      .lte('event_date', endDate)
      .order('event_date', { ascending: true })

    if (error) {
      console.log('getHabitCalendarData error:', error.message)
      return []
    }
    return data || []
  } catch (e) {
    console.log('getHabitCalendarData failed:', e?.message)
    return []
  }
}

// ========================================
// WELLBEING FUNCTIONS (persist to wellbeing_logs)
// ========================================

export async function getWellbeingByDate(dateISO) {
  try {
    const user = await getCurrentUser()
    if (!user) return null
    const dateOnly = (dateISO || new Date().toISOString()).slice(0, 10)
    const { data, error } = await supabase
      .from('wellbeing_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', dateOnly)
      .maybeSingle()

    if (error && error.code !== 'PGRST116') {
      console.log('getWellbeingByDate error:', error.message)
      return null
    }
    return data || null
  } catch (e) {
    console.log('getWellbeingByDate failed:', e?.message)
    return null
  }
}

export async function saveWellbeingEntry(dateISO, { mood, stress, sleep, energy, notes }) {
  try {
    const user = await getCurrentUser()
    if (!user) return false
    const dateOnly = (dateISO || new Date().toISOString()).slice(0, 10)

    const existing = await supabase
      .from('wellbeing_logs')
      .select('id')
      .eq('user_id', user.id)
      .eq('date', dateOnly)
      .maybeSingle()

    const payload = {
      date: dateOnly,
      user_id: user.id,
      mood_rating: typeof mood === 'number' ? mood : null,
      stress_level: typeof stress === 'number' ? stress : null,
      sleep_hours: typeof sleep === 'number' ? sleep : null,
      energy_level: typeof energy === 'number' ? energy : null,
      notes: notes || null,
      logged_at: new Date().toISOString(),
    }

    if (existing.data && existing.data.id) {
      const { error } = await supabase
        .from('wellbeing_logs')
        .update(payload)
        .eq('id', existing.data.id)
      if (error) {
        console.log('saveWellbeingEntry update error:', error.message)
        return false
      }
      return true
    }

    const { error } = await supabase
      .from('wellbeing_logs')
      .insert([payload])
    if (error) {
      console.log('saveWellbeingEntry insert error:', error.message)
      return false
    }
    return true
  } catch (e) {
    console.log('saveWellbeingEntry failed:', e?.message)
    return false
  }
}

export async function getWellbeingRange(startISO, endISO) {
  try {
    const user = await getCurrentUser()
    if (!user) return []
    const { data, error } = await supabase
      .from('wellbeing_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startISO.slice(0, 10))
      .lte('date', endISO.slice(0, 10))
      .order('date', { ascending: true })

    if (error) {
      console.log('getWellbeingRange error:', error.message)
      return []
    }
    return data || []
  } catch (e) {
    console.log('getWellbeingRange failed:', e?.message)
    return []
  }
}

// ========================================
// LESSON FUNCTIONS
// ========================================

/**
 * Complete a lesson
 */
export async function completeLesson(lessonId, lessonName) {
  try {
    const user = await getCurrentUser()
    if (!user) return false
    
    // Add XP for completing lesson
    const success = await addXP(50, 'lesson')
    
    if (success) {
      console.log(`Lesson "${lessonName}" completed! +50 XP`)
      return true
    } else {
      console.log('Failed to add XP for lesson')
      return false
    }
  } catch (error) {
    console.log('Failed to complete lesson:', error.message)
    return false
  }
}

// ========================================
// QUIZ FUNCTIONS
// ========================================

/**
 * Complete a quiz
 */
export async function completeQuiz(quizId, quizName, score) {
  try {
    const user = await getCurrentUser()
    if (!user) return false
    
    // Calculate XP based on score (0-100)
    const xpEarned = Math.floor((score / 100) * 30) + 10 // 10-40 XP based on score
    
    const success = await addXP(xpEarned, 'quiz')
    
    if (success) {
      console.log(`Quiz "${quizName}" completed with ${score}%! +${xpEarned} XP`)
      return true
    } else {
      console.log('Failed to add XP for quiz')
      return false
    }
  } catch (error) {
    console.log('Failed to complete quiz:', error.message)
    return false
  }
}

// ========================================
// STREAK FUNCTIONS
// ========================================

/**
 * Get user's current streak
 */
export async function getCurrentStreak() {
  try {
    const user = await getCurrentUser()
    if (!user) return 0
    
    const progress = await getUserProgress(user.id)
    return progress ? progress.daily_streak || 0 : 0
  } catch (error) {
    console.log('Failed to get streak:', error.message)
    return 0
  }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Calculate user level from XP
 */
export function calculateLevel(xp) {
  // Simple level calculation: every 100 XP = 1 level
  return Math.floor(xp / 100) + 1
}

/**
 * Calculate XP needed for next level
 */
export function xpForNextLevel(currentXP) {
  const currentLevel = calculateLevel(currentXP)
  const xpForCurrentLevel = (currentLevel - 1) * 100
  const xpForNextLevel = currentLevel * 100
  return xpForNextLevel - currentXP
}

/**
 * Format XP number with commas
 */
export function formatXP(xp) {
  return xp.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/**
 * Check if user is logged in
 */
export async function isLoggedIn() {
  const user = await getCurrentUser()
  return user !== null
}

/**
 * Log out user
 */
export async function logout() {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.log('Error logging out:', error.message)
      return false
    }
    console.log('Logged out successfully')
    return true
  } catch (error) {
    console.log('Failed to log out:', error.message)
    return false
  }
}

/**
 * Get user's level title based on level
 */
export function getLevelTitle(level) {
  const titles = [
    'Novice',
    'Apprentice',
    'Student',
    'Scholar',
    'Adept',
    'Expert',
    'Master',
    'Grandmaster',
    'Legend',
    'Mythic'
  ]
  
  const titleIndex = Math.min(Math.floor(level / 10), titles.length - 1)
  return titles[titleIndex]
}

/**
 * Get user's stats summary
 */
export async function getUserStats() {
  try {
    const user = await getCurrentUser()
    if (!user) return null
    
    const progress = await getUserProgress(user.id)
    if (!progress) return null
    
    const xp = progress.total_xp || 0
    const level = calculateLevel(xp)
    const streak = progress.daily_streak || 0
    
    return {
      xp: xp,
      level: level,
      streak: streak,
      title: getLevelTitle(level),
      xpToNext: xpForNextLevel(xp)
    }
  } catch (error) {
    console.log('Failed to get user stats:', error.message)
    return null
  }
}

/**
 * Log a study session in minutes to learning_analytics (occurred_at now)
 */
export async function logStudySession(minutes) {
  if (!minutes || minutes <= 0) return false;
  try {
    const userRes = await supabase.auth.getUser()
    const user = userRes.data?.user
    if (!user) return false

    // Primary shape: { user_id, occurred_at, minutes, source }
    const payload = { user_id: user.id, occurred_at: new Date().toISOString(), minutes, source: 'study' }

    let { error } = await supabase.from('learning_analytics').insert([payload])

    // Fallback: if occurred_at not present, try created_at
    if (error) {
      const alt = { user_id: user.id, created_at: new Date().toISOString(), minutes, source: 'study' }
      const res2 = await supabase.from('learning_analytics').insert([alt])
      if (res2.error) {
        console.log('logStudySession failed:', error?.message || res2.error?.message)
        return false
      }
    }
    return true
  } catch (e) {
    console.log('logStudySession failed:', e?.message)
    return false
  }
}

/**
 * Get this week's total minutes and a simple per-day series.
 * Tries columns in order: occurred_at, created_at, date.
 */
export async function getWeeklyStudyAnalytics() {
  try {
    const userRes = await supabase.auth.getUser()
    const user = userRes.data?.user
    if (!user) return { totalMinutes: 0, series: [] }

    // Pull last 14 days to be safe and filter client-side
    const { data, error } = await supabase
      .from('learning_analytics')
      .select('*')
      .eq('user_id', user.id)
      .order('occurred_at', { ascending: false })

    if (error) {
      // Try fallback order by created_at
      const alt = await supabase
        .from('learning_analytics')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (alt.error) {
        return { totalMinutes: 0, series: [] }
      }
      return computeWeek(alt.data || [])
    }
    return computeWeek(data || [])
  } catch (_) {
    return { totalMinutes: 0, series: [] }
  }
}

function getRowDate(row) {
  return row?.occurred_at || row?.created_at || row?.date || null
}

function computeWeek(rows) {
  const now = new Date()
  const start = new Date(now)
  const day = now.getDay() // 0..6 (Sun..Sat)
  start.setDate(now.getDate() - day) // start of week (Sun)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(start.getDate() + 7)

  const buckets = [0, 0, 0, 0, 0, 0, 0] // Sun..Sat

  for (const r of rows) {
    const dtStr = getRowDate(r)
    if (!dtStr) continue
    const dt = new Date(dtStr)
    if (dt >= start && dt < end) {
      const minutes = Number(r.minutes || r.minute_count || 0)
      const idx = dt.getDay()
      buckets[idx] += minutes
    }
  }

  const totalMinutes = buckets.reduce((a, b) => a + b, 0)

  const series = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, i) => ({ label, minutes: buckets[i] }))
  return { totalMinutes, series }
}

/**
 * Fetch ordered level thresholds and compute level/title/xpToNext for current user.
 */
export async function getLevelInfo() {
  try {
    const userRes = await supabase.auth.getUser()
    const user = userRes.data?.user
    if (!user) return { level: 0, title: 'Uninitiated', xpToNext: 0 }

    // Get user XP
    const progRes = await supabase
      .from('user_progress')
      .select('total_xp')
      .eq('user_id', user.id)
      .single()
    const totalXp = progRes.data?.total_xp || 0

    // Get thresholds ordered
    const thRes = await supabase
      .from('level_thresholds')
      .select('level,title,xp_threshold')
      .order('xp_threshold', { ascending: true })
    const thresholds = thRes.data || []
    if (!thresholds.length) {
      return { level: 0, title: 'Uninitiated', xpToNext: 0 }
    }

    // Find current level: highest threshold <= totalXp
    let current = thresholds[0]
    for (const t of thresholds) {
      if (totalXp >= Number(t.xp_threshold)) current = t
      else break
    }

    // Next threshold
    const idx = thresholds.findIndex((t) => t.level === current.level)
    const next = idx >= 0 && idx + 1 < thresholds.length ? thresholds[idx + 1] : null
    const xpToNext = next ? Math.max(0, Number(next.xp_threshold) - totalXp) : 0

    return { level: Number(current.level) || 0, title: current.title || 'Uninitiated', xpToNext }
  } catch (e) {
    console.log('getLevelInfo failed:', e?.message)
    return { level: 0, title: 'Uninitiated', xpToNext: 0 }
  }
}
