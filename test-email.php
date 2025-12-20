<?php
/**
 * Email Test Script
 * Tests the email sending functionality
 */

require_once __DIR__ . '/config/email.php';

echo "Testing Email Functionality...\n\n";

try {
    $emailSender = new EmailSender();
    
    // Test SMTP connection
    echo "1. Testing SMTP connection...\n";
    if ($emailSender->testConnection()) {
        echo "✅ SMTP connection successful!\n\n";
    } else {
        echo "❌ SMTP connection failed!\n";
        echo "Please check your email configuration in config/email.php\n\n";
        exit(1);
    }
    
    // Get test email address
    echo "2. Enter a test email address to send a test message:\n";
    $test_email = trim(fgets(STDIN));
    
    if (empty($test_email) || !filter_var($test_email, FILTER_VALIDATE_EMAIL)) {
        echo "❌ Invalid email address!\n";
        exit(1);
    }
    
    // Send test email
    echo "3. Sending test email to: $test_email\n";
    
    $subject = "Test Email - SkyWing Password Reset";
    $message = "
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #0a1929 0%, #1a3a5a 50%, #2d5a87 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <h1>✈️ SkyWing</h1>
                <h2>Email Test Successful!</h2>
            </div>
            <div class='content'>
                <p>This is a test email from your SkyWing application.</p>
                <p>If you received this email, your email configuration is working correctly!</p>
                <p>You can now use the forgot password functionality.</p>
                <p><strong>Test sent at:</strong> " . date('Y-m-d H:i:s') . "</p>
            </div>
        </div>
    </body>
    </html>
    ";
    
    if ($emailSender->sendEmail($test_email, $subject, $message)) {
        echo "✅ Test email sent successfully!\n";
        echo "Check your inbox at: $test_email\n\n";
        echo "Email functionality is working correctly! 🎉\n";
    } else {
        echo "❌ Failed to send test email!\n";
        echo "Please check your email configuration and try again.\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    echo "\nMake sure you have:\n";
    echo "1. Installed PHPMailer\n";
    echo "2. Updated email credentials in config/email.php\n";
    echo "3. Enabled 2FA and created an App Password for Gmail\n";
}
?>