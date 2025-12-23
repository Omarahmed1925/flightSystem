<?php
/**
 * Accept Booking API Endpoint
 * Changes booking status from pending to confirmed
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
    echo json_encode(array("message" => "Unauthorized. Only companies can accept bookings"));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

if (empty($data->booking_id)) {
    http_response_code(400);
    echo json_encode(array("message" => "Booking ID is required"));
    exit();
}

try {
    $db->beginTransaction();
    
    // Get booking details and verify flight ownership
    $booking_query = "SELECT b.*, f.company_id 
                      FROM bookings b
                      JOIN flights f ON b.flight_id = f.id
                      WHERE b.id = :booking_id AND f.company_id = :company_id";
    $booking_stmt = $db->prepare($booking_query);
    $booking_stmt->bindParam(":booking_id", $data->booking_id);
    $booking_stmt->bindParam(":company_id", $user['id']);
    $booking_stmt->execute();
    
    if ($booking_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(array("message" => "Booking not found or you don't have permission"));
        exit();
    }
    
    $booking = $booking_stmt->fetch(PDO::FETCH_ASSOC);
    
    // Check if booking is pending
    if ($booking['booking_status'] !== 'pending') {
        http_response_code(400);
        echo json_encode(array("message" => "Booking is not pending. Current status: " . $booking['booking_status']));
        exit();
    }
    
    // Update booking status to confirmed
    $update_booking = "UPDATE bookings SET booking_status = 'confirmed' WHERE id = :booking_id";
    $update_stmt = $db->prepare($update_booking);
    $update_stmt->bindParam(":booking_id", $data->booking_id);
    $update_stmt->execute();
    
    // Update flight passenger counts
    // Move from pending to registered
    $update_flight = "UPDATE flights 
                      SET pending_passengers = pending_passengers - 1,
                          registered_passengers = registered_passengers + 1
                      WHERE id = :flight_id";
    $flight_stmt = $db->prepare($update_flight);
    $flight_stmt->bindParam(":flight_id", $booking['flight_id']);
    $flight_stmt->execute();
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode(array(
        "message" => "Booking accepted successfully",
        "booking_id" => intval($data->booking_id)
    ));
    
} catch(PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode(array("message" => "Failed to accept booking: " . $e->getMessage()));
}
?>







