<?php
/**
 * Login API Endpoint
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed"));
    exit();
}

try {
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception("Database connection failed");
    }
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    exit();
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Error: " . $e->getMessage()));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

if (empty($data->email) || empty($data->password)) {
    http_response_code(400);
    echo json_encode(array("message" => "Email and password are required"));
    exit();
}

// Normalize email: trim whitespace and convert to lowercase
$email_input = trim($data->email);
$email_normalized = strtolower($email_input);
$password = $data->password;

try {
    // Try case-insensitive email match to handle both old and new registrations
    $query = "SELECT u.*, 
              CASE 
                WHEN u.user_type = 'company' THEN c.bio
                ELSE NULL 
              END as bio,
              CASE 
                WHEN u.user_type = 'company' THEN c.address
                ELSE NULL 
              END as address,
              CASE 
                WHEN u.user_type = 'company' THEN c.location
                ELSE NULL 
              END as location,
              CASE 
                WHEN u.user_type = 'company' THEN c.username
                ELSE NULL 
              END as username,
              CASE 
                WHEN u.user_type = 'company' THEN c.logo
                ELSE NULL 
              END as logo,
              CASE 
                WHEN u.user_type = 'passenger' THEN p.photo
                ELSE NULL 
              END as photo,
              CASE 
                WHEN u.user_type = 'passenger' THEN p.passport_img
                ELSE NULL 
              END as passport_img
              FROM users u
              LEFT JOIN companies c ON u.id = c.user_id AND u.user_type = 'company'
              LEFT JOIN passengers p ON u.id = p.user_id AND u.user_type = 'passenger'
              WHERE LOWER(TRIM(u.email)) = :email";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(":email", $email_normalized);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Check if password hash exists
        if (empty($row['password'])) {
            http_response_code(401);
            echo json_encode(array("message" => "Invalid email or password"));
            exit();
        }
        
        // Verify password
        if (password_verify($password, $row['password'])) {
            // Generate session token
            $session_token = bin2hex(random_bytes(32));
            $expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
            
            $session_query = "INSERT INTO sessions (user_id, session_token, expires_at) VALUES (:user_id, :token, :expires)";
            $session_stmt = $db->prepare($session_query);
            $session_stmt->bindParam(":user_id", $row['id'], PDO::PARAM_INT);
            $session_stmt->bindParam(":token", $session_token);
            $session_stmt->bindParam(":expires", $expires_at);
            $session_stmt->execute();
            
            http_response_code(200);
            echo json_encode(array(
                "message" => "Login successful",
                "token" => $session_token,
                "user" => array(
                    "id" => intval($row['id']),
                    "email" => $row['email'],
                    "name" => $row['name'],
                    "tel" => $row['tel'],
                    "type" => $row['user_type'],
                    "account" => floatval($row['account_balance']),
                    "bio" => $row['bio'],
                    "address" => $row['address'],
                    "location" => $row['location'],
                    "username" => $row['username'],
                    "logo" => $row['logo'],
                    "photo" => $row['photo'],
                    "passport_img" => $row['passport_img']
                )
            ));
        } else {
            http_response_code(401);
            echo json_encode(array("message" => "Invalid email or password"));
        }
    } else {
        http_response_code(401);
        echo json_encode(array("message" => "Invalid email or password"));
    }
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
