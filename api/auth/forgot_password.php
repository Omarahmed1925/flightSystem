<?php
/**
 * Forgot Password API Endpoint
 * Generates a password reset token and sends email
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';
require_once '../../config/email.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed"));
    exit();
}

try {
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception("Database connection failed");
    }
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database connection error: " . $e->getMessage()));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

// Check if JSON was parsed correctly
if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode(array("message" => "Invalid JSON data: " . json_last_error_msg()));
    exit();
}

// Validate required fields
if (empty($data->email)) {
    http_response_code(400);
    echo json_encode(array("message" => "Email is required"));
    exit();
}

// Normalize email
$email = trim(strtolower($data->email));

try {
    // Check if user exists
    $query = "SELECT id, name, email FROM users WHERE LOWER(TRIM(email)) = :email";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":email", $email);
    $stmt->execute();
    
    if ($stmt->rowCount() === 0) {
        // Don't reveal if email exists or not for security
        http_response_code(200);
        echo json_encode(array("message" => "If the email exists, a reset link has been sent"));
        exit();
    }
    
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Generate secure token
    $token = bin2hex(random_bytes(32));
    $expires_at = date('Y-m-d H:i:s', strtotime('+1 hour')); // Token expires in 1 hour
    
    // Start transaction
    $db->beginTransaction();
    
    // Delete any existing tokens for this user
    $delete_query = "DELETE FROM password_reset_tokens WHERE user_id = :user_id";
    $delete_stmt = $db->prepare($delete_query);
    $delete_stmt->bindParam(":user_id", $user['id']);
    $delete_stmt->execute();
    
    // Insert new token
    $insert_query = "INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (:user_id, :token, :expires_at)";
    $insert_stmt = $db->prepare($insert_query);
    $insert_stmt->bindParam(":user_id", $user['id']);
    $insert_stmt->bindParam(":token", $token);
    $insert_stmt->bindParam(":expires_at", $expires_at);
    
    if (!$insert_stmt->execute()) {
        throw new PDOException("Failed to create reset token");
    }
    
    // Send email
    $emailSender = new EmailSender();
    $resetLink = "http://localhost:8000/pages/reset-password.html?token=" . $token;
    
    $subject = "Password Reset - SkyWing";
    $message = "
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #0a1929 0%, #1a3a5a 50%, #2d5a87 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #64ffda; color: #0a1929; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <h1>✈️ SkyWing</h1>
                <h2>Password Reset Request</h2>
            </div>
            <div class='content'>
                <p>Hello " . htmlspecialchars($user['name']) . ",</p>
                <p>We received a request to reset your password for your SkyWing account.</p>
                <p>Click the button below to reset your password:</p>
                <p style='text-align: center;'>
                    <a href='" . $resetLink . "' class='button'>Reset Password</a>
                </p>
                <p>Or copy and paste this link into your browser:</p>
                <p style='word-break: break-all; background: #eee; padding: 10px; border-radius: 5px;'>" . $resetLink . "</p>
                <p><strong>This link will expire in 1 hour.</strong></p>
                <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
                <div class='footer'>
                    <p>Best regards,<br>The SkyWing Team</p>
                </div>
            </div>
        </div>
    </body>
    </html>
    ";
    
    if ($emailSender->sendEmail($user['email'], $subject, $message)) {
        $db->commit();
        
        http_response_code(200);
        echo json_encode(array(
            "message" => "Password reset link has been sent to your email",
            "expires_in" => "1 hour"
        ));
    } else {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(array("message" => "Failed to send email. Please try again later."));
    }
    
} catch(PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
} catch(Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode(array("message" => "Error: " . $e->getMessage()));
}
?>