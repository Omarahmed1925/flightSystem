<?php
/**
 * Update Profile API Endpoint
 * Updates user profile information in the database
 */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';
include_once '../../api/middleware/auth.php';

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

// Verify authentication
$user = verifyAuth($db);
if (!$user) {
    http_response_code(401);
    echo json_encode(array("message" => "Unauthorized"));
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
if (empty($data->name) || empty($data->tel)) {
    http_response_code(400);
    echo json_encode(array("message" => "Name and phone number are required"));
    exit();
}

try {
    // Start transaction
    $db->beginTransaction();
    
    // Update users table
    $update_user_query = "UPDATE users SET name = :name, tel = :tel, updated_at = CURRENT_TIMESTAMP WHERE id = :user_id";
    $update_user_stmt = $db->prepare($update_user_query);
    $update_user_stmt->bindParam(":name", $data->name);
    $update_user_stmt->bindParam(":tel", $data->tel);
    $update_user_stmt->bindParam(":user_id", $user['id']);
    
    if (!$update_user_stmt->execute()) {
        throw new PDOException("Failed to update user information");
    }
    
    // Update type-specific table
    if ($user['user_type'] === 'company') {
        // Validate company-specific fields
        if (empty($data->bio) || empty($data->address) || empty($data->username)) {
            http_response_code(400);
            echo json_encode(array("message" => "Bio, address, and username are required for companies"));
            exit();
        }
        
        // Check if username is already taken by another company
        $check_username_query = "SELECT c.user_id FROM companies c 
                                JOIN users u ON c.user_id = u.id 
                                WHERE c.username = :username AND c.user_id != :user_id";
        $check_username_stmt = $db->prepare($check_username_query);
        $check_username_stmt->bindParam(":username", $data->username);
        $check_username_stmt->bindParam(":user_id", $user['id']);
        $check_username_stmt->execute();
        
        if ($check_username_stmt->rowCount() > 0) {
            http_response_code(409);
            echo json_encode(array("message" => "Username is already taken"));
            exit();
        }
        
        // Update companies table
        $update_company_query = "UPDATE companies SET 
                                bio = :bio, 
                                address = :address, 
                                location = :location, 
                                username = :username 
                                WHERE user_id = :user_id";
        $update_company_stmt = $db->prepare($update_company_query);
        $update_company_stmt->bindParam(":bio", $data->bio);
        $update_company_stmt->bindParam(":address", $data->address);
        $update_company_stmt->bindParam(":location", $data->location);
        $update_company_stmt->bindParam(":username", $data->username);
        $update_company_stmt->bindParam(":user_id", $user['id']);
        
        if (!$update_company_stmt->execute()) {
            throw new PDOException("Failed to update company information");
        }
        
    } else {
        // Update passenger specific fields
        $passenger_fields = [];
        $passenger_params = [':user_id' => $user['id']];

        if (isset($data->photo)) {
            $passenger_fields[] = "photo = :photo";
            $passenger_params[':photo'] = $data->photo;
        }
        if (isset($data->passport_img)) {
            $passenger_fields[] = "passport_img = :passport_img";
            $passenger_params[':passport_img'] = $data->passport_img;
        }

        if (!empty($passenger_fields)) {
            // Update passengers table
            $sql = "UPDATE passengers SET " . implode(", ", $passenger_fields) . " WHERE user_id = :user_id";
            $stmt = $db->prepare($sql);
            if (!$stmt->execute($passenger_params)) {
                throw new PDOException("Failed to update passenger information");
            }
        }
    }
    
    // Get updated user information
    $get_updated_query = "SELECT u.*, 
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
                         WHERE u.id = :user_id";
    
    $get_updated_stmt = $db->prepare($get_updated_query);
    $get_updated_stmt->bindParam(":user_id", $user['id']);
    $get_updated_stmt->execute();
    
    $updated_user = $get_updated_stmt->fetch(PDO::FETCH_ASSOC);
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode(array(
        "message" => "Profile updated successfully",
        "user" => array(
            "id" => $updated_user['id'],
            "email" => $updated_user['email'],
            "name" => $updated_user['name'],
            "tel" => $updated_user['tel'],
            "type" => $updated_user['user_type'],
            "account" => floatval($updated_user['account_balance']),
            "bio" => $updated_user['bio'],
            "address" => $updated_user['address'],
            "location" => $updated_user['location'],
            "username" => $updated_user['username'],
            "logo" => $updated_user['logo'],
            "photo" => $updated_user['photo'],
            "passport_img" => $updated_user['passport_img']
        )
    ));
    
} catch(PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
} catch(Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode(array("message" => "Error: " . $e->getMessage()));
}
?>