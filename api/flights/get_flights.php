<?php
/**
 * Get Flights API Endpoint
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

// Get query parameters
$company_id = isset($_GET['company_id']) ? $_GET['company_id'] : null;
$status = isset($_GET['status']) ? $_GET['status'] : 'active';
$from = isset($_GET['from']) ? $_GET['from'] : null;
$to = isset($_GET['to']) ? $_GET['to'] : null;

try {
    $query = "SELECT f.*, u.name as company_name,
              (SELECT GROUP_CONCAT(city ORDER BY stop_order SEPARATOR ' → ') 
               FROM flight_itinerary 
               WHERE flight_id = f.id) as itinerary
              FROM flights f
              JOIN users u ON f.company_id = u.id
              WHERE 1=1";
    
    if ($company_id) {
        $query .= " AND f.company_id = :company_id";
    }
    
    if ($status) {
        $query .= " AND f.status = :status";
    }
    
    // Filter by route
    if ($from || $to) {
        $query .= " AND f.id IN (
            SELECT DISTINCT fi1.flight_id 
            FROM flight_itinerary fi1";
        
        if ($from && $to) {
            $query .= " JOIN flight_itinerary fi2 ON fi1.flight_id = fi2.flight_id
                       WHERE fi1.city LIKE :from 
                       AND fi2.city LIKE :to 
                       AND fi1.stop_order < fi2.stop_order";
        } elseif ($from) {
            $query .= " WHERE fi1.city LIKE :from AND fi1.stop_order = 1";
        } else {
            $query .= " WHERE fi1.city LIKE :to 
                       AND fi1.stop_order = (SELECT MAX(stop_order) FROM flight_itinerary WHERE flight_id = fi1.flight_id)";
        }
        
        $query .= ")";
    }
    
    $query .= " ORDER BY f.departure_date DESC, f.departure_time DESC";
    
    $stmt = $db->prepare($query);
    
    if ($company_id) {
        $stmt->bindParam(":company_id", $company_id);
    }
    
    if ($status) {
        $stmt->bindParam(":status", $status);
    }
    
    if ($from) {
        $from_param = "%$from%";
        $stmt->bindParam(":from", $from_param);
    }
    
    if ($to) {
        $to_param = "%$to%";
        $stmt->bindParam(":to", $to_param);
    }
    
    $stmt->execute();
    
    $flights = array();
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $flight_item = array(
            "id" => $row['id'],
            "name" => $row['flight_name'],
            "code" => $row['flight_code'],
            "companyId" => $row['company_id'],
            "companyName" => $row['company_name'],
            "fees" => floatval($row['fees']),
            "maxPassengers" => intval($row['max_passengers']),
            "registeredPassengers" => intval($row['registered_passengers']),
            "pendingPassengers" => intval($row['pending_passengers']),
            "availableSeats" => intval($row['max_passengers']) - intval($row['registered_passengers']),
            "itinerary" => $row['itinerary'] ? explode(' → ', $row['itinerary']) : array(),
            "departureDate" => $row['departure_date'],
            "departureTime" => $row['departure_time'],
            "arrivalDate" => $row['arrival_date'],
            "arrivalTime" => $row['arrival_time'],
            "status" => $row['status']
        );
        
        array_push($flights, $flight_item);
    }
    
    http_response_code(200);
    echo json_encode(array(
        "count" => count($flights),
        "flights" => $flights
    ));
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Error: " . $e->getMessage()));
}
?>
