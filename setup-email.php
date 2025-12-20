<?php
/**
 * Email Setup Script
 * Sets up the password reset functionality
 */

echo "Setting up Email and Password Reset functionality...\n\n";

// 1. Create database table
echo "1. Creating password_reset_tokens table...\n";

try {
    require_once __DIR__ . '/config/database.php';
    
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception("Database connection failed");
    }
    
    // Read and execute the SQL file
    $sql = file_get_contents(__DIR__ . '/database/password_reset_tokens.sql');
    $db->exec($sql);
    
    echo "✅ Database table created successfully!\n\n";
    
} catch (Exception $e) {
    echo "❌ Database setup failed: " . $e->getMessage() . "\n\n";
}

// 2. Check PHPMailer installation
echo "2. Checking PHPMailer installation...\n";

$phpmailer_installed = false;

// Check Composer autoload
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
    if (class_exists('PHPMailer\PHPMailer\PHPMailer')) {
        echo "✅ PHPMailer found via Composer!\n";
        $phpmailer_installed = true;
    }
}

// Check manual installation
if (!$phpmailer_installed) {
    $phpmailer_path = __DIR__ . '/vendor/phpmailer/phpmailer/src/';
    if (file_exists($phpmailer_path . 'PHPMailer.php')) {
        echo "✅ PHPMailer found via manual installation!\n";
        $phpmailer_installed = true;
    }
}

if (!$phpmailer_installed) {
    echo "❌ PHPMailer not found!\n";
    echo "\nTo install PHPMailer:\n";
    echo "Option 1 - Via Composer (recommended):\n";
    echo "  composer require phpmailer/phpmailer\n\n";
    echo "Option 2 - Manual installation:\n";
    echo "  1. Download from: https://github.com/PHPMailer/PHPMailer/releases\n";
    echo "  2. Extract to: vendor/phpmailer/phpmailer/\n\n";
} else {
    echo "\n3. Testing email configuration...\n";
    
    try {
        require_once __DIR__ . '/config/email.php';
        
        $emailSender = new EmailSender();
        
        echo "Email configuration loaded.\n";
        echo "⚠️  Please update config/email.php with your Gmail credentials:\n";
        echo "   - Replace 'your-email@gmail.com' with your Gmail address\n";
        echo "   - Replace 'your-app-password' with your Gmail App Password\n\n";
        
        echo "To get a Gmail App Password:\n";
        echo "1. Enable 2-Factor Authentication on your Gmail\n";
        echo "2. Go to Google Account > Security > 2-Step Verification > App passwords\n";
        echo "3. Generate a password for 'Mail'\n";
        echo "4. Use that password in the config\n\n";
        
    } catch (Exception $e) {
        echo "❌ Email configuration error: " . $e->getMessage() . "\n\n";
    }
}

echo "4. Setup complete!\n\n";
echo "Password reset pages created:\n";
echo "  - pages/forgot-password.html\n";
echo "  - pages/reset-password.html\n\n";
echo "API endpoints created:\n";
echo "  - api/auth/forgot_password.php\n";
echo "  - api/auth/reset_password.php\n\n";
echo "Next steps:\n";
echo "1. Install PHPMailer (if not already installed)\n";
echo "2. Update email credentials in config/email.php\n";
echo "3. Test the forgot password functionality\n";
?>