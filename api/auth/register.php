<?php
/**
 * Registration API Endpoint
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
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database connection error: " . $e->getMessage()));
    exit();
}

$data = json_decode(file_get_contents("php://input"));

// Check if JSON was parsed correctly
if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode(array("message" => "Invalid JSON data: " . json_last_error_msg()));
    exit();
}

// Validate required fields
if (empty($data->email) || empty($data->password) || empty($data->name) || empty($data->user_type)) {
    http_response_code(400);
    echo json_encode(array(
        "message" => "Required fields: email, password, name, user_type",
        "received" => array(
            "email" => !empty($data->email),
            "password" => !empty($data->password),
            "name" => !empty($data->name),
            "user_type" => !empty($data->user_type)
        )
    ));
    exit();
}

// Normalize email: trim whitespace and convert to lowercase
$email = trim(strtolower($data->email));

// Validate user type
if (!in_array($data->user_type, ['passenger', 'company'])) {
    http_response_code(400);
    echo json_encode(array("message" => "Invalid user type"));
    exit();
}

try {
    // Check if email already exists (case-insensitive)
    $check_query = "SELECT id FROM users WHERE LOWER(TRIM(email)) = :email";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":email", $email);
    $check_stmt->execute();
    
    if ($check_stmt->rowCount() > 0) {
        http_response_code(409);
        echo json_encode(array("message" => "Email already registered"));
        exit();
    }
    
    // Start transaction
    $db->beginTransaction();
    
    // Insert user
    $query = "INSERT INTO users (email, password, name, tel, user_type) VALUES (:email, :password, :name, :tel, :user_type)";
    $stmt = $db->prepare($query);
    
    $hashed_password = password_hash($data->password, PASSWORD_BCRYPT);
    
    // Handle tel field - can be null or empty
    $tel = !empty($data->tel) ? trim($data->tel) : null;
    
    $stmt->bindParam(":email", $email);
    $stmt->bindParam(":password", $hashed_password);
    $stmt->bindParam(":name", $data->name);
    $stmt->bindParam(":tel", $tel);
    $stmt->bindParam(":user_type", $data->user_type);
    
    if (!$stmt->execute()) {
        $errorInfo = $stmt->errorInfo();
        throw new PDOException("Failed to insert user: " . $errorInfo[2]);
    }
    
    $user_id = $db->lastInsertId();
    
    if (!$user_id || $user_id == 0) {
        throw new PDOException("Failed to get user ID after insertion");
    }
    
    // Insert type-specific data
    if ($data->user_type === 'company') {
        $company_query = "INSERT INTO companies (user_id, bio, address, location, username) VALUES (:user_id, :bio, :address, :location, :username)";
        $company_stmt = $db->prepare($company_query);
        $company_stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
        $bio = isset($data->bio) ? $data->bio : '';
        $address = isset($data->address) ? $data->address : '';
        $location = isset($data->location) ? $data->location : '';
        $username = isset($data->username) ? $data->username : '';
        $company_stmt->bindParam(":bio", $bio);
        $company_stmt->bindParam(":address", $address);
        $company_stmt->bindParam(":location", $location);
        $company_stmt->bindParam(":username", $username);
        
        if (!$company_stmt->execute()) {
            $errorInfo = $company_stmt->errorInfo();
            throw new PDOException("Failed to insert company data: " . $errorInfo[2]);
        }
    } else {
        $passenger_query = "INSERT INTO passengers (user_id) VALUES (:user_id)";
        $passenger_stmt = $db->prepare($passenger_query);
        $passenger_stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
        
        if (!$passenger_stmt->execute()) {
            $errorInfo = $passenger_stmt->errorInfo();
            throw new PDOException("Failed to insert passenger data: " . $errorInfo[2]);
        }
    }
    
    $db->commit();
    
    http_response_code(201);
    echo json_encode(array(
        "message" => "Registration successful",
        "user_id" => intval($user_id),
        "email" => $email
    ));
    
} catch(PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode(array(
        "message" => "Registration failed: " . $e->getMessage(),
        "error_code" => $e->getCode(),
        "error_info" => $e->errorInfo ?? null
    ));
} catch(Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode(array("message" => "Registration failed: " . $e->getMessage()));
}
?>
