# 📧 Email Confirmation Troubleshooting Guide

## 🎯 **Current Status**
- ✅ **Stripe Integration**: Working (checkout window appears)
- ✅ **Supabase Connection**: Working
- ✅ **SignIn Page**: Fixed to show email confirmation message
- ❌ **Email Delivery**: Not receiving confirmation emails

## 🔍 **Step-by-Step Troubleshooting**

### 1. **Check Supabase Email Settings**

Go to your Supabase Dashboard:
1. **URL**: https://supabase.com/dashboard/project/isxubfqqyfhycfdaceem
2. **Navigate to**: Authentication → Settings
3. **Check these settings**:

#### Email Configuration
- ✅ **Enable email confirmations**: Should be ON
- ✅ **Enable email change confirmations**: Should be ON
- ✅ **Email confirmation URL**: `http://localhost:8081/auth/callback`
- ✅ **Email change URL**: `http://localhost:8081/auth/callback`

#### SMTP Settings
- ✅ **SMTP Host**: Should be configured
- ✅ **SMTP Port**: Should be configured (usually 587)
- ✅ **SMTP User**: Should be configured
- ✅ **SMTP Pass**: Should be configured
- ✅ **SMTP Admin Email**: Should be configured
- ✅ **SMTP Sender Name**: Should be configured

### 2. **Test Email Configuration**

#### Option A: Use Supabase's Built-in Email (Easiest)
1. **In Supabase Dashboard**:
   - Go to Authentication → Settings
   - **Disable custom SMTP** (uncheck "Enable custom SMTP")
   - **Save settings**
2. **Test signup**:
   - Try signing up with a new email
   - Check if you receive the confirmation email

#### Option B: Test Your Custom SMTP
1. **In Supabase Dashboard**:
   - Go to Authentication → Settings
   - **Enable custom SMTP**
   - **Test SMTP connection** (click "Test SMTP")
2. **Check for errors**:
   - If test fails, check your SMTP credentials
   - Common issues: wrong port, wrong password, 2FA enabled

### 3. **Check Email Provider Settings**

#### Gmail SMTP Issues
If using Gmail:
1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
   - Use this password in Supabase (not your regular password)

#### Other Email Providers
- **Outlook/Hotmail**: Use `smtp-mail.outlook.com:587`
- **Yahoo**: Use `smtp.mail.yahoo.com:587`
- **Custom Domain**: Check with your hosting provider

### 4. **Check Spam/Junk Folder**
- ✅ **Check spam folder** in your email
- ✅ **Check junk folder**
- ✅ **Check promotions tab** (Gmail)
- ✅ **Add Supabase to safe senders**

### 5. **Test with Different Email Addresses**
Try signing up with:
- ✅ **Gmail address**
- ✅ **Outlook address**
- ✅ **Yahoo address**
- ✅ **Different domain**

### 6. **Check Supabase Logs**
1. **In Supabase Dashboard**:
   - Go to Logs → Auth
   - Look for email-related events
   - Check for error messages

### 7. **Verify Email Templates**
1. **In Supabase Dashboard**:
   - Go to Authentication → Email Templates
   - Check "Confirm signup" template
   - Make sure it's not empty or corrupted

## 🚀 **Quick Fixes to Try**

### Fix 1: Reset to Default SMTP
```bash
# In Supabase Dashboard:
1. Go to Authentication → Settings
2. Uncheck "Enable custom SMTP"
3. Save settings
4. Test signup
```

### Fix 2: Update SMTP Settings
```bash
# Common working SMTP settings:

# Gmail:
SMTP Host: smtp.gmail.com
SMTP Port: 587
SMTP User: your-email@gmail.com
SMTP Pass: your-app-password (not regular password)
SMTP Admin Email: your-email@gmail.com
SMTP Sender Name: Beacon Light

# Outlook:
SMTP Host: smtp-mail.outlook.com
SMTP Port: 587
SMTP User: your-email@outlook.com
SMTP Pass: your-password
SMTP Admin Email: your-email@outlook.com
SMTP Sender Name: Beacon Light
```

### Fix 3: Check URL Configuration
```bash
# Make sure these URLs are correct in Supabase:
Email confirmation URL: http://localhost:8081/auth/callback
Email change URL: http://localhost:8081/auth/callback

# For production, use:
Email confirmation URL: https://yourdomain.com/auth/callback
Email change URL: https://yourdomain.com/auth/callback
```

## 🧪 **Testing Steps**

### Test 1: Basic Email Test
1. **Sign up with new email**
2. **Check for confirmation email**
3. **Check spam folder**
4. **Check Supabase logs**

### Test 2: SMTP Test
1. **Go to Supabase Dashboard**
2. **Authentication → Settings**
3. **Click "Test SMTP"**
4. **Check for success/error message**

### Test 3: Email Template Test
1. **Go to Supabase Dashboard**
2. **Authentication → Email Templates**
3. **Click "Send test email"**
4. **Check if you receive it**

## 🚨 **Common Issues & Solutions**

### Issue: "SMTP connection failed"
**Solution**: Check SMTP credentials, port, and firewall settings

### Issue: "Email sent but not received"
**Solution**: Check spam folder, email provider blocking

### Issue: "Invalid email address"
**Solution**: Check email format and domain validity

### Issue: "Rate limit exceeded"
**Solution**: Wait a few minutes and try again

### Issue: "Template not found"
**Solution**: Reset email templates to default

## 📋 **Checklist**

- [ ] Supabase email confirmations enabled
- [ ] SMTP settings configured correctly
- [ ] SMTP test passes
- [ ] Email templates are not empty
- [ ] URLs are correct (localhost:8081)
- [ ] Checked spam/junk folders
- [ ] Tested with different email addresses
- [ ] Checked Supabase logs for errors

## 🎯 **Expected Result**

After fixing the email configuration:
1. **Sign up** with new email
2. **Receive confirmation email** within 1-2 minutes
3. **Click confirmation link**
4. **Get redirected to dashboard**
5. **User account is confirmed**

## 🆘 **Still Not Working?**

If emails still don't work:
1. **Use Supabase's built-in email** (disable custom SMTP)
2. **Check with different email providers**
3. **Contact Supabase support**
4. **Consider using a different email service** (SendGrid, Mailgun)

The most common issue is SMTP configuration - try using Supabase's built-in email first to isolate the problem.
