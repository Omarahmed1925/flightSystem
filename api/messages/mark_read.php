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
$user = requireAuth($db);

$data = json_decode(file_get_contents("php://input"));

if (empty($data->message_id)) {
    http_response_code(400);
    echo json_encode(array("message" => "Message ID is required"));
    exit();
}

try {
    // Verify message belongs to user
    $check_query = "SELECT id FROM messages WHERE id = :message_id AND receiver_id = :receiver_id";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":message_id", $data->message_id);
    $check_stmt->bindParam(":receiver_id", $user['id']);
    $check_stmt->execute();
    
    if ($check_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(array("message" => "Message not found or you don't have permission"));
        exit();
    }
    
    // Mark as read
    $update_query = "UPDATE messages SET is_read = 1 WHERE id = :message_id";
    $update_stmt = $db->prepare($update_query);
    $update_stmt->bindParam(":message_id", $data->message_id);
    $update_stmt->execute();
    
    http_response_code(200);
    echo json_encode(array("message" => "Message marked as read"));
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Failed to mark message as read: " . $e->getMessage()));
}
?>



