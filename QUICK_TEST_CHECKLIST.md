# ⚡ Quick Testing Checklist

## 🚀 Essential Test Scenarios (30 minutes)

### 1. New User Sign Up (5 minutes)
- [ ] Go to `/` (landing page)
- [ ] Click "Sign Up" tab
- [ ] Fill form: `test.user@example.com` / `TestPassword123!`
- [ ] Click "Create Account"
- [ ] Check email for confirmation
- [ ] Click confirmation link
- [ ] Verify redirect to dashboard

### 2. Free User Experience (10 minutes)
- [ ] Dashboard loads at `/app/dashboard`
- [ ] Navigation shows: Dashboard, Habits only
- [ ] Click "Habits" → page loads
- [ ] Create a test habit
- [ ] Mark habit as complete
- [ ] Try accessing `/app/courses` → should show upgrade prompt
- [ ] Try accessing `/app/social` → should show upgrade prompt

### 3. Paid User Upgrade (10 minutes)
- [ ] Click upgrade button from any restriction
- [ ] Use test card: `4242 4242 4242 4242`
- [ ] Complete payment
- [ ] Verify navigation updates with new options
- [ ] Test accessing paid features:
  - [ ] `/app/courses` loads
  - [ ] `/app/social` loads
  - [ ] `/app/analytics` loads

### 4. Skills & Progression (5 minutes)
- [ ] Go to profile page
- [ ] Check XP and level display
- [ ] Complete some habits to earn XP
- [ ] Verify XP updates in real-time
- [ ] Check skills section loads

## 🐛 Critical Issues to Watch For

### Authentication
- [ ] Sign up fails silently
- [ ] Email confirmation doesn't work
- [ ] User gets stuck in loading state
- [ ] Google OAuth redirects incorrectly

### Free User Restrictions
- [ ] Can access paid features without upgrade
- [ ] Upgrade prompts don't appear
- [ ] Navigation shows paid options for free users

### Paid User Experience
- [ ] Payment processing fails
- [ ] User tier doesn't update after payment
- [ ] Paid features still restricted after upgrade
- [ ] Navigation doesn't update

### Skills System
- [ ] XP doesn't award for activities
- [ ] Level progression doesn't work
- [ ] Skills page crashes or doesn't load
- [ ] Progress bars don't update

### Technical Issues
- [ ] Pages don't load (white screen)
- [ ] JavaScript errors in console
- [ ] Mobile layout breaks
- [ ] Performance is very slow (>5 seconds)

## 📱 Mobile Testing (10 minutes)

### Essential Mobile Checks
- [ ] Sign up works on mobile
- [ ] Dashboard loads and is usable
- [ ] Habits page works on mobile
- [ ] Navigation is touch-friendly
- [ ] Payment form works on mobile
- [ ] Profile editing works on mobile

## 🔍 Browser Testing (5 minutes)

### Quick Browser Check
- [ ] Chrome: All features work
- [ ] Safari: All features work
- [ ] Firefox: All features work
- [ ] Mobile Safari: All features work

## 📊 Success Criteria

✅ **PASS** if:
- New user can sign up and use free features within 2 minutes
- Paid upgrade process completes successfully
- All features work as expected for each user tier
- No critical errors or broken functionality
- Mobile experience is usable

❌ **FAIL** if:
- Sign up process is broken
- Users can't access features they should have
- Payment processing fails
- Critical pages don't load
- Mobile experience is broken

## 🚨 Emergency Issues

**STOP TESTING** and report immediately if:
- Users can't sign up at all
- Payment processing is completely broken
- App crashes on main pages
- Data is being lost or corrupted
- Security vulnerabilities are apparent

## 📝 Quick Feedback Template

```
**Test Results:**
- **Date:** ___________
- **Duration:** ___________
- **Overall:** ✅ PASS / ❌ FAIL

**Issues Found:**
1. [Issue description]
2. [Issue description]

**Positive Notes:**
- [What worked well]

**Recommendation:**
- [Ready for users / Needs fixes]
```

---

**Total Testing Time: ~45 minutes for complete coverage**
