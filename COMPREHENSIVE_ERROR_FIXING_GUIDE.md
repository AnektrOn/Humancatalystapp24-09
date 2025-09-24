# Comprehensive Error Fixing Guide
## Habit Quest - Development Troubleshooting Manual

This guide documents all the errors encountered and their solutions during development. Use this as a reference when similar issues arise.

---

## 🚨 **CRITICAL ERRORS & SOLUTIONS**

### 1. **UUID Validation Errors**

#### **Problem:**
```
Error fetching user subscription: Object { code: "22P02", details: null, hint: null, message: 'invalid input syntax for type uuid: "anonymous"' }
```

#### **Root Cause:**
Using "anonymous" as a UUID in database queries, which is invalid UUID format.

#### **Solution:**
Replace all instances of `id: 'anonymous'` with a valid UUID format.

#### **Files to Fix:**
- `src/hooks/useUserRoles.ts`
- `src/services/subscriptionService.ts`

#### **Code Changes:**
```typescript
// BEFORE (❌ WRONG)
const defaultUser: UserWithRoles = {
  id: 'anonymous',
  email: '',
  created_at: new Date().toISOString(),
  roles: ['free_user']
};

// AFTER (✅ CORRECT)
const defaultUser: UserWithRoles = {
  id: '00000000-0000-0000-0000-000000000000', // Valid UUID for anonymous user
  email: '',
  created_at: new Date().toISOString(),
  roles: ['free_user']
};
```

#### **Additional Fix - Service Layer:**
```typescript
// Add checks in all database service functions
async getUserSubscription(userId: string): Promise<UserSubscription | null> {
  try {
    // Skip database query for anonymous user
    if (userId === '00000000-0000-0000-0000-000000000000' || userId === 'anonymous') {
      return null;
    }
    // ... rest of function
  }
}
```

---

### 2. **Network Timeout Issues**

#### **Problem:**
```
Error loading users: Error: Network timeout - unable to connect to Supabase
```

#### **Root Cause:**
10-second timeouts causing hanging requests and poor user experience.

#### **Solution:**
Reduce timeout values for faster failure detection.

#### **Files to Fix:**
- `src/hooks/useUserRoles.ts`

#### **Code Changes:**
```typescript
// BEFORE (❌ TOO LONG)
const timeoutPromise = new Promise((_, reject) => 
  setTimeout(() => reject(new Error('Network timeout')), 10000)
);

// AFTER (✅ OPTIMIZED)
const timeoutPromise = new Promise((_, reject) => 
  setTimeout(() => reject(new Error('Authentication timeout')), 3000)
);

// For user loading
const timeoutPromise = new Promise((_, reject) => 
  setTimeout(() => reject(new Error('Network timeout')), 5000)
);
```

---

### 3. **HTTP 400 Database Query Errors**

#### **Problem:**
```
XHRGET https://isxubfqqyfhycfdaceem.supabase.co/rest/v1/tasks?select=title,due_at,scheduled_at,deadline_at,due_date,created_at [HTTP/3 400 232ms]
```

#### **Root Cause:**
Incorrect column names in database queries.

#### **Solution:**
Update queries to use correct column names from database schema.

#### **Files to Fix:**
- `src/hooks/useUnifiedCalendarData.ts`
- `src/utils/simpleDatabase.js`

#### **Code Changes:**
```typescript
// BEFORE (❌ WRONG COLUMNS)
const tasksRes = await supabase
  .from('tasks')
  .select('title, due_at, scheduled_at, deadline_at, created_at');

// AFTER (✅ CORRECT COLUMNS)
const tasksRes = await supabase
  .from('tasks')
  .select('title, due_date, created_at');
```

```javascript
// BEFORE (❌ WRONG COLUMN)
const payload = { user_id: user.id, occurred_at: new Date().toISOString(), minutes, source: 'study' }

// AFTER (✅ CORRECT COLUMN)
const payload = { user_id: user.id, created_at: new Date().toISOString(), minutes, source: 'study' }
```

---

## ⚠️ **DEVELOPMENT WARNINGS & SOLUTIONS**

### 4. **Hot Module Replacement (HMR) Errors**

#### **Problem:**
```
[hmr] Failed to reload /src/components/StripeIntegrationTest.tsx. This could be due to syntax errors or importing non-existent modules.
```

#### **Root Cause:**
Vite HMR configuration issues and module loading problems.

#### **Solution:**
Update Vite configuration to handle HMR properly.

#### **Files to Fix:**
- `vite.config.ts`

#### **Code Changes:**
```typescript
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false, // Disable error overlay to prevent HMR issues
    },
  },
  // ... other config
  optimizeDeps: {
    include: ['react', 'react-dom'], // Pre-bundle these dependencies
  },
}));
```

---

### 5. **MIME Type Errors**

#### **Problem:**
```
Le chargement du module à l'adresse « http://localhost:8080/src/App.tsx?t=1758193500589 » a été bloqué en raison d'un type MIME interdit («  »).
```

#### **Root Cause:**
Vite not properly handling MIME types for TypeScript files.

#### **Solution:**
Same as HMR fix - Vite configuration update resolves both issues.

---

### 6. **React Router Future Flag Warnings**

#### **Problem:**
```
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7.
```

#### **Root Cause:**
React Router v6 preparing for v7 compatibility.

#### **Solution:**
Add future flags to BrowserRouter.

#### **Files to Fix:**
- `src/main.tsx`

#### **Code Changes:**
```typescript
// BEFORE (❌ WARNING)
<BrowserRouter>
  <ThemeProvider>
    <MinimalistAppRoutes />
  </ThemeProvider>
</BrowserRouter>

// AFTER (✅ NO WARNING)
<BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
  <ThemeProvider>
    <MinimalistAppRoutes />
  </ThemeProvider>
</BrowserRouter>
```

---

### 7. **Source Map Errors**

#### **Problem:**
```
Erreur dans les liens source : JSON.parse: unexpected character at line 2 column 1 of the JSON data
```

#### **Root Cause:**
Development source maps causing console noise.

#### **Solution:**
Disable source maps in production and improve Vite configuration.

#### **Files to Fix:**
- `vite.config.ts`

#### **Code Changes:**
```typescript
export default defineConfig(({ mode }) => ({
  // ... other config
  build: {
    sourcemap: false, // Disable source maps in production
  },
}));
```

---

### 8. **Layout Flash Warning**

#### **Problem:**
```
La mise en page a été forcée avant le chargement complet de la page. Si les feuilles de style ne sont pas encore chargées, cela peut provoquer un flash de contenu non stylisé.
```

#### **Root Cause:**
Body visible before CSS is loaded.

#### **Solution:**
Add CSS and JavaScript to prevent flash of unstyled content.

#### **Files to Fix:**
- `index.html`

#### **Code Changes:**
```html
<head>
  <!-- ... other head content -->
  <style>
    /* Prevent flash of unstyled content */
    body { visibility: hidden; }
    body.loaded { visibility: visible; }
  </style>
</head>

<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
  <script>
    // Show body after styles are loaded
    document.addEventListener('DOMContentLoaded', function() {
      document.body.classList.add('loaded');
    });
  </script>
</body>
```

---

## 🔧 **SERVICE LAYER FIXES**

### 9. **Anonymous User Handling**

#### **Problem:**
All database services trying to query with invalid UUIDs.

#### **Solution:**
Add anonymous user checks to all service functions.

#### **Files to Fix:**
- `src/services/subscriptionService.ts`
- `src/services/unifiedSkillsService.ts`
- `src/services/unifiedProfileService.ts`

#### **Pattern to Apply:**
```typescript
static async someFunction(userId: string): Promise<SomeType> {
  try {
    // Skip database query for anonymous user
    if (userId === '00000000-0000-0000-0000-000000000000' || userId === 'anonymous') {
      console.log('🔄 Skipping database query for anonymous user');
      return []; // or null, depending on expected return type
    }
    
    // ... rest of function
  }
}
```

---

## 🚀 **TROUBLESHOOTING WORKFLOW**

### **When Errors Occur:**

1. **Identify Error Type:**
   - Network errors → Check UUID validation and service layer
   - HMR errors → Check Vite configuration
   - Database errors → Check column names and queries
   - Warnings → Check React Router and source maps

2. **Check Console Logs:**
   - Look for specific error messages
   - Check for UUID validation errors
   - Look for network timeout issues

3. **Apply Relevant Fixes:**
   - Use this guide to find the appropriate solution
   - Apply fixes systematically
   - Test after each fix

4. **Restart Development Server:**
   ```bash
   # Kill existing server
   pkill -f "vite" || true
   
   # Start fresh
   npm run dev
   ```

5. **Hard Refresh Browser:**
   - Ctrl+Shift+R (Windows/Linux)
   - Cmd+Shift+R (Mac)

---

## 📋 **QUICK REFERENCE CHECKLIST**

### **Before Starting Development:**
- [ ] Check if UUID validation is properly handled
- [ ] Verify Vite configuration is optimized
- [ ] Ensure React Router future flags are set
- [ ] Check that anonymous user handling is in place

### **When Errors Appear:**
- [ ] Check console for specific error messages
- [ ] Verify database column names are correct
- [ ] Check if anonymous user checks are in place
- [ ] Restart development server
- [ ] Hard refresh browser

### **After Fixes:**
- [ ] Test all major functionality
- [ ] Check console for remaining errors
- [ ] Verify HMR is working properly
- [ ] Document any new issues found

---

## 🎯 **PREVENTION STRATEGIES**

1. **Always use valid UUIDs** - Never use "anonymous" as a UUID
2. **Add anonymous user checks** - In all database service functions
3. **Use proper timeouts** - Keep them reasonable (3-5 seconds)
4. **Verify column names** - Check database schema before writing queries
5. **Keep Vite config optimized** - Regular updates and proper HMR settings
6. **Test with anonymous users** - Ensure app works without authentication

---

## 📚 **RELATED DOCUMENTATION**

- `ALL_ERRORS_FIXED.md` - Summary of first round of fixes
- `ADDITIONAL_ERRORS_FIXED.md` - Summary of second round of fixes
- `SUPABASE_CONNECTION_FIX.md` - Supabase connection troubleshooting
- `ERROR_FIXES_SUMMARY.md` - Original error summary

---

**Last Updated:** January 2025  
**Version:** 1.0  
**Maintained by:** Development Team
