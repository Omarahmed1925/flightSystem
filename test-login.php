<?php
/**
 * Test Login - Debug password verification
 * This file helps debug login issues
 */

require_once __DIR__ . '/config/database.php';

$db = new Database();
$conn = $db->getConnection();

if (!$conn) {
    die("Database connection failed!");
}

// Get test email from query string
$test_email = isset($_GET['email']) ? trim(strtolower($_GET['email'])) : null;
$test_password = isset($_GET['password']) ? $_GET['password'] : null;

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Debug Tool</title>
    <style>
        body {
            font-family: monospace;
            padding: 2rem;
            background: #1a1a1a;
            color: #0f0;
        }
        .section {
            background: #2a2a2a;
            padding: 1rem;
            margin: 1rem 0;
            border: 1px solid #0f0;
        }
        h2 { color: #0ff; }
        .error { color: #f00; }
        .success { color: #0f0; }
        form { margin: 1rem 0; }
        input { padding: 0.5rem; margin: 0.5rem; }
        button { padding: 0.5rem 1rem; background: #0f0; color: #000; border: none; cursor: pointer; }
    </style>
</head>
<body>
    <h1>Login Debug Tool</h1>
    
    <form method="GET">
        <label>Email: <input type="email" name="email" value="<?php echo htmlspecialchars($test_email ?? ''); ?>" required></label><br>
        <label>Password: <input type="password" name="password" value="<?php echo htmlspecialchars($test_password ?? ''); ?>" required></label><br>
        <button type="submit">Test Login</button>
    </form>
    
    <?php if ($test_email && $test_password): ?>
        <div class="section">
            <h2>Test Results</h2>
            <?php
            try {
                $email_normalized = strtolower(trim($test_email));
                
                $query = "SELECT u.*, 
                          CASE 
                            WHEN u.user_type = 'company' THEN c.bio
                            ELSE NULL 
                          END as bio
                          FROM users u
                          LEFT JOIN companies c ON u.id = c.user_id AND u.user_type = 'company'
                          LEFT JOIN passengers p ON u.id = p.user_id AND u.user_type = 'passenger'
                          WHERE LOWER(TRIM(u.email)) = :email";
                
                $stmt = $conn->prepare($query);
                $stmt->bindParam(":email", $email_normalized);
                $stmt->execute();
                
                if ($stmt->rowCount() > 0) {
                    $row = $stmt->fetch(PDO::FETCH_ASSOC);
                    
                    echo "<p class='success'>✓ User found in database</p>";
                    echo "<p>User ID: " . htmlspecialchars($row['id']) . "</p>";
                    echo "<p>Email (stored): " . htmlspecialchars($row['email']) . "</p>";
                    echo "<p>Email (normalized): " . htmlspecialchars($email_normalized) . "</p>";
                    echo "<p>User Type: " . htmlspecialchars($row['user_type']) . "</p>";
                    echo "<p>Password Hash (first 20 chars): " . htmlspecialchars(substr($row['password'], 0, 20)) . "...</p>";
                    
                    if (empty($row['password'])) {
                        echo "<p class='error'>✗ ERROR: Password hash is empty!</p>";
                    } else {
                        $password_verify = password_verify($test_password, $row['password']);
                        
                        if ($password_verify) {
                            echo "<p class='success'>✓ Password verification: SUCCESS</p>";
                        } else {
                            echo "<p class='error'>✗ Password verification: FAILED</p>";
                            echo "<p>Testing password: " . htmlspecialchars($test_password) . "</p>";
                            
                            // Try to rehash if needed
                            if (password_needs_rehash($row['password'], PASSWORD_BCRYPT)) {
                                echo "<p class='error'>⚠ Password needs rehashing (old algorithm)</p>";
                            }
                        }
                    }
                } else {
                    echo "<p class='error'>✗ User not found in database</p>";
                    echo "<p>Searched for: " . htmlspecialchars($email_normalized) . "</p>";
                    
                    // Show all users
                    $all_users = $conn->query("SELECT id, email, user_type FROM users LIMIT 10");
                    echo "<p>Sample users in database:</p><ul>";
                    while ($u = $all_users->fetch(PDO::FETCH_ASSOC)) {
                        echo "<li>ID: {$u['id']}, Email: {$u['email']}, Type: {$u['user_type']}</li>";
                    }
                    echo "</ul>";
                }
            } catch(PDOException $e) {
                echo "<p class='error'>Database error: " . htmlspecialchars($e->getMessage()) . "</p>";
            }
            ?>
        </div>
    <?php endif; ?>
    
    <div class="section">
        <h2>All Users in Database</h2>
        <?php
        try {
            $all_users = $conn->query("SELECT id, email, user_type, LENGTH(password) as pwd_length FROM users");
            echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
            echo "<tr><th>ID</th><th>Email</th><th>Type</th><th>Password Hash Length</th></tr>";
            while ($u = $all_users->fetch(PDO::FETCH_ASSOC)) {
                echo "<tr>";
                echo "<td>" . htmlspecialchars($u['id']) . "</td>";
                echo "<td>" . htmlspecialchars($u['email']) . "</td>";
                echo "<td>" . htmlspecialchars($u['user_type']) . "</td>";
                echo "<td>" . htmlspecialchars($u['pwd_length']) . "</td>";
                echo "</tr>";
            }
            echo "</table>";
        } catch(PDOException $e) {
            echo "<p class='error'>Error: " . htmlspecialchars($e->getMessage()) . "</p>";
        }
        ?>
    </div>
</body>
</html>

