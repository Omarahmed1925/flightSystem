# 📧 Email Setup Guide for SkyWing

## ✅ PHPMailer Installation Complete!

PHPMailer has been successfully installed and configured. Here's what you need to do next:

## 🔧 Gmail Configuration Steps

### 1. Enable 2-Factor Authentication
1. Go to your Google Account settings
2. Navigate to **Security**
3. Enable **2-Step Verification** if not already enabled

### 2. Generate App Password
1. In Google Account settings, go to **Security**
2. Click **2-Step Verification**
3. Scroll down and click **App passwords**
4. Select **Mail** from the dropdown
5. Click **Generate**
6. Copy the 16-character password (it will look like: `abcd efgh ijkl mnop`)

### 3. Update Email Configuration
Edit the file `config/email.php` and replace:

```php
private $smtp_username = 'your-email@gmail.com';    // Replace with your Gmail
private $smtp_password = 'your-app-password';       // Replace with the App Password
private $from_email = 'your-email@gmail.com';       // Replace with your Gmail
```

**Example:**
```php
private $smtp_username = 'john.doe@gmail.com';
private $smtp_password = 'abcd efgh ijkl mnop';     // The 16-character App Password
private $from_email = 'john.doe@gmail.com';
```

## 🧪 Test Your Configuration

Run the test script to verify everything works:

```bash
php test-email.php
```

This will:
1. Test SMTP connection
2. Ask for a test email address
3. Send a test email
4. Confirm if the setup is working

## 🚀 How to Use

### For Users:
1. Go to the login page
2. Click "Forgot password?"
3. Enter email address
4. Check email for reset link
5. Click link and set new password

### Reset Link Format:
`http://localhost:8000/pages/reset-password.html?token=SECURE_TOKEN`

## 🔒 Security Features

- ✅ **Secure tokens**: 64-character random tokens
- ✅ **Time expiration**: Tokens expire in 1 hour
- ✅ **One-time use**: Tokens can't be reused
- ✅ **Session invalidation**: Forces re-login after reset
- ✅ **No user enumeration**: Same response for valid/invalid emails

## 📁 Files Created

### Frontend:
- `pages/forgot-password.html` - Request reset form
- `pages/reset-password.html` - Set new password form
- `js/forgot-password.js` - Frontend logic
- `js/reset-password.js` - Frontend logic

### Backend:
- `api/auth/forgot_password.php` - Generate token & send email
- `api/auth/reset_password.php` - Validate token & update password
- `config/email.php` - Email configuration
- `database/password_reset_tokens.sql` - Database table

### Utilities:
- `setup-email.php` - Setup script
- `test-email.php` - Test email functionality

## 🎯 Next Steps

1. **Update email credentials** in `config/email.php`
2. **Test the functionality** with `php test-email.php`
3. **Try the forgot password flow** on your website
4. **Customize email templates** if needed (in `forgot_password.php`)

## 🆘 Troubleshooting

### Common Issues:

**"SMTP connection failed"**
- Check Gmail credentials
- Ensure 2FA is enabled
- Verify App Password is correct

**"Failed to send email"**
- Check internet connection
- Verify Gmail allows "Less secure app access" (if not using App Password)
- Check spam folder

**"Invalid token"**
- Tokens expire in 1 hour
- Each token can only be used once
- Request a new password reset

## 📞 Support

If you encounter issues:
1. Check the PHP error logs
2. Run `php test-email.php` to diagnose
3. Verify all credentials are correct
4. Ensure database table was created successfully

---

**🎉 Your forgot password system is now ready to use!**