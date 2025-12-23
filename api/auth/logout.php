<?php
/**
 * Logout API Endpoint
 * Invalidates the current session token
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

include_once '../../config/database.php';
include_once '../../api/middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed"));
    exit();
}

$database = new Database();
$db = $database->getConnection();

// Verify authentication
$user = verifyAuth($db);
if (!$user) {
    http_response_code(401);
    echo json_encode(array("message" => "Unauthorized"));
    exit();
}

try {
    // Get token from Authorization header
    $headers = getallheaders();
    $token = null;
    
    if (isset($headers['Authorization'])) {
        $auth_header = $headers['Authorization'];
        if (preg_match('/Bearer\s+(.*)$/i', $auth_header, $matches)) {
            $token = $matches[1];
        }
    }
    
    if ($token) {
        // Delete the session token
        $delete_query = "DELETE FROM sessions WHERE session_token = :token";
        $delete_stmt = $db->prepare($delete_query);
        $delete_stmt->bindParam(":token", $token);
        $delete_stmt->execute();
    }
    
    http_response_code(200);
    echo json_encode(array("message" => "Logged out successfully"));
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Logout failed: " . $e->getMessage()));
}
?>




