<?php
/**
 * Create Booking API Endpoint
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
    echo json_encode(array("message" => "Unauthorized. Only passengers can book flights"));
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
    
    // Check if flight exists and has available seats
    $flight_query = "SELECT * FROM flights WHERE id = :flight_id AND status = 'active'";
    $flight_stmt = $db->prepare($flight_query);
    $flight_stmt->bindParam(":flight_id", $data->flight_id);
    $flight_stmt->execute();
    
    if ($flight_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(array("message" => "Flight not found or not active"));
        exit();
    }
    
    $flight = $flight_stmt->fetch(PDO::FETCH_ASSOC);
    $available_seats = $flight['max_passengers'] - $flight['registered_passengers'];
    
    if ($available_seats <= 0) {
        http_response_code(400);
        echo json_encode(array("message" => "No available seats"));
        exit();
    }
    
    // Check if user already booked this flight
    $check_query = "SELECT id FROM bookings WHERE passenger_id = :passenger_id AND flight_id = :flight_id AND booking_status != 'cancelled'";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":passenger_id", $user['id']);
    $check_stmt->bindParam(":flight_id", $data->flight_id);
    $check_stmt->execute();
    
    if ($check_stmt->rowCount() > 0) {
        http_response_code(409);
        echo json_encode(array("message" => "You have already booked this flight"));
        exit();
    }
    
    // Note: Balance check removed - booking allowed regardless of balance
    // Balance is for display purposes only
    
    // Create booking
    $booking_query = "INSERT INTO bookings (passenger_id, flight_id, booking_status, payment_status, amount_paid) 
                      VALUES (:passenger_id, :flight_id, 'pending', 'paid', :amount)";
    $booking_stmt = $db->prepare($booking_query);
    $booking_stmt->bindParam(":passenger_id", $user['id']);
    $booking_stmt->bindParam(":flight_id", $data->flight_id);
    $booking_stmt->bindParam(":amount", $flight['fees']);
    $booking_stmt->execute();
    $booking_id = $db->lastInsertId();
    
    // Update flight pending passengers
    $update_flight = "UPDATE flights SET pending_passengers = pending_passengers + 1 WHERE id = :flight_id";
    $update_stmt = $db->prepare($update_flight);
    $update_stmt->bindParam(":flight_id", $data->flight_id);
    $update_stmt->execute();
    
    // Note: Balance transactions are for display/tracking only
    // Booking is allowed even with insufficient balance
    
    // Update passenger balance (can go negative)
    $new_balance = $user['account_balance'] - $flight['fees'];
    $update_balance = "UPDATE users SET account_balance = :balance WHERE id = :user_id";
    $balance_stmt = $db->prepare($update_balance);
    $balance_stmt->bindParam(":balance", $new_balance);
    $balance_stmt->bindParam(":user_id", $user['id']);
    $balance_stmt->execute();
    
    // Add to company balance
    $update_company = "UPDATE users SET account_balance = account_balance + :amount WHERE id = :company_id";
    $company_stmt = $db->prepare($update_company);
    $company_stmt->bindParam(":amount", $flight['fees']);
    $company_stmt->bindParam(":company_id", $flight['company_id']);
    $company_stmt->execute();
    
    $db->commit();
    
    http_response_code(201);
    echo json_encode(array(
        "message" => "Booking created successfully",
        "booking_id" => $booking_id,
        "new_balance" => floatval($new_balance)
    ));
    
} catch(PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode(array("message" => "Booking failed: " . $e->getMessage()));
}
?>
