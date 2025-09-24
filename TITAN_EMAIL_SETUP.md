# 📧 Titan Email Setup Guide

## 🎯 **Quick Setup (5 minutes)**

### Step 1: Add Environment Variables

Add these to your `.env` file:

```bash
# Titan Email Configuration
TITAN_EMAIL_USER=your-email@yourdomain.com
TITAN_EMAIL_PASS=your-titan-email-password

# Frontend URL
VITE_FRONTEND_URL=http://localhost:8081
```

### Step 2: Run Database Migration

```bash
# Apply the email confirmations table migration
npx supabase db push
```

### Step 3: Test the Setup

1. **Start your app**: `npm run dev`
2. **Go to**: http://localhost:8081/
3. **Sign up** with a test email
4. **Check your email** for the confirmation link
5. **Click the link** to confirm your email

## 🔧 **Titan Email Configuration**

### SMTP Settings Used:
- **Host**: smtp.titan.email
- **Port**: 465
- **Encryption**: SSL/TLS
- **Authentication**: Username/Password

### Your Titan Email Credentials:
- **Email**: Your Titan email address (e.g., `admin@yourdomain.com`)
- **Password**: Your Titan email password

## 🚀 **What's Implemented**

### ✅ **Custom Email Service**
- Beautiful HTML email templates
- Professional branding
- Mobile-responsive design
- Security features (24-hour expiration)

### ✅ **Confirmation System**
- Secure token generation
- Database storage
- Expiration handling
- Resend functionality

### ✅ **User Experience**
- Clear confirmation messages
- Automatic redirect to dashboard
- Error handling and recovery
- Resend confirmation option

## 📧 **Email Template Features**

- 🌟 **Beautiful Design**: Professional, branded email template
- 📱 **Mobile Responsive**: Works on all devices
- 🔒 **Security**: 24-hour token expiration
- 🎨 **Custom Styling**: Matches your app's theme
- 📝 **Clear Instructions**: Easy to understand confirmation process

## 🧪 **Testing**

### Test 1: Basic Email Sending
1. Sign up with a real email address
2. Check your inbox for the confirmation email
3. Click the confirmation link
4. Verify you're redirected to the dashboard

### Test 2: Error Handling
1. Try signing up with an invalid email
2. Test expired confirmation links
3. Test resend functionality

### Test 3: Email Template
1. Check the email design and branding
2. Verify all links work correctly
3. Test on different email clients

## 🔍 **Troubleshooting**

### Issue: "Failed to send confirmation email"
**Solution**: Check your Titan email credentials in `.env`

### Issue: "Invalid confirmation token"
**Solution**: Make sure the database migration was applied

### Issue: "Email not received"
**Solution**: Check spam folder, verify email address

### Issue: "Connection failed"
**Solution**: Verify Titan SMTP settings and credentials

## 📋 **Environment Variables Checklist**

- [ ] `TITAN_EMAIL_USER` - Your Titan email address
- [ ] `TITAN_EMAIL_PASS` - Your Titan email password
- [ ] `VITE_FRONTEND_URL` - Your app URL (http://localhost:8081)

## 🎯 **Expected Result**

After setup:
1. ✅ **Signup works** and shows success message
2. ✅ **Email is sent** within seconds
3. ✅ **Confirmation link works** and redirects to dashboard
4. ✅ **User account is confirmed** and can access the app

## 🚀 **Next Steps**

1. **Add your Titan email credentials** to `.env`
2. **Run the database migration**
3. **Test the signup flow**
4. **Customize the email template** if needed

The custom email system is now ready to use! 🎉
