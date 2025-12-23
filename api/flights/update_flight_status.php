<?php
/**
 * Update Flight Status API Endpoint
 * Allows companies to mark flights as completed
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
if (!$user || $user['user_type'] !== 'company') {
    http_response_code(403);
    echo json_encode(array("message" => "Unauthorized. Only companies can update flight status"));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

if (empty($data->flight_id) || empty($data->status)) {
    http_response_code(400);
    echo json_encode(array("message" => "Flight ID and status are required"));
    exit();
}

if (!in_array($data->status, ['active', 'completed', 'cancelled'])) {
    http_response_code(400);
    echo json_encode(array("message" => "Invalid status. Must be: active, completed, or cancelled"));
    exit();
}

try {
    // Verify flight ownership
    $flight_query = "SELECT * FROM flights WHERE id = :flight_id AND company_id = :company_id";
    $flight_stmt = $db->prepare($flight_query);
    $flight_stmt->bindParam(":flight_id", $data->flight_id);
    $flight_stmt->bindParam(":company_id", $user['id']);
    $flight_stmt->execute();
    
    if ($flight_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(array("message" => "Flight not found or you don't have permission to update it"));
        exit();
    }
    
    // Update flight status
    $update_query = "UPDATE flights SET status = :status, updated_at = NOW() WHERE id = :flight_id AND company_id = :company_id";
    $update_stmt = $db->prepare($update_query);
    $update_stmt->bindParam(":status", $data->status);
    $update_stmt->bindParam(":flight_id", $data->flight_id);
    $update_stmt->bindParam(":company_id", $user['id']);
    $update_stmt->execute();
    
    http_response_code(200);
    echo json_encode(array(
        "message" => "Flight status updated successfully",
        "flight_id" => intval($data->flight_id),
        "status" => $data->status
    ));
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Failed to update flight status: " . $e->getMessage()));
}
?>









