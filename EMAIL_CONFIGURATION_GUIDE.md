# 📧 Email Configuration Guide

## Current Status
Email confirmation is currently **DISABLED** for testing purposes. New users are automatically redirected to the dashboard without email verification.

## To Enable Email Confirmation

### Option 1: Use Supabase Built-in Email (Recommended for Testing)

1. **Go to your Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard
   - Select your project: `isxubfqqyfhycfdaceem`

2. **Configure Authentication Settings**
   - Go to: Authentication → Settings
   - Under "Email" section:
     - ✅ Enable "Enable email confirmations"
     - ✅ Enable "Enable email change confirmations"
     - Set "Email confirmation URL" to: `http://localhost:5173/auth/callback`
     - Set "Email change URL" to: `http://localhost:5173/auth/callback`

3. **Configure SMTP (Optional - for custom emails)**
   - Go to: Authentication → Settings → SMTP Settings
   - For testing, you can use Supabase's built-in email service
   - For production, configure your own SMTP provider

### Option 2: Configure Custom SMTP Provider

#### Using Gmail SMTP
```
SMTP Host: smtp.gmail.com
SMTP Port: 587
SMTP User: your-email@gmail.com
SMTP Pass: your-app-password
SMTP Admin Email: your-email@gmail.com
SMTP Sender Name: Beacon Light
```

#### Using SendGrid
```
SMTP Host: smtp.sendgrid.net
SMTP Port: 587
SMTP User: apikey
SMTP Pass: your-sendgrid-api-key
SMTP Admin Email: your-email@domain.com
SMTP Sender Name: Beacon Light
```

#### Using Mailgun
```
SMTP Host: smtp.mailgun.org
SMTP Port: 587
SMTP User: your-mailgun-smtp-username
SMTP Pass: your-mailgun-smtp-password
SMTP Admin Email: your-email@domain.com
SMTP Sender Name: Beacon Light
```

## Current Code Behavior

### For Free Users (Current)
```typescript
if (data.user) {
  // For free tier, redirect immediately (no email confirmation needed for testing)
  if (selectedPlan === 'free' || !selectedPlan) {
    navigate('/app/dashboard');
  } else {
    alert('Check your email for the confirmation link!');
  }
}
```

### To Enable Email Confirmation for All Users
Replace the above code with:
```typescript
if (data.user) {
  alert('Check your email for the confirmation link!');
}
```

## Testing Email Configuration

### 1. Test Email Sending
```bash
# In your Supabase SQL Editor, run:
SELECT auth.users.email, auth.users.email_confirmed_at 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 5;
```

### 2. Test Email Templates
- Go to: Authentication → Email Templates
- Customize the confirmation email template
- Test with a real email address

### 3. Monitor Email Delivery
- Check Supabase logs: Logs → Auth
- Look for email-related events
- Monitor bounce rates and delivery issues

## Environment Variables (if using custom SMTP)

Add to your `.env` file:
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://isxubfqqyfhycfdaceem.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Email Configuration (if using custom SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_ADMIN_EMAIL=your-email@gmail.com
SMTP_SENDER_NAME=Beacon Light
```

## Troubleshooting

### Common Issues

1. **Emails not sending**
   - Check SMTP credentials
   - Verify email provider settings
   - Check Supabase logs for errors

2. **Confirmation links not working**
   - Verify redirect URLs in Supabase settings
   - Check that your app is running on the correct port
   - Ensure CORS settings allow your domain

3. **Users not receiving emails**
   - Check spam folder
   - Verify email address is correct
   - Check email provider's sending limits

### Debug Steps

1. **Check Supabase Auth Logs**
   ```sql
   SELECT * FROM auth.audit_log_entries 
   WHERE event_type = 'user_signed_up' 
   ORDER BY created_at DESC 
   LIMIT 10;
   ```

2. **Verify User Status**
   ```sql
   SELECT email, email_confirmed_at, created_at 
   FROM auth.users 
   WHERE email = 'test@example.com';
   ```

3. **Test Email Manually**
   - Use Supabase's "Send test email" feature
   - Check email delivery in your email provider's dashboard

## Production Considerations

### Security
- Use environment variables for SMTP credentials
- Enable rate limiting for email sending
- Monitor for abuse and spam

### Reliability
- Set up email delivery monitoring
- Configure backup SMTP providers
- Implement retry logic for failed emails

### Compliance
- Ensure GDPR compliance for EU users
- Add unsubscribe links to emails
- Respect user email preferences

## Quick Setup for Testing

**For immediate testing without email confirmation:**

1. Keep the current code (email confirmation disabled)
2. Users can sign up and use the app immediately
3. Focus on testing the core functionality first

**To enable email confirmation later:**

1. Configure SMTP in Supabase dashboard
2. Update the signup code to always show email confirmation message
3. Test with real email addresses
4. Monitor email delivery and user experience

## Support

If you need help with email configuration:
1. Check Supabase documentation: https://supabase.com/docs/guides/auth/auth-email
2. Review your email provider's SMTP settings
3. Test with a simple email first before implementing in production
