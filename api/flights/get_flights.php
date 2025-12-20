<?php
/**
 * Get Flights API Endpoint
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

// Get query parameters
$company_id = isset($_GET['company_id']) ? $_GET['company_id'] : null;
$status = isset($_GET['status']) ? $_GET['status'] : 'active';
$from = isset($_GET['from']) ? $_GET['from'] : null;
$to = isset($_GET['to']) ? $_GET['to'] : null;

try {
    // Ensure user_id is an integer
    $user_id = intval($user['id']);
    
    if ($user['user_type'] === 'company') {
        // Companies can only see their own flights - ONLY flights created by this company
        $query = "SELECT f.*, u.name as company_name,
                  (SELECT GROUP_CONCAT(city ORDER BY stop_order SEPARATOR ' → ') 
                   FROM flight_itinerary 
                   WHERE flight_id = f.id) as itinerary
                  FROM flights f
                  JOIN users u ON f.company_id = u.id
                  WHERE f.company_id = :user_id";
        
        if ($status) {
            $query .= " AND f.status = :status";
        }
        
        // Filter by route for company's own flights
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
        $stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
        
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
        
    } else {
        // Passengers can see all active flights from all companies (for booking)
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
            $company_id_int = intval($company_id);
            $stmt->bindParam(":company_id", $company_id_int, PDO::PARAM_INT);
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
