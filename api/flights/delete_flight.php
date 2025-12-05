<?php
/**
 * Delete Flight API Endpoint
 * Cancels flight and processes refunds for all passengers
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: DELETE, POST");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

include_once '../../config/database.php';
include_once '../../api/middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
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
    echo json_encode(array("message" => "Unauthorized. Only companies can delete flights"));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

if (empty($data->flight_id)) {
    http_response_code(400);
    echo json_encode(array("message" => "Flight ID is required"));
    exit();
}

try {
    $db->beginTransaction();
    
    // Debug logging
    $flight_id = intval($data->flight_id);
    $company_id = intval($user['id']);
    
    error_log("Delete Flight Debug - Flight ID: " . $flight_id . " (type: " . gettype($flight_id) . ")");
    error_log("Delete Flight Debug - Company ID: " . $company_id . " (type: " . gettype($company_id) . ")");
    error_log("Delete Flight Debug - User data: " . json_encode($user));
    
    // First check if flight exists at all
    $check_flight = "SELECT * FROM flights WHERE id = :flight_id";
    $check_stmt = $db->prepare($check_flight);
    $check_stmt->bindParam(":flight_id", $flight_id, PDO::PARAM_INT);
    $check_stmt->execute();
    
    if ($check_stmt->rowCount() === 0) {
        $db->rollBack();
        http_response_code(404);
        echo json_encode(array("message" => "Flight not found (ID: " . $flight_id . ")"));
        exit();
    }
    
    $flight_check = $check_stmt->fetch(PDO::FETCH_ASSOC);
    error_log("Delete Flight Debug - Flight found: " . json_encode($flight_check));
    error_log("Delete Flight Debug - Flight company_id: " . $flight_check['company_id'] . " vs User ID: " . $company_id);
    
    // Get flight details and verify ownership
    $flight_query = "SELECT * FROM flights WHERE id = :flight_id AND company_id = :company_id";
    $flight_stmt = $db->prepare($flight_query);
    $flight_stmt->bindParam(":flight_id", $flight_id, PDO::PARAM_INT);
    $flight_stmt->bindParam(":company_id", $company_id, PDO::PARAM_INT);
    $flight_stmt->execute();
    
    if ($flight_stmt->rowCount() === 0) {
        $db->rollBack();
        http_response_code(404);
        echo json_encode(array(
            "message" => "Flight not found or you don't have permission to delete it",
            "debug" => array(
                "flight_id" => $flight_id,
                "company_id" => $company_id,
                "flight_company_id" => $flight_check['company_id']
            )
        ));
        exit();
    }
    
    $flight = $flight_stmt->fetch(PDO::FETCH_ASSOC);
    
    // Get all bookings for this flight
    $bookings_query = "SELECT b.*, u.id as passenger_id 
                       FROM bookings b
                       JOIN users u ON b.passenger_id = u.id
                       WHERE b.flight_id = :flight_id 
                       AND b.booking_status != 'cancelled'";
    $bookings_stmt = $db->prepare($bookings_query);
    $bookings_stmt->bindParam(":flight_id", $flight_id, PDO::PARAM_INT);
    $bookings_stmt->execute();
    
    $total_refunded = 0;
    $refunded_count = 0;
    
    // Process refunds for all passengers
    while ($booking = $bookings_stmt->fetch(PDO::FETCH_ASSOC)) {
        // Refund to passenger
        $refund_query = "UPDATE users SET account_balance = account_balance + :amount WHERE id = :passenger_id";
        $refund_stmt = $db->prepare($refund_query);
        $refund_stmt->bindParam(":amount", $booking['amount_paid']);
        $refund_stmt->bindParam(":passenger_id", $booking['passenger_id']);
        $refund_stmt->execute();
        
        // Update booking status
        $update_booking = "UPDATE bookings SET booking_status = 'cancelled', payment_status = 'refunded' WHERE id = :booking_id";
        $update_stmt = $db->prepare($update_booking);
        $update_stmt->bindParam(":booking_id", $booking['id']);
        $update_stmt->execute();
        
        $total_refunded += floatval($booking['amount_paid']);
        $refunded_count++;
    }
    
    // Deduct refunded amount from company balance
    if ($total_refunded > 0) {
        $company_refund = "UPDATE users SET account_balance = account_balance - :amount WHERE id = :company_id";
        $company_stmt = $db->prepare($company_refund);
        $company_stmt->bindParam(":amount", $total_refunded);
        $company_stmt->bindParam(":company_id", $user['id']);
        $company_stmt->execute();
    }
    
    // Delete flight itinerary
    $delete_itinerary = "DELETE FROM flight_itinerary WHERE flight_id = :flight_id";
    $itinerary_stmt = $db->prepare($delete_itinerary);
    $itinerary_stmt->bindParam(":flight_id", $flight_id, PDO::PARAM_INT);
    $itinerary_stmt->execute();
    
    // Delete flight
    $delete_flight = "DELETE FROM flights WHERE id = :flight_id";
    $delete_stmt = $db->prepare($delete_flight);
    $delete_stmt->bindParam(":flight_id", $flight_id, PDO::PARAM_INT);
    $delete_stmt->execute();
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode(array(
        "message" => "Flight cancelled and deleted successfully",
        "refunded_passengers" => $refunded_count,
        "total_refunded" => floatval($total_refunded)
    ));
    
} catch(PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode(array("message" => "Failed to delete flight: " . $e->getMessage()));
}
?>
