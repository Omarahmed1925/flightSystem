<?php
/**
 * Create Flight API Endpoint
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
    echo json_encode(array("message" => "Unauthorized. Only companies can create flights"));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

// Validate required fields
if (empty($data->flight_name) || empty($data->fees) || empty($data->max_passengers) || empty($data->itinerary)) {
    http_response_code(400);
    echo json_encode(array("message" => "Required fields: flight_name, fees, max_passengers, itinerary"));
    exit();
}

try {
    $db->beginTransaction();
    
    // Generate unique flight code
    $flight_code = strtoupper(substr($user['name'], 0, 3)) . '-' . date('Ymd') . '-' . rand(1000, 9999);
    
    // Insert flight
    $query = "INSERT INTO flights (company_id, flight_name, flight_code, fees, max_passengers, departure_date, departure_time, arrival_date, arrival_time) 
              VALUES (:company_id, :flight_name, :flight_code, :fees, :max_passengers, :departure_date, :departure_time, :arrival_date, :arrival_time)";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(":company_id", $user['id']);
    $stmt->bindParam(":flight_name", $data->flight_name);
    $stmt->bindParam(":flight_code", $flight_code);
    $stmt->bindParam(":fees", $data->fees);
    $stmt->bindParam(":max_passengers", $data->max_passengers);
    $stmt->bindParam(":departure_date", $data->departure_date);
    $stmt->bindParam(":departure_time", $data->departure_time);
    $stmt->bindParam(":arrival_date", $data->arrival_date);
    $stmt->bindParam(":arrival_time", $data->arrival_time);
    
    $stmt->execute();
    $flight_id = $db->lastInsertId();
    
    // Insert itinerary
    $itinerary_query = "INSERT INTO flight_itinerary (flight_id, city, stop_order) VALUES (:flight_id, :city, :stop_order)";
    $itinerary_stmt = $db->prepare($itinerary_query);
    
    foreach ($data->itinerary as $index => $city) {
        $itinerary_stmt->bindParam(":flight_id", $flight_id);
        $itinerary_stmt->bindParam(":city", $city);
        $stop_order = $index + 1;
        $itinerary_stmt->bindParam(":stop_order", $stop_order);
        $itinerary_stmt->execute();
    }
    
    $db->commit();
    
    http_response_code(201);
    echo json_encode(array(
        "message" => "Flight created successfully",
        "flight_id" => $flight_id,
        "flight_code" => $flight_code
    ));
    
} catch(PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode(array("message" => "Failed to create flight: " . $e->getMessage()));
}
?>
