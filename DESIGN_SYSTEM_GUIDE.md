# 🎨 Human Catalyst Beacon - Design System Guide

## 🎯 **Core Identity**
**The Human Catalyst Beacon** is a gamified learning platform focused on personal transformation through structured learning paths.

---

## 🎨 **Color Palette System**

### **Base Themes (Always Available)**
#### **Light Mode**
- **Primary**: Blue/Indigo shades
- **Secondary**: Purple accents
- **Background**: Light grays, whites
- **Text**: Dark grays, blacks
- **Accent**: Green for success, Yellow for XP/rewards

#### **Dark Mode**
- **Primary**: [TO BE DEFINED - user to specify]
- **Secondary**: [TO BE DEFINED - user to specify]
- **Background**: [TO BE DEFINED - user to specify]
- **Text**: [TO BE DEFINED - user to specify]
- **Accent**: [TO BE DEFINED - user to specify]

### **Custom Color Palettes (User Selectable)**
#### **1. Cosmic Blue** (Default)
- **Primary**: `#3B82F6` (Blue-500)
- **Secondary**: `#8B5CF6` (Purple-500)
- **Accent**: `#F59E0B` (Amber-500)
- **Success**: `#10B981` (Emerald-500)
- **Background**: `#F8FAFC` (Slate-50)

#### **2. Forest Green**
- **Primary**: `#059669` (Emerald-600)
- **Secondary**: `#0D9488` (Teal-600)
- **Accent**: `#D97706` (Amber-600)
- **Success**: `#16A34A` (Green-600)
- **Background**: `#F0FDF4` (Green-50)

#### **3. Sunset Orange**
- **Primary**: `#EA580C` (Orange-600)
- **Secondary**: `#DC2626` (Red-600)
- **Accent**: `#CA8A04` (Yellow-600)
- **Success**: `#059669` (Emerald-600)
- **Background**: `#FFF7ED` (Orange-50)

#### **4. Royal Purple**
- **Primary**: `#7C3AED` (Violet-600)
- **Secondary**: `#DB2777` (Pink-600)
- **Accent**: `#F59E0B` (Amber-500)
- **Success**: `#10B981` (Emerald-500)
- **Background**: `#FAF5FF` (Violet-50)

#### **5. Ocean Teal**
- **Primary**: `#0D9488` (Teal-600)
- **Secondary**: `#0891B2` (Cyan-600)
- **Accent**: `#F59E0B` (Amber-500)
- **Success**: `#16A34A` (Green-600)
- **Background**: `#F0FDFA` (Teal-50)

#### **6. Midnight Indigo**
- **Primary**: `#4338CA` (Indigo-600)
- **Secondary**: `#7C2D12` (Orange-800)
- **Accent**: `#F59E0B` (Amber-500)
- **Success**: `#10B981` (Emerald-500)
- **Background**: `#F8FAFC` (Slate-50)

### **Color Palette Implementation**
#### **CSS Custom Properties System**
```css
:root {
  /* Cosmic Blue (Default) */
  --color-primary: #3B82F6;
  --color-secondary: #8B5CF6;
  --color-accent: #F59E0B;
  --color-success: #10B981;
  --color-background: #F8FAFC;
}

[data-theme="forest-green"] {
  --color-primary: #059669;
  --color-secondary: #0D9488;
  --color-accent: #D97706;
  --color-success: #16A34A;
  --color-background: #F0FDF4;
}

[data-theme="sunset-orange"] {
  --color-primary: #EA580C;
  --color-secondary: #DC2626;
  --color-accent: #CA8A04;
  --color-success: #059669;
  --color-background: #FFF7ED;
}
```

#### **User Profile Integration**
- **Settings Page**: Color palette selector with preview
- **Local Storage**: Save user's chosen palette
- **Dynamic Switching**: Apply palette without page reload
- **Preview Mode**: Show palette changes in real-time

---

## 🏛️ **Learning Architecture**

### **School System**
1. **School of Ignition** (0 XP) - Foundation
2. **School of Insight** (15,000 XP) - Advanced
3. **School of Transformation** (30,000 XP) - Master
4. **School of Godhood** (99,999 XP) - Ultimate

### **Content Hierarchy**
```
Schools → Courses → Chapters → Lessons
```

### **Content Types**
- **Lessons**: Text-based content only (NO video icons)
- **Courses**: XP is rewarded per COURSE completion, not per lesson
- **Stellar Nexus**: Posts/articles
- **Roadmap**: Learning paths

---

## 🎮 **Gamification Elements**

### **XP System**
- **XP Rewards**: Given per COURSE completion, not lesson
- **Display**: Use lightning bolt ⚡ icon
- **Progress**: Show course-level progress, not lesson-level XP

### **Achievement Language**
- **"Begin Quest"** instead of "Start"
- **"Mastered"** instead of "Completed"
- **"Learning Hub"** for main navigation
- **"Lessons Mastered"** for progress

### **Visual Elements**
- **School badges** with appropriate emojis
- **Progress bars** with gradients
- **Glow effects** on hover
- **Achievement indicators**

---

## 📱 **UI Components**

### **Background System**
- **ONLY the index/main background** should be applied
- **Individual pages**: NO custom backgrounds
- **Page headers**: NO white backgrounds - inherit main app background
- **Clean page design**: Let the main app background show through

### **Course Page Layout**
- **Header**: Course title, school badge, description
- **Progress**: Course-level completion tracking
- **Content**: Chapter-based lesson organization
- **Lessons**: Text-based, NO left-side icons for lesson types
- **Database Integration**: Uses `courseServiceFixed` for real lesson data
- **Lesson Navigation**: Proper lesson IDs for navigation
- **Chapter Loading**: Loads real lessons for each chapter

### **Lesson Cards**
- **NO icons** for lesson types (video/reading/quiz)
- **Simple numbering**: Chapter.Lesson format
- **Clean text layout**
- **Action buttons**: "Begin Quest" or "Mastered" (based on completion status)

### **Lesson Page Layout**
- **Header**: Course context, school badge, lesson progress
- **Content**: Text-based lesson with optimal typography
- **Navigation**: Previous/Next lesson buttons
- **Completion**: "Complete Quest" button with cosmic transformation popup
- **Database Integration**: Updates `user_progress.lessons_completed` array
- **XP System**: Awards 50 XP per lesson completion
- **Status Persistence**: Completed lessons show as "Mastered" after page reload
- **Popup System**: Cosmic transformation image with auto-hide after 3 seconds
- **NO reading time estimates**
- **NO bookmarks/notes functionality**

### **Learning Page Layout**
- **Course List**: Displays all available courses from database
- **Masterschool Organization**: Groups courses by school (Ignition, Insight, etc.)
- **Course Cards**: Simple cards with course info and navigation
- **Database Integration**: Uses `courseServiceFixed.getCourses()` for real course data
- **XP System**: Shows user XP and course requirements
- **Error Handling**: Proper null checks and fallbacks for missing data
- **NO complex course structures**: Simplified course loading

### **Navigation**
- **Back button**: "Return to Learning Hub"
- **Breadcrumbs**: Clear hierarchy
- **Consistent terminology**

---

## 🔧 **Technical Implementation**

### **Database Integration**
- **User Progress**: `user_progress.lessons_completed` array tracks completed lessons
- **Course Data**: `courses_metadata`, `course_structure`, and `course_desc` tables for course information (TARGET STRUCTURE)
- **Chapter Data**: `chapters` table for chapter information
- **Lesson Data**: `course_content` table for lesson content (NEVER use lessons table)
- **Data Structure**: 
  - **TARGET**: `courses_metadata` table: course metadata and basic information
  - **TARGET**: `course_structure` table: course structure and organization
  - **TARGET**: `course_desc` table: course descriptions and details
  - **CURRENT FALLBACK**: `courses` table: id, title, description, instructor, difficulty, duration_hours, xp_reward, is_published
  - `chapters` table: id, course_id, title, description, order_index
  - `course_content` table: lesson_id, lesson_title, the_hook, key_terms_1, key_terms_1_def, key_terms_2, key_terms_2_def, core_concepts_1, core_concepts_1_def, core_concepts_2, core_concepts_2_def, synthesis, connect_to_your_life, key_takeaways_1, key_takeaways_2, attached_to_chapter, attached_to_course, chapter_id
  - `user_progress` table: user_id, lessons_completed, total_xp, total_lessons_completed
- **CRITICAL**: NEVER use lessons table - it will be deleted. All lesson data comes from course_content table
- **CRITICAL**: TARGET STRUCTURE uses courses_metadata, course_structure, and course_desc tables (currently using courses table as fallback)
- **Note**: course_content table has RLS policies that may filter results based on user context

### **Service Architecture**
- **courseServiceFixed**: Primary service for course and lesson data
- **Real-time Updates**: Lesson completion updates database immediately
- **Error Handling**: Graceful fallbacks for missing data
- **Data Consistency**: Proper lesson ID mapping between components

### **Component Integration**
- **LessonPage**: Uses `courseServiceFixed` for lesson data from `course_content` table
- **CoursePage**: Uses `courseServiceFixed` for course and chapter data with fallback lessons
- **LearningPage**: Uses `courseServiceFixed.getCourses()` for course list
- **Consistent Data Flow**: All components use compatible data structures
- **Fallback System**: Course page provides fallback lessons when `course_content` table is not accessible

---

## 🎯 **Key Design Principles**

### **What NOT to Do**
❌ **NO lesson-type icons** (video, reading, quiz icons)
❌ **NO per-lesson XP** rewards
❌ **NO generic learning platform** copying
❌ **NO inconsistent color schemes**
❌ **NO custom page backgrounds** (only index background allowed)
❌ **NO white backgrounds** on page headers

### **What TO Do**
✅ **Text-based lesson display**
✅ **Course-level XP rewards**
✅ **Consistent HCB terminology**
✅ **School system integration**
✅ **Clean, focused design**

---

## 📝 **Content Guidelines**

### **Terminology**
- **Courses** → Contains chapters and lessons
- **Lessons** → Text-based learning content
- **Quests** → Learning activities
- **Mastery** → Completion status
- **Schools** → Learning levels/tiers

### **User Journey**
1. Choose School level
2. Select Course
3. Progress through Chapters
4. Complete Lessons (text-based)
5. Earn XP per Course completion

---

## 🔄 **Consistency Rules**

### **Always Remember**
1. **Lessons are text-based** - no type icons needed
2. **XP per course**, not per lesson
3. **Use established color palette**
4. **Maintain HCB terminology**
5. **School system is core to identity**
6. **Clean, focused design over complexity**
7. **NO page backgrounds** - only index background allowed
8. **NO reading time estimates** on lessons
9. **NO bookmarks/notes** functionality
10. **YES achievement popups** for lesson completion

### **Achievement Popup Image**
**Description:**
The image depicts an ethereal, human-like figure, glowing brightly against a dark, star-filled cosmic background. The figure is positioned slightly off-center, angled upwards and to the right, suggesting motion or ascension.

**High-Level Description:**
A luminous, semi-transparent, human-shaped entity composed of countless tiny stars and swirling cosmic dust, radiating light and trailing colorful nebulae, floats in the vastness of space.

**Detailed Breakdown:**
*   **Figure:**
    *   **Shape:** It has the distinct silhouette of a human body, with a head, torso, and outstretched limbs (arms and legs are visible, though less defined than the upper body). The head is a solid, intensely bright white oval, serving as a focal point of pure light.
    *   **Composition:** The figure appears to be in a dynamic pose, as if moving or expanding. Its "body" is not solid but a dense concentration of shimmering white particles, resembling a galaxy or a nebula.
    *   **Trailing Elements:** From the figure's lower body and limbs, long, flowing trails of light and cosmic material extend downwards and to the left, creating a sense of speed and energy. These trails are composed of the same starry dust but also incorporate vibrant streaks of color.
    *   **Colors within the figure:** While predominantly brilliant white and light gray, the trailing elements and some areas within the figure's form contain bursts of color:
        *   **Blues and Cyans:** Streaks of electric blue and lighter cyan are prominent, especially along the edges of the trails.
        *   **Reds and Oranges:** Warm tones of red and orange appear as glowing embers or distant nebulae within the cosmic trails.
        *   **Purples:** Hints of purple can be seen blending with the blues and reds.
*   **Background:**
    *   The background is a deep, absolute black, representing the void of space.
    *   It is sparsely populated with tiny, pinprick white stars, giving the impression of a distant galaxy or a vast, empty universe. The stars are evenly distributed but not dense enough to distract from the main figure.
*   **Lighting and Mood:**
    *   The figure is the sole light source, radiating an intense glow that illuminates its own form and subtly highlights the surrounding cosmic dust.
    *   The overall mood is one of awe, wonder, power, and spiritual or cosmic significance. It evokes feelings of enlightenment, transcendence, and boundless potential.

**Relevance to "Human Catalyst Beacon":**
This image perfectly aligns with the "Human Catalyst Beacon" identity, symbolizing:
*   **Transformation/Ascension:** The figure's luminous, evolving form suggests a journey of growth and becoming.
*   **Cosmic Connection:** Being composed of stars and light, it represents a deep connection to the universe and universal knowledge.
*   **Inner Light/Potential:** The intense glow from within the human form signifies unlocking inner potential and radiating knowledge or power.
*   **Achievement/Mastery:** The powerful, ascending presence can represent the culmination of a learning quest, achieving mastery, and becoming a "beacon."

---

## 📋 **TODO: Define Missing Elements**
- [ ] **Dark theme color palette** (user input needed)
- [ ] **Specific brand colors** (user input needed)
- [ ] **Icon system** for non-lesson elements
- [ ] **Animation guidelines**
- [ ] **Responsive breakpoints**

---

## Course Difficulty System

### Vertical Dimension (Difficulty Layers) - Comprehensive Definitions:

1. **Blind**: Completely unaware; absolutely no knowledge of the concept or its existence.
2. **Blurred**: Minimal awareness; concept extremely vague or unclear.
3. **Fuzzy**: Basic familiarity but limited understanding; concepts remain indistinct and partially misunderstood.
4. **Glimpses**: Occasional, brief moments of clarity; limited consistent comprehension.
5. **Focused**: Reliable, basic understanding; foundational principles clearly grasped.
6. **Clear**: Solid, robust comprehension; consistently understands the main concepts clearly.
7. **Zoomed In**: Detailed understanding; explores deeper intricacies and nuances effectively.
8. **3D**: Comprehensive multi-dimensional awareness; understands interconnections across different contexts or frameworks clearly.
9. **Eagle-Eyed**: Advanced precision; effortlessly perceives detailed subtleties, implications, and broader contexts.
10. **Multi-Layered**: Highly integrated mastery of multiple conceptual frameworks simultaneously; easily navigates complexity.
11. **X-Ray Clarity**: Complete, intuitive mastery; instantly sees through any complexity, demonstrating profound comprehension.

### Implementation Notes:
- Each masterschool (module) contains courses across all 11 difficulty levels
- Difficulty is a property of individual courses, not masterschools
- All masterschools are equal in visual hierarchy and importance
- Users progress through difficulty levels within each masterschool independently

---

## 🎯 **Masterschool Cards Design (Updated January 2025)**

### **Visual Design Principles**
- **Minimalist aesthetic**: Clean, uncluttered design with subtle effects
- **School-themed colors**: Each masterschool has its distinct color identity
- **Consistent hierarchy**: All cards maintain equal visual weight and importance
- **Smooth interactions**: Elegant hover effects and transitions

### **Layout Specifications**
```css
/* Card Container */
width: 260px;
min-height: 280px;
border-radius: 20px;
padding: 32px 24px;
display: flex;
flex-direction: column;
justify-content: space-between;
align-items: center;
```

### **Background System**
```css
/* Unlocked Cards */
background: linear-gradient(135deg, ${schoolColor}15, ${schoolColor}05);
border: 2px solid ${schoolColor}30;
box-shadow: 0 8px 32px ${schoolColor}20;

/* Locked Cards */
background: linear-gradient(135deg, #f8f9fa, #e9ecef);
border: 2px solid #dee2e6;
box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
```

### **Icon Design System**
```css
/* Icon Container */
width: 60px;
height: 60px;
background: rgba(255, 255, 255, 0.9); /* unlocked */
background: rgba(255, 255, 255, 0.5); /* locked */
border-radius: 50%;
box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
```

### **Progress Ring Specifications**
```css
/* SVG Progress Ring */
width: 100px;
height: 100px;
stroke-width: 3px;

/* Background Circle */
stroke: rgba(0, 0, 0, 0.1);

/* Progress Circle */
stroke: ${schoolColor}; /* unlocked */
stroke: #6b7280; /* locked */
```

### **Typography Hierarchy**
```css
/* Title */
font-size: 18px;
font-weight: 600;
letter-spacing: 0.5px;
color: #1f2937; /* unlocked */
color: #9ca3af; /* locked */

/* Description */
font-size: 11px;
line-height: 1.4;
opacity: 0.8;
color: #6b7280; /* unlocked */
color: #9ca3af; /* locked */

/* XP Progress */
font-size: 10px; /* count */
font-size: 14px; /* percentage */
font-weight: 700;
color: ${schoolColor}; /* unlocked */
color: #9ca3af; /* locked */
```

### **Interactive States**
```css
/* Hover Effect */
transform: translateY(-4px) scale(1.02);
box-shadow: 0 16px 48px ${schoolColor}25;
transition: all 0.3s ease;

/* Selected State */
transform: translateY(-2px) scale(1.01);
box-shadow: 0 12px 36px ${schoolColor}30;

/* Locked State */
opacity: 0.5;
filter: grayscale(100%);
cursor: not-allowed;
```

### **School Color Mapping**
```typescript
const SCHOOL_COLORS = {
  'Ignition': '#ef4444',      // Red
  'Insight': '#10b981',       // Green  
  'Transformation': '#3b82f6', // Blue
  'Godhood': '#f59e0b'        // Gold
};
```

### **Implementation Notes**
- **Consistent sizing**: All cards maintain identical dimensions
- **Color theming**: Each school has distinct but harmonious colors
- **Accessibility**: Proper contrast ratios and hover states
- **Performance**: Smooth 60fps animations with CSS transforms
- **Responsive**: Cards adapt to container width while maintaining proportions

---

## 🎯 **Lesson Page Design (Updated January 2025)**

### **Visual Design Principles**
- **Liquid glassmorphism**: Translucent glass-like effects with blur and transparency
- **Minimalist aesthetic**: Clean, uncluttered design with subtle interactions
- **Typography hierarchy**: Clear content structure with proper font weights and sizes
- **Layered composition**: Multiple depth levels for visual interest

### **Background System**
```css
/* Main Container - NO BACKGROUND for inner pages */
min-height: 100vh;
/* Only the index page should have a background gradient */
```

### **Glassmorphism Components**
```css
/* Primary Glass Container - For inner pages (no background) */
background: rgba(0, 0, 0, 0.05);
backdrop-filter: blur(20px);
border-radius: 20px;
border: 1px solid rgba(0, 0, 0, 0.1);
transition: all 0.3s ease;

/* Hover State */
background: rgba(0, 0, 0, 0.08);
transform: translateY(-2px);
```

### **Typography Hierarchy**
```css
/* Lesson Title */
font-size: clamp(24px, 4vw, 36px);
font-weight: 700;
line-height: 1.2;
letter-spacing: -0.02em;
color: #1f2937;

/* Section Headers */
font-size: 20px;
font-weight: 600;
letter-spacing: -0.01em;
color: #1f2937;

/* Body Text */
font-size: 16px;
line-height: 1.7;
color: #374151;

/* Sub-text */
font-size: 14px;
line-height: 1.6;
color: #6b7280;
```

### **Content Structure**
```css
/* Container Layout */
max-width: 900px;
margin: 0 auto;
display: flex;
flex-direction: column;
gap: 24px;
padding: 24px;
```

### **Interactive Elements**
```css
/* Back Button */
background: rgba(0, 0, 0, 0.05);
backdrop-filter: blur(20px);
border: 1px solid rgba(0, 0, 0, 0.1);
border-radius: 16px;
padding: 12px 20px;
color: #1f2937;
transition: all 0.3s ease;

/* Hover Effect */
background: rgba(0, 0, 0, 0.1);
transform: translateY(-2px);
```

### **Content Cards**
```css
/* Main Content Cards */
background: rgba(0, 0, 0, 0.05);
backdrop-filter: blur(20px);
border-radius: 20px;
padding: 28px;
border: 1px solid rgba(0, 0, 0, 0.1);

/* Nested Content Cards */
background: rgba(0, 0, 0, 0.05);
backdrop-filter: blur(10px);
border-radius: 16px;
padding: 20px;
border: 1px solid rgba(0, 0, 0, 0.1);
```

### **Loading States**
```css
/* Loading Spinner */
width: 40px;
height: 40px;
border: 3px solid rgba(0, 0, 0, 0.1);
border-top: 3px solid #1f2937;
border-radius: 50%;
animation: spin 1s linear infinite;
```

### **Key Takeaways Design**
```css
/* Bullet Points */
display: flex;
align-items: flex-start;
gap: 12px;

/* Bullet */
width: 6px;
height: 6px;
border-radius: 50%;
background: #6b7280;
margin-top: 8px;
flex-shrink: 0;
```

### **Color System**
- **Primary text**: `#1f2937` (dark gray)
- **Secondary text**: `#374151` (medium gray)
- **Muted text**: `#6b7280` (light gray)
- **Glass backgrounds**: `rgba(0, 0, 0, 0.05)` to `rgba(0, 0, 0, 0.08)`
- **Borders**: `rgba(0, 0, 0, 0.1)`

### **Animation System**
```css
/* Standard Transitions */
transition: all 0.3s ease;

/* Hover Animations */
transform: translateY(-2px);
background: rgba(0, 0, 0, 0.08);

/* Loading Animation */
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

### **Responsive Design**
- **Mobile-first**: Clamp functions for responsive typography
- **Flexible containers**: Max-width with auto margins
- **Adaptive spacing**: Consistent gap system (24px, 16px, 12px)
- **Touch-friendly**: Adequate padding and button sizes

### **Accessibility Features**
- **High contrast**: Dark text on light background for inner pages
- **Focus states**: Visible hover and focus indicators
- **Semantic structure**: Proper heading hierarchy
- **Screen reader friendly**: Descriptive text and proper markup

### **Complete Lesson Feature**
```css
/* Complete Lesson Button */
background: linear-gradient(135deg, #3b82f6, #2563eb);
color: white;
border: none;
border-radius: 16px;
padding: 16px 32px;
font-size: 16px;
font-weight: 600;
box-shadow: 0 8px 32px rgba(59, 130, 246, 0.3);

/* Completed State */
background: linear-gradient(135deg, #10b981, #059669);
box-shadow: 0 8px 32px rgba(16, 185, 129, 0.3);

/* Congratulations Popup */
background: rgba(255, 255, 255, 0.95);
backdrop-filter: blur(20px);
border-radius: 24px;
padding: 40px;
box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
animation: popupSlideIn 0.4s ease-out;
```

### **XP Reward System**
```css
/* XP Reward Card */
background: linear-gradient(135deg, #fbbf24, #f59e0b);
border-radius: 16px;
padding: 20px;
color: white;
font-weight: 700;
```

### **Implementation Notes**
- **Performance**: CSS transforms for smooth 60fps animations
- **Browser support**: Modern browsers with backdrop-filter support
- **Fallbacks**: Graceful degradation for older browsers
- **Consistency**: Unified spacing and typography system
- **Database Integration**: Updates `user_progress.lessons_completed` and XP tracking
- **User Experience**: Prevents duplicate completions and provides visual feedback

### **Troubleshooting & Debugging**

#### **Common Issues:**

1. **"Lesson Not Found" Error:**
   - Check console logs for available lesson IDs in database
   - Verify URL structure: `/app/courses/{courseId}/lesson/{lessonId}`
   - Ensure lesson exists in `course_content` table
   - Check `attached_to_course` field matches course ID

2. **"Failed to Complete Lesson" Error:**
   - Verify user is authenticated
   - Check `user_progress` table exists and has correct schema
   - Ensure `lessons_completed` field is JSONB array type
   - Verify database permissions for insert/update operations

#### **Debug Information:**
The lesson page includes a debug panel showing:
- Course ID and Lesson ID from URL parameters
- Loading state and error messages
- Whether lesson data was found in database
- Available lesson IDs in console logs

#### **Database Schema Requirements:**
```sql
-- Required tables and fields
course_content.lesson_id (TEXT)
course_content.attached_to_course (TEXT)
user_progress.lessons_completed (JSONB array)
user_progress.total_xp (INTEGER)
profiles.total_xp (INTEGER)
profiles.xp_total (INTEGER)
```

---

*This file should be referenced before making any design decisions to ensure consistency with the Human Catalyst Beacon identity.*
