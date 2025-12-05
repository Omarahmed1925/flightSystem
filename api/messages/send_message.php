<?php
/**
 * Send Message API Endpoint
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
    echo json_encode(array("message" => "Unauthorized. Please login"));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

// Validate required fields
if (empty($data->receiver_id) || empty($data->message)) {
    http_response_code(400);
    echo json_encode(array("message" => "Receiver ID and message are required"));
    exit();
}

try {
    // Verify receiver exists
    $check_query = "SELECT id, name, user_type FROM users WHERE id = :receiver_id";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":receiver_id", $data->receiver_id);
    $check_stmt->execute();
    
    if ($check_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(array("message" => "Receiver not found"));
        exit();
    }
    
    $receiver = $check_stmt->fetch(PDO::FETCH_ASSOC);
    
    // Insert message
    $query = "INSERT INTO messages (sender_id, receiver_id, subject, message, is_read) 
              VALUES (:sender_id, :receiver_id, :subject, :message, FALSE)";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(":sender_id", $user['id']);
    $stmt->bindParam(":receiver_id", $data->receiver_id);
    $subject = isset($data->subject) ? $data->subject : 'No Subject';
    $stmt->bindParam(":subject", $subject);
    $stmt->bindParam(":message", $data->message);
    
    $stmt->execute();
    $message_id = $db->lastInsertId();
    
    http_response_code(201);
    echo json_encode(array(
        "message" => "Message sent successfully",
        "message_id" => $message_id,
        "receiver" => array(
            "id" => $receiver['id'],
            "name" => $receiver['name'],
            "type" => $receiver['user_type']
        )
    ));
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Failed to send message: " . $e->getMessage()));
}
?>
