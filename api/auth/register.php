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

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

// Validate required fields
if (empty($data->email) || empty($data->password) || empty($data->name) || empty($data->user_type)) {
    http_response_code(400);
    echo json_encode(array("message" => "Required fields: email, password, name, user_type"));
    exit();
}

// Validate user type
if (!in_array($data->user_type, ['passenger', 'company'])) {
    http_response_code(400);
    echo json_encode(array("message" => "Invalid user type"));
    exit();
}

try {
    // Check if email already exists
    $check_query = "SELECT id FROM users WHERE email = :email";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":email", $data->email);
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
    
    $stmt->bindParam(":email", $data->email);
    $stmt->bindParam(":password", $hashed_password);
    $stmt->bindParam(":name", $data->name);
    $stmt->bindParam(":tel", $data->tel);
    $stmt->bindParam(":user_type", $data->user_type);
    
    $stmt->execute();
    $user_id = $db->lastInsertId();
    
    // Insert type-specific data
    if ($data->user_type === 'company') {
        $company_query = "INSERT INTO companies (user_id, bio, address, location, username) VALUES (:user_id, :bio, :address, :location, :username)";
        $company_stmt = $db->prepare($company_query);
        $company_stmt->bindParam(":user_id", $user_id);
        $company_stmt->bindParam(":bio", $data->bio);
        $company_stmt->bindParam(":address", $data->address);
        $company_stmt->bindParam(":location", $data->location);
        $company_stmt->bindParam(":username", $data->username);
        $company_stmt->execute();
    } else {
        $passenger_query = "INSERT INTO passengers (user_id) VALUES (:user_id)";
        $passenger_stmt = $db->prepare($passenger_query);
        $passenger_stmt->bindParam(":user_id", $user_id);
        $passenger_stmt->execute();
    }
    
    $db->commit();
    
    http_response_code(201);
    echo json_encode(array(
        "message" => "Registration successful",
        "user_id" => $user_id
    ));
    
} catch(PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode(array("message" => "Registration failed: " . $e->getMessage()));
}
?>
