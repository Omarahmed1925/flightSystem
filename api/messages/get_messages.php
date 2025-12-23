<?php
/**
 * Get Messages API Endpoint
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Cache-Control: no-cache, no-store, must-revalidate");
header("Pragma: no-cache");
header("Expires: 0");

include_once '../../config/database.php';
include_once '../../api/middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Verify authentication
$user = verifyAuth($db);
if (!$user) {
    http_response_code(401);
    echo json_encode(array("message" => "Unauthorized"));
    exit();
}

$type = isset($_GET['type']) ? $_GET['type'] : 'received'; // received or sent

try {
    // Ensure user_id is an integer
    $user_id = intval($user['id']);
    
    if ($type === 'sent') {
        // Get sent messages - ONLY messages sent by this user
        $query = "SELECT m.*, u.name as receiver_name, u.user_type as receiver_type
                  FROM messages m
                  JOIN users u ON m.receiver_id = u.id
                  WHERE m.sender_id = :user_id
                  ORDER BY m.created_at DESC";
    } else {
        // Get received messages - ONLY messages received by this user
        $query = "SELECT m.*, u.name as sender_name, u.user_type as sender_type
                  FROM messages m
                  JOIN users u ON m.sender_id = u.id
                  WHERE m.receiver_id = :user_id
                  ORDER BY m.is_read ASC, m.created_at DESC";
    }
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $messages = array();
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $message_item = array(
            "id" => $row['id'],
            "subject" => $row['subject'],
            "message" => $row['message'],
            "isRead" => (bool)$row['is_read'],
            "createdAt" => $row['created_at']
        );
        
        if ($type === 'sent') {
            $message_item['receiver'] = array(
                "id" => $row['receiver_id'],
                "name" => $row['receiver_name'],
                "type" => $row['receiver_type']
            );
        } else {
            $message_item['sender'] = array(
                "id" => $row['sender_id'],
                "name" => $row['sender_name'],
                "type" => $row['sender_type']
            );
        }
        
        array_push($messages, $message_item);
    }
    
    // Get unread count - ONLY for this user
    $unread_query = "SELECT COUNT(*) as unread_count FROM messages WHERE receiver_id = :user_id AND is_read = FALSE";
    $unread_stmt = $db->prepare($unread_query);
    $unread_stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
    $unread_stmt->execute();
    $unread_count = $unread_stmt->fetch(PDO::FETCH_ASSOC)['unread_count'];
    
    http_response_code(200);
    echo json_encode(array(
        "count" => count($messages),
        "unread_count" => intval($unread_count),
        "messages" => $messages
    ));
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Error: " . $e->getMessage()));
}
?>



