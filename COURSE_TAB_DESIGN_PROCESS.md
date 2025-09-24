# Course Tab Design Process Documentation

## 🎯 Design Inspiration Analysis

### From Meditation App UI:
- **Clean, minimal aesthetic** with soft pastels and glassmorphism
- **Rounded corners** and subtle shadows for depth
- **Card-based layout** with floating, translucent elements
- **Soft color palette** with calming blues, purples, and whites
- **Clear typography hierarchy** with varying weights
- **Icon integration** within colored circles/squares
- **Progress indicators** with smooth animations
- **Mood-based filtering** (similar to our stats filtering)

## 🔧 Issues Identified & Fixes Needed

### 1. XP Threshold Problems
**Current Issue**: Using individual course XP instead of school-level XP
**Fix**: Use proper school-level XP thresholds from design system:
- School of Ignition: 0 XP
- School of Insight: 15,000 XP  
- School of Transformation: 30,000 XP
- School of Godhood: 99,999 XP

### 2. Filter Functionality
**Current Issue**: Filters not working properly
**Fix**: Implement proper state management and filtering logic

### 3. Course Cards Design
**Current Issue**: Boring, basic design
**Fix**: Apply meditation app-inspired glassmorphism with:
- Soft, translucent backgrounds
- Rounded corners with subtle shadows
- Better typography hierarchy
- Icon integration
- Progress indicators
- Hover animations

### 4. Design System Compliance
**Current Issue**: Not following established design system
**Fix**: Use proper color palettes, typography, and component patterns

## 🎨 Design System Integration

### Color Palette (Cosmic Blue - Default)
- Primary: `#3B82F6` (Blue-500)
- Secondary: `#8B5CF6` (Purple-500)
- Accent: `#F59E0B` (Amber-500)
- Success: `#10B981` (Emerald-500)
- Background: `#F8FAFC` (Slate-50)

### Typography Hierarchy
- Main Title: 32px, weight 700
- School Names: 24px, weight 600
- Course Titles: 18px, weight 600
- Body Text: 14px, weight 500
- Small Text: 12px, weight 500

### Glassmorphism Elements
- Background: `rgba(255, 255, 255, 0.1)`
- Backdrop Filter: `blur(20px)`
- Border: `1px solid rgba(255, 255, 255, 0.2)`
- Border Radius: 20px for cards, 12px for buttons

## 🏗️ Implementation Plan

### Phase 1: Fix XP System
- Implement proper school-level XP thresholds
- Add user XP tracking
- Create unlock/lock logic based on school requirements

### Phase 2: Fix Filtering
- Implement working school filter
- Fix stats filter functionality
- Add proper state management

### Phase 3: Redesign Course Cards
- Apply glassmorphism design
- Add proper icons and visual hierarchy
- Implement hover animations
- Add progress indicators

### Phase 4: Design System Compliance
- Use established color palettes
- Apply proper typography
- Follow component patterns
- Ensure consistency

## 📱 Meditation App Elements to Adapt

### Card Design
- Soft, translucent backgrounds
- Rounded corners (20px)
- Subtle shadows and highlights
- Floating effect with hover animations

### Color Scheme
- Soft whites and light purples
- Gentle pastels (light blue, soft yellow, muted pink)
- Calming, non-aggressive colors

### Typography
- Clean, sans-serif fonts
- Clear hierarchy with varying weights
- Generous spacing and readability

### Interactive Elements
- Smooth transitions and animations
- Hover effects with subtle transforms
- Progress bars with gradients
- Icon integration within colored backgrounds

## 🎯 Expected Outcome

A course tab that:
- Follows the established design system
- Has working filters and XP system
- Features beautiful, meditation-app-inspired course cards
- Maintains the Human Catalyst Beacon identity
- Provides a calming, focused learning experience
- Uses proper glassmorphism and minimalist design principles
