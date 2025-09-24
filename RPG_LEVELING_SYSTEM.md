# 🎮 RPG Leveling System Implementation Guide

## Overview

This document describes the comprehensive RPG-style leveling system implemented for the Human Catalyst Beacon application. The system automatically awards users levels and titles based on their total experience points (XP).

## 🏗️ Architecture

### 1. **Level Progression Data** (`src/data/levelProgression.ts`)
- **50 levels** from 0 ("Uninitiated") to 50 ("The Human Catalyst")
- **Progressive XP thresholds** starting at 1,000 XP for level 1, up to 3,500,000 XP for max level
- **Mystical titles** that reflect the cosmic theme of the application
- **Utility functions** for calculating user level, progress, and next level requirements

### 2. **Database Schema**

#### New Tables:
- **`level_thresholds`**: Stores the level progression data
  - `level` (PRIMARY KEY): The level number
  - `title`: The mystical title for that level
  - `xp_threshold`: XP required to reach this level

#### Updated Tables:
- **`profiles`**: Added level and title columns
  - `level` (INTEGER, DEFAULT 0): User's current level
  - `title` (TEXT, DEFAULT 'Uninitiated'): User's current title

### 3. **Backend Logic**

#### Core Function: `update_user_level(user_id, new_total_xp)`
- **Purpose**: Updates user level and title based on XP
- **Security**: DEFINER security for controlled access
- **Logic**: Finds highest achievable level, only updates if level increased

#### Trigger: `trigger_user_level_update`
- **Trigger Event**: After INSERT or UPDATE on `user_progress.total_xp`
- **Automatic**: Calls `update_user_level` whenever XP changes
- **Real-time**: Level updates happen immediately when XP is awarded

#### Additional Functions:
- `recalculate_all_user_levels()`: Admin function to recalculate all user levels
- `update_my_level()`: RPC function for users to manually trigger level update

### 4. **Frontend Components**

#### `PlayerRank` Component (`src/components/gamification/PlayerRank.tsx`)
**Features:**
- **4 display variants**: compact, inline, card, detailed
- **Dynamic styling**: Different colors/icons based on level ranges
- **Progress display**: Shows XP progress to next level
- **Responsive design**: Adapts to different screen sizes

**Level-based Styling:**
- **Levels 40+**: Gold gradient with Crown icon
- **Levels 30-39**: Purple gradient with Star icon  
- **Levels 20-29**: Blue gradient with Star icon
- **Levels 10-19**: Green gradient with Zap icon
- **Levels 0-9**: Gray gradient with Zap icon

#### `usePlayerLevel` Hook (`src/hooks/usePlayerLevel.ts`)
**Functionality:**
- Fetches user level, title, and XP data
- Calculates progress percentage and XP needed for next level
- Provides manual level update function
- Real-time updates when user data changes

## 🎯 Integration Points

### Dashboard (`src/pages/DashboardNew.tsx`)
- **Compact display** in user profile card
- **XP counter** showing total experience points
- **Real-time updates** when user gains XP

### Profile Page (`src/pages/Profile.tsx`)
- **Inline display** in profile header
- **Detailed card** showing full progression with progress bar
- **XP tracking** and next level information

## 🔄 How It Works

### XP Award Flow:
1. **User completes activity** (lesson, quiz, habit, etc.)
2. **Application calls** `useUserProgress.addXP(amount, activity)`
3. **Hook updates** `user_progress.total_xp` in database
4. **Database trigger** automatically calls `update_user_level()`
5. **Function calculates** new level based on XP thresholds
6. **If level increased**, updates `profiles.level` and `profiles.title`
7. **Frontend components** automatically reflect new level via `usePlayerLevel` hook

### Level Calculation Logic:
```sql
-- Find highest level user has achieved
SELECT level, title 
FROM level_thresholds 
WHERE xp_threshold <= user_total_xp 
ORDER BY level DESC 
LIMIT 1;
```

## 📊 Level Progression Examples

| Level | Title | XP Threshold | XP to Next Level |
|-------|-------|--------------|------------------|
| 0 | Uninitiated | 0 | 1,000 |
| 1 | Spark of Inquiry | 1,000 | 1,500 |
| 5 | Stellar Apprentice | 10,000 | 3,500 |
| 10 | Nexus Initiate | 33,000 | 7,000 |
| 20 | Cosmic Shaper | 150,000 | 20,000 |
| 30 | Transcendent | 450,000 | 50,000 |
| 40 | Beacon of Insight | 1,250,000 | 150,000 |
| 50 | The Human Catalyst | 3,500,000 | MAX LEVEL |

## 🚀 Deployment Instructions

### 1. Apply Database Migrations
```bash
# Run migrations in order:
# 1. supabase/migrations/20250115000000_add_rpg_leveling_system.sql
# 2. supabase/migrations/20250115000001_add_level_update_function.sql
```

### 2. Test the System
```sql
-- Use test_level_system.sql to verify everything works
\i test_level_system.sql
```

### 3. Recalculate Existing Users (Optional)
```sql
-- For existing users with XP, update their levels
SELECT public.recalculate_all_user_levels();
```

## 🔧 Customization Options

### Adding New Levels
1. **Update** `src/data/levelProgression.ts` with new level data
2. **Insert** new records into `level_thresholds` table
3. **Frontend automatically** adapts to new levels

### Modifying XP Thresholds
1. **Update** both the TypeScript file and database table
2. **Run** `recalculate_all_user_levels()` to update existing users

### Styling Customization
- **Modify** `PlayerRank` component styling in `getLevelStyling()` function
- **Add** new level ranges with custom colors and icons
- **Update** CSS classes for different themes

## 🎨 Component Usage Examples

```tsx
// Compact display for navigation
<PlayerRank 
  level={5} 
  title="Stellar Apprentice" 
  variant="compact" 
/>

// Detailed display with progress
<PlayerRank 
  level={15} 
  title="Guardian of Lore" 
  totalXP={85000}
  variant="detailed" 
  showProgress={true} 
/>

// Card display for dashboard
<PlayerRank 
  level={25} 
  title="Ascendant" 
  totalXP={285000}
  variant="card" 
  showProgress={true} 
/>
```

## ⚡ Performance Considerations

- **Database indexes** on XP thresholds and profile levels
- **Efficient queries** using ORDER BY and LIMIT
- **Cached calculations** in frontend components
- **Trigger-based updates** for real-time level changes

## 🔒 Security Features

- **Row Level Security** on all tables
- **SECURITY DEFINER** functions for controlled access
- **User-specific** RPC functions for level updates
- **Admin-only** functions for bulk operations

## 🎯 Future Enhancements

- **Level-based rewards** (unlock new features/content)
- **Achievement integration** with level milestones
- **Seasonal level bonuses** and special events
- **Level-based leaderboards** and competitions
- **Custom titles** for special achievements

---

This RPG leveling system provides a robust, scalable foundation for gamifying the Human Catalyst Beacon learning experience while maintaining the application's cosmic theme and educational focus.
