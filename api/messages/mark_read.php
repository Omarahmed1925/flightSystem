<?php
/**
 * Mark Message as Read API Endpoint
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

$data = json_decode(file_get_contents("php://input"));

// Validate required fields
if (empty($data->message_id)) {
    http_response_code(400);
    echo json_encode(array("message" => "Message ID is required"));
    exit();
}

try {
    // Update message as read (only if user is the receiver)
    $query = "UPDATE messages SET is_read = TRUE 
              WHERE id = :message_id AND receiver_id = :user_id";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(":message_id", $data->message_id);
    $stmt->bindParam(":user_id", $user['id']);
    
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        http_response_code(200);
        echo json_encode(array("message" => "Message marked as read"));
    } else {
        http_response_code(404);
        echo json_encode(array("message" => "Message not found or not authorized"));
    }
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Failed to mark message as read: " . $e->getMessage()));
}
?>



