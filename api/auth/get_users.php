<?php
/**
 * Get Users API Endpoint
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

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

$type = isset($_GET['type']) ? $_GET['type'] : null;

try {
    $query = "SELECT id, name, email, user_type FROM users WHERE 1=1";
    $params = array();
    
    if ($type) {
        $query .= " AND user_type = :type";
        $params[':type'] = $type;
    }
    
    $query .= " ORDER BY name ASC";
    
    $stmt = $db->prepare($query);
    $stmt->execute($params);
    
    $users = array();
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $user_item = array(
            "id" => intval($row['id']),
            "name" => $row['name'],
            "email" => $row['email'],
            "type" => $row['user_type']
        );
        
        array_push($users, $user_item);
    }
    
    http_response_code(200);
    echo json_encode(array(
        "count" => count($users),
        "users" => $users
    ));
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Error: " . $e->getMessage()));
}
?>