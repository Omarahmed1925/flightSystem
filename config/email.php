<?php
/**
 * Email Configuration and Sender Class
 * Uses PHPMailer for sending emails via Gmail SMTP
 */

// Install PHPMailer via Composer: composer require phpmailer/phpmailer
// Or download manually from: https://github.com/PHPMailer/PHPMailer

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

// Try to load PHPMailer via Composer autoload
if (file_exists(__DIR__ . '/../vendor/autoload.php')) {
    require_once __DIR__ . '/../vendor/autoload.php';
} else {
    // Fallback: Load PHPMailer manually (if downloaded manually)
    // Download PHPMailer and extract to vendor/phpmailer/phpmailer/src/
    $phpmailer_path = __DIR__ . '/../vendor/phpmailer/phpmailer/src/';
    if (file_exists($phpmailer_path . 'PHPMailer.php')) {
        require_once $phpmailer_path . 'PHPMailer.php';
        require_once $phpmailer_path . 'SMTP.php';
        require_once $phpmailer_path . 'Exception.php';
    } else {
        throw new Exception("PHPMailer not found. Please install via Composer or download manually.");
    }
}

class EmailSender {
    private $smtp_host = 'smtp.gmail.com';
    private $smtp_port = 587;
    private $smtp_username = 'your-email@gmail.com'; // Replace with your Gmail
    private $smtp_password = 'your-app-password';    // Replace with your Gmail App Password
    private $from_email = 'your-email@gmail.com';    // Replace with your Gmail
    private $from_name = 'SkyWing Support';
    
    public function __construct() {
        // You can override these settings by creating a .env file or config
        $this->loadConfig();
    }
    
    private function loadConfig() {
        // Load from environment variables if available
        if (getenv('SMTP_HOST')) {
            $this->smtp_host = getenv('SMTP_HOST');
        }
        if (getenv('SMTP_PORT')) {
            $this->smtp_port = getenv('SMTP_PORT');
        }
        if (getenv('SMTP_USERNAME')) {
            $this->smtp_username = getenv('SMTP_USERNAME');
        }
        if (getenv('SMTP_PASSWORD')) {
            $this->smtp_password = getenv('SMTP_PASSWORD');
        }
        if (getenv('FROM_EMAIL')) {
            $this->from_email = getenv('FROM_EMAIL');
        }
        if (getenv('FROM_NAME')) {
            $this->from_name = getenv('FROM_NAME');
        }
    }
    
    public function sendEmail($to_email, $subject, $html_body, $plain_body = null) {
        try {
            $mail = new PHPMailer(true);
            
            // Server settings
            $mail->isSMTP();
            $mail->Host       = $this->smtp_host;
            $mail->SMTPAuth   = true;
            $mail->Username   = $this->smtp_username;
            $mail->Password   = $this->smtp_password;
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port       = $this->smtp_port;
            
            // Recipients
            $mail->setFrom($this->from_email, $this->from_name);
            $mail->addAddress($to_email);
            $mail->addReplyTo($this->from_email, $this->from_name);
            
            // Content
            $mail->isHTML(true);
            $mail->Subject = $subject;
            $mail->Body    = $html_body;
            
            if ($plain_body) {
                $mail->AltBody = $plain_body;
            } else {
                // Generate plain text version from HTML
                $mail->AltBody = strip_tags(str_replace(['<br>', '<br/>', '<br />'], "\n", $html_body));
            }
            
            $mail->send();
            return true;
            
        } catch (Exception $e) {
            error_log("Email sending failed: " . $mail->ErrorInfo);
            return false;
        }
    }
    
    public function testConnection() {
        try {
            $mail = new PHPMailer(true);
            $mail->isSMTP();
            $mail->Host = $this->smtp_host;
            $mail->SMTPAuth = true;
            $mail->Username = $this->smtp_username;
            $mail->Password = $this->smtp_password;
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = $this->smtp_port;
            
            // Test connection without sending
            $mail->SMTPDebug = 0; // Disable debug output
            return $mail->smtpConnect();
            
        } catch (Exception $e) {
            error_log("SMTP connection test failed: " . $e->getMessage());
            return false;
        }
    }
}

// Configuration Instructions:
/*
To set up Gmail SMTP:

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security > 2-Step Verification > App passwords
   - Generate a password for "Mail"
3. Update the configuration above:
   - Replace 'your-email@gmail.com' with your Gmail address
   - Replace 'your-app-password' with the generated app password

Alternative: Use environment variables
Create a .env file in your project root:

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=your-email@gmail.com
FROM_NAME=SkyWing Support

Or set them in your server environment.
*/
?>