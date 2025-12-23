<?php
/**
 * Authentication Middleware
 */

function verifyAuth($db) {
    $headers = getallheaders();
    $token = null;
    
    // Get token from Authorization header
    if (isset($headers['Authorization'])) {
        $auth_header = $headers['Authorization'];
        if (preg_match('/Bearer\s+(.*)$/i', $auth_header, $matches)) {
            $token = $matches[1];
        }
    }
    
    if (!$token) {
        return null;
    }
    
    try {
        // Verify token and get user
        $query = "SELECT u.*, s.expires_at 
                  FROM sessions s
                  JOIN users u ON s.user_id = u.id
                  WHERE s.session_token = :token 
                  AND s.expires_at > NOW()";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(":token", $token);
        $stmt->execute();
        
        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            // Ensure user_id is an integer
            $user['id'] = intval($user['id']);
            return $user;
        }
        
        return null;
    } catch(PDOException $e) {
        return null;
    }
}

function requireAuth($db, $user_type = null) {
    $user = verifyAuth($db);
    
    if (!$user) {
        http_response_code(401);
        echo json_encode(array("message" => "Unauthorized. Please login"));
        exit();
    }
    
    if ($user_type && $user['user_type'] !== $user_type) {
        http_response_code(403);
        echo json_encode(array("message" => "Forbidden. Insufficient permissions"));
        exit();
    }
    
    return $user;
}
?>
