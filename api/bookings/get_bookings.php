<?php
/**
 * Get Bookings API Endpoint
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

try {
    // Ensure user_id is an integer
    $user_id = intval($user['id']);
    
    if ($user['user_type'] === 'passenger') {
        // Get passenger bookings - ONLY for this specific passenger
        $query = "SELECT b.*, f.flight_name, f.flight_code, f.departure_date, f.departure_time,
                  u.name as company_name,
                  (SELECT GROUP_CONCAT(city ORDER BY stop_order SEPARATOR ' → ') 
                   FROM flight_itinerary 
                   WHERE flight_id = f.id) as itinerary
                  FROM bookings b
                  JOIN flights f ON b.flight_id = f.id
                  JOIN users u ON f.company_id = u.id
                  WHERE b.passenger_id = :user_id
                  ORDER BY b.booking_date DESC";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
        $stmt->execute();
        
        $bookings = array();
        
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $booking_item = array(
                "id" => $row['id'],
                "flightId" => $row['flight_id'],
                "flightName" => $row['flight_name'],
                "flightCode" => $row['flight_code'],
                "companyName" => $row['company_name'],
                "itinerary" => $row['itinerary'] ? explode(' → ', $row['itinerary']) : array(),
                "departureDate" => $row['departure_date'],
                "departureTime" => $row['departure_time'],
                "bookingStatus" => $row['booking_status'],
                "paymentStatus" => $row['payment_status'],
                "amountPaid" => floatval($row['amount_paid']),
                "bookingDate" => $row['booking_date']
            );
            
            array_push($bookings, $booking_item);
        }
        
        http_response_code(200);
        echo json_encode(array(
            "count" => count($bookings),
            "bookings" => $bookings
        ));
        
    } else {
        // Get company flight bookings - ONLY for this specific company
        $query = "SELECT b.*, f.flight_name, f.flight_code,
                  u.name as passenger_name, u.email as passenger_email, u.tel as passenger_tel
                  FROM bookings b
                  JOIN flights f ON b.flight_id = f.id
                  JOIN users u ON b.passenger_id = u.id
                  WHERE f.company_id = :user_id
                  ORDER BY b.booking_date DESC";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
        $stmt->execute();
        
        $bookings = array();
        
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $booking_item = array(
                "id" => $row['id'],
                "flightId" => $row['flight_id'],
                "flightName" => $row['flight_name'],
                "flightCode" => $row['flight_code'],
                "passengerName" => $row['passenger_name'],
                "passengerEmail" => $row['passenger_email'],
                "passengerTel" => $row['passenger_tel'],
                "bookingStatus" => $row['booking_status'],
                "paymentStatus" => $row['payment_status'],
                "amountPaid" => floatval($row['amount_paid']),
                "bookingDate" => $row['booking_date']
            );
            
            array_push($bookings, $booking_item);
        }
        
        http_response_code(200);
        echo json_encode(array(
            "count" => count($bookings),
            "bookings" => $bookings
        ));
    }
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Error: " . $e->getMessage()));
}
?>
