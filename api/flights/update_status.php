<?php
/**
 * Update Flight Status API Endpoint
 * Marks flight as completed or changes status
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, PUT");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

include_once '../../config/database.php';
include_once '../../api/middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'PUT') {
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

// Validate status
$valid_statuses = ['active', 'completed', 'cancelled'];
if (!in_array($data->status, $valid_statuses)) {
    http_response_code(400);
    echo json_encode(array("message" => "Invalid status. Must be: active, completed, or cancelled"));
    exit();
}

try {
    $db->beginTransaction();
    
    // Verify flight ownership
    $check_query = "SELECT * FROM flights WHERE id = :flight_id AND company_id = :company_id";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":flight_id", $data->flight_id);
    $check_stmt->bindParam(":company_id", $user['id']);
    $check_stmt->execute();
    
    if ($check_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(array("message" => "Flight not found or you don't have permission"));
        exit();
    }
    
    $flight = $check_stmt->fetch(PDO::FETCH_ASSOC);
    
    // If marking as completed, update all pending bookings to confirmed
    if ($data->status === 'completed') {
        $update_bookings = "UPDATE bookings 
                           SET booking_status = 'completed' 
                           WHERE flight_id = :flight_id 
                           AND booking_status IN ('pending', 'confirmed')";
        $bookings_stmt = $db->prepare($update_bookings);
        $bookings_stmt->bindParam(":flight_id", $data->flight_id);
        $bookings_stmt->execute();
        
        // Move pending passengers to registered
        $update_flight_counts = "UPDATE flights 
                                SET registered_passengers = registered_passengers + pending_passengers,
                                    pending_passengers = 0
                                WHERE id = :flight_id";
        $counts_stmt = $db->prepare($update_flight_counts);
        $counts_stmt->bindParam(":flight_id", $data->flight_id);
        $counts_stmt->execute();
    }
    
    // Update flight status
    $query = "UPDATE flights SET status = :status, updated_at = NOW() WHERE id = :flight_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":status", $data->status);
    $stmt->bindParam(":flight_id", $data->flight_id);
    $stmt->execute();
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode(array(
        "message" => "Flight status updated successfully",
        "new_status" => $data->status
    ));
    
} catch(PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode(array("message" => "Failed to update status: " . $e->getMessage()));
}
?>
