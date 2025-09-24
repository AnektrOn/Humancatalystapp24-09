# Test Attributes to Add

## Required data-cy attributes for Cypress tests

Add these attributes to the following components:

### Authentication Components (src/pages/Auth.tsx)
```tsx
// Email input
<Input 
  data-cy="email-input"
  // ... other props
/>

// Password input  
<Input 
  data-cy="password-input"
  // ... other props
/>

// Sign in button
<Button 
  data-cy="signin-button"
  // ... other props
/>
```

### Lesson Components (src/pages/LessonSingle.tsx)
```tsx
// Mark as complete button
<Button 
  data-cy="mark-complete-button"
  // ... other props
>
  Mark as Complete
</Button>

// Lesson completed indicator
<div data-cy="lesson-completed">
  Completed
</div>
```

### Dashboard Components (src/pages/DashboardNew.tsx)
```tsx
// User avatar
<Avatar data-cy="user-avatar">
  // ... content
</Avatar>

// XP counter
<span data-cy="total-xp">
  {playerLevel ? `${playerLevel.totalXP.toLocaleString()} XP` : 'Loading XP...'}
</span>
```

### Toast/Notification Components
```tsx
// Achievement toast
<div data-cy="achievement-toast">
  // ... content
</div>

// Level-up notification
<div data-cy="level-up-notification">
  // ... content
</div>

// Error messages
<div data-cy="error-message">
  // ... error content
</div>
```

### Progress Components
```tsx
// XP progress bar
<Progress 
  data-cy="xp-progress"
  value={progressPercentage} 
/>

// Completion status
<div data-cy="completion-status">
  // ... status content
</div>
```

## Instructions

1. Add these data-cy attributes to the corresponding components
2. Ensure the attributes are unique and descriptive
3. Test that Cypress can find the elements after adding attributes
4. Update selectors in the test file if element structures change
