# Hot Reload Fix Instructions

## 🚨 **Issue**: Browser Still Making Old Database Queries

The browser is still making requests with the old column names:
- `tasks?select=title,due_at,scheduled_at,deadline_at,due_date,created_at`
- `learning_analytics?select=*&user_id=eq.30d7e7b8-2f26-4079-ba98-9d2e9e974126&order=occurred_at.desc`
- `lessons?select=title,scheduled_at&order=scheduled_at.asc`

## ✅ **Solution**: Force Browser Refresh

The source code has been fixed, but the browser needs to be refreshed to pick up the changes.

### **Steps to Fix:**

1. **Hard Refresh the Browser**:
   - **Chrome/Edge**: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
   - **Firefox**: `Ctrl+F5` (Windows) or `Cmd+Shift+R` (Mac)
   - **Safari**: `Cmd+Option+R` (Mac)

2. **Clear Browser Cache** (if hard refresh doesn't work):
   - Open Developer Tools (`F12`)
   - Right-click the refresh button
   - Select "Empty Cache and Hard Reload"

3. **Restart Development Server** (if needed):
   ```bash
   # Stop the current server (Ctrl+C)
   # Then restart:
   npm run dev
   # or
   yarn dev
   ```

## 🔧 **What Was Fixed**

The following files were updated with correct column names:

1. **`src/hooks/useUnifiedCalendarData.ts`**:
   - Tasks: `due_at, scheduled_at, deadline_at` → `due_date`
   - Lessons: `scheduled_at` → `created_at`

2. **`src/utils/simpleDatabase.js`**:
   - Learning analytics: `occurred_at` → `created_at`

## 🎯 **Expected Result**

After refreshing, the HTTP 400 errors should disappear and you should see:
- ✅ Successful database queries
- ✅ No more "column does not exist" errors
- ✅ Proper data loading

The application should now work without the database query errors!
