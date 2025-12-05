<?php
/**
 * Cancel Booking API Endpoint
 * Allows passengers to cancel their booking and get refund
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
if (!$user || $user['user_type'] !== 'passenger') {
    http_response_code(403);
    echo json_encode(array("message" => "Unauthorized. Only passengers can cancel bookings"));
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
    
    // Get booking details and verify ownership
    $booking_query = "SELECT b.*, f.company_id, f.fees 
                      FROM bookings b
                      JOIN flights f ON b.flight_id = f.id
                      WHERE b.id = :booking_id 
                      AND b.passenger_id = :passenger_id
                      AND b.booking_status != 'cancelled'";
    $booking_stmt = $db->prepare($booking_query);
    $booking_stmt->bindParam(":booking_id", $data->booking_id);
    $booking_stmt->bindParam(":passenger_id", $user['id']);
    $booking_stmt->execute();
    
    if ($booking_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(array("message" => "Booking not found or already cancelled"));
        exit();
    }
    
    $booking = $booking_stmt->fetch(PDO::FETCH_ASSOC);
    
    // Update booking status
    $update_booking = "UPDATE bookings SET booking_status = 'cancelled', payment_status = 'refunded' WHERE id = :booking_id";
    $update_stmt = $db->prepare($update_booking);
    $update_stmt->bindParam(":booking_id", $data->booking_id);
    $update_stmt->execute();
    
    // Refund to passenger
    $refund_passenger = "UPDATE users SET account_balance = account_balance + :amount WHERE id = :passenger_id";
    $refund_stmt = $db->prepare($refund_passenger);
    $refund_stmt->bindParam(":amount", $booking['amount_paid']);
    $refund_stmt->bindParam(":passenger_id", $user['id']);
    $refund_stmt->execute();
    
    // Deduct from company
    $deduct_company = "UPDATE users SET account_balance = account_balance - :amount WHERE id = :company_id";
    $deduct_stmt = $db->prepare($deduct_company);
    $deduct_stmt->bindParam(":amount", $booking['amount_paid']);
    $deduct_stmt->bindParam(":company_id", $booking['company_id']);
    $deduct_stmt->execute();
    
    // Update flight passenger counts
    if ($booking['booking_status'] === 'confirmed') {
        $update_flight = "UPDATE flights SET registered_passengers = registered_passengers - 1 WHERE id = :flight_id";
    } else {
        $update_flight = "UPDATE flights SET pending_passengers = pending_passengers - 1 WHERE id = :flight_id";
    }
    $flight_stmt = $db->prepare($update_flight);
    $flight_stmt->bindParam(":flight_id", $booking['flight_id']);
    $flight_stmt->execute();
    
    $db->commit();
    
    // Get new balance
    $balance_query = "SELECT account_balance FROM users WHERE id = :user_id";
    $balance_stmt = $db->prepare($balance_query);
    $balance_stmt->bindParam(":user_id", $user['id']);
    $balance_stmt->execute();
    $new_balance = $balance_stmt->fetch(PDO::FETCH_ASSOC)['account_balance'];
    
    http_response_code(200);
    echo json_encode(array(
        "message" => "Booking cancelled successfully",
        "refund_amount" => floatval($booking['amount_paid']),
        "new_balance" => floatval($new_balance)
    ));
    
} catch(PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode(array("message" => "Failed to cancel booking: " . $e->getMessage()));
}
?>
