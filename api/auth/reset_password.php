<?php
/**
 * Reset Password API Endpoint
 * Validates token and updates user password
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';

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
if (empty($data->token) || empty($data->password)) {
    http_response_code(400);
    echo json_encode(array("message" => "Token and password are required"));
    exit();
}

// Validate password strength
if (strlen($data->password) < 6) {
    http_response_code(400);
    echo json_encode(array("message" => "Password must be at least 6 characters long"));
    exit();
}

try {
    // Verify token
    $query = "SELECT prt.user_id, prt.expires_at, prt.used, u.email, u.name 
              FROM password_reset_tokens prt
              JOIN users u ON prt.user_id = u.id
              WHERE prt.token = :token";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":token", $data->token);
    $stmt->execute();
    
    if ($stmt->rowCount() === 0) {
        http_response_code(400);
        echo json_encode(array("message" => "Invalid or expired reset token"));
        exit();
    }
    
    $tokenData = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Check if token is expired
    if (strtotime($tokenData['expires_at']) < time()) {
        http_response_code(400);
        echo json_encode(array("message" => "Reset token has expired. Please request a new password reset."));
        exit();
    }
    
    // Check if token has been used
    if ($tokenData['used']) {
        http_response_code(400);
        echo json_encode(array("message" => "Reset token has already been used"));
        exit();
    }
    
    // Start transaction
    $db->beginTransaction();
    
    // Update user password
    $hashed_password = password_hash($data->password, PASSWORD_BCRYPT);
    $update_query = "UPDATE users SET password = :password, updated_at = CURRENT_TIMESTAMP WHERE id = :user_id";
    $update_stmt = $db->prepare($update_query);
    $update_stmt->bindParam(":password", $hashed_password);
    $update_stmt->bindParam(":user_id", $tokenData['user_id']);
    
    if (!$update_stmt->execute()) {
        throw new PDOException("Failed to update password");
    }
    
    // Mark token as used
    $mark_used_query = "UPDATE password_reset_tokens SET used = TRUE WHERE token = :token";
    $mark_used_stmt = $db->prepare($mark_used_query);
    $mark_used_stmt->bindParam(":token", $data->token);
    $mark_used_stmt->execute();
    
    // Invalidate all sessions for this user (force re-login)
    $invalidate_sessions_query = "DELETE FROM sessions WHERE user_id = :user_id";
    $invalidate_sessions_stmt = $db->prepare($invalidate_sessions_query);
    $invalidate_sessions_stmt->bindParam(":user_id", $tokenData['user_id']);
    $invalidate_sessions_stmt->execute();
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode(array(
        "message" => "Password has been reset successfully",
        "user_email" => $tokenData['email']
    ));
    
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