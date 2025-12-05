<?php
/**
 * SkyWing Installation Script
 * Run this file once to set up the database
 */

// Database configuration - reads from config/database.php
require_once __DIR__ . '/config/database.php';

$db = new Database();
$conn = $db->getConnection();

// Get connection details for initial connection (before database exists)
$host = "localhost";
$username = "root";
$password = "";
$db_name = "skywing_db";

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SkyWing Installation</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #0a1929 0%, #1a3a5a 50%, #2d5a87 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 2rem;
        }
        .container {
            background: rgba(17, 34, 64, 0.9);
            border: 1px solid rgba(100, 255, 218, 0.2);
            border-radius: 20px;
            padding: 3rem;
            max-width: 700px;
            width: 100%;
            color: #e6f1ff;
        }
        h1 {
            color: #64ffda;
            margin-bottom: 2rem;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
        }
        .status {
            padding: 1rem;
            border-radius: 8px;
            margin-bottom: 1rem;
        }
        .success {
            background: rgba(76, 175, 80, 0.2);
            border: 1px solid #4caf50;
            color: #4caf50;
        }
        .error {
            background: rgba(244, 67, 54, 0.2);
            border: 1px solid #f44336;
            color: #f44336;
        }
        .info {
            background: rgba(33, 150, 243, 0.2);
            border: 1px solid #2196f3;
            color: #2196f3;
        }
        .warning {
            background: rgba(255, 152, 0, 0.2);
            border: 1px solid #ff9800;
            color: #ff9800;
        }
        .btn {
            background: linear-gradient(135deg, #64ffda, #4a90e2);
            color: #0a1929;
            padding: 1rem 2rem;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 1rem;
            font-weight: 600;
            width: 100%;
            margin-top: 1rem;
            transition: transform 0.2s;
        }
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(100, 255, 218, 0.5);
        }
        .btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        pre {
            background: rgba(10, 25, 41, 0.5);
            padding: 1rem;
            border-radius: 8px;
            overflow-x: auto;
            margin: 1rem 0;
            font-size: 0.9rem;
        }
        ul {
            margin-left: 2rem;
            margin-top: 0.5rem;
        }
        a {
            color: #64ffda;
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>✈️ SkyWing Installation</h1>
        
        <?php
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            try {
                // Connect to MySQL (without database)
                $conn = new PDO("mysql:host=$host", $username, $password);
                $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                
                echo '<div class="status success">✓ Connected to MySQL successfully</div>';
                
                // Create database
                $conn->exec("CREATE DATABASE IF NOT EXISTS $db_name CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                echo '<div class="status success">✓ Database created: ' . htmlspecialchars($db_name) . '</div>';
                
                // Connect to the new database
                $conn->exec("USE $db_name");
                
                // Read schema file
                $schemaFile = __DIR__ . '/database/schema.sql';
                if (!file_exists($schemaFile)) {
                    throw new Exception("Schema file not found: $schemaFile");
                }
                
                $schema = file_get_contents($schemaFile);
                
                // Remove CREATE DATABASE and USE statements (already handled)
                $schema = preg_replace('/CREATE DATABASE.*?;/is', '', $schema);
                $schema = preg_replace('/USE\s+\w+;/i', '', $schema);
                
                // Remove comments
                $schema = preg_replace('/--.*$/m', '', $schema);
                $schema = preg_replace('/\/\*.*?\*\//s', '', $schema);
                
                // Split into individual statements
                $statements = preg_split('/;\s*(?=\w)/', $schema);
                
                $executed = 0;
                $skipped = 0;
                
                foreach ($statements as $statement) {
                    $statement = trim($statement);
                    
                    // Skip empty statements and comments
                    if (empty($statement) || strlen($statement) < 10) {
                        continue;
                    }
                    
                    // Skip CREATE DATABASE and USE statements
                    if (preg_match('/^(CREATE DATABASE|USE)\s+/i', $statement)) {
                        continue;
                    }
                    
                    try {
                        $conn->exec($statement);
                        $executed++;
                    } catch(PDOException $e) {
                        // Ignore "table already exists" errors
                        if (strpos($e->getMessage(), 'already exists') !== false || 
                            strpos($e->getMessage(), 'Duplicate') !== false) {
                            $skipped++;
                            continue;
                        }
                        // For other errors, show warning but continue
                        echo '<div class="status warning">⚠ Warning: ' . htmlspecialchars(substr($e->getMessage(), 0, 100)) . '</div>';
                    }
                }
                
                echo '<div class="status success">✓ Executed ' . $executed . ' SQL statements';
                if ($skipped > 0) {
                    echo ' (skipped ' . $skipped . ' existing tables)';
                }
                echo '</div>';
                
                // Verify tables were created
                $tables = ['users', 'passengers', 'companies', 'flights', 'flight_itinerary', 'bookings', 'messages', 'sessions'];
                $createdTables = [];
                foreach ($tables as $table) {
                    $stmt = $conn->query("SHOW TABLES LIKE '$table'");
                    if ($stmt->rowCount() > 0) {
                        $createdTables[] = $table;
                    }
                }
                
                if (count($createdTables) === count($tables)) {
                    echo '<div class="status success">✓ All ' . count($tables) . ' tables created successfully</div>';
                } else {
                    echo '<div class="status warning">⚠ Only ' . count($createdTables) . ' of ' . count($tables) . ' tables found</div>';
                }
                
                // Check if sample data exists
                $stmt = $conn->query("SELECT COUNT(*) as count FROM users");
                $userCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
                
                if ($userCount > 0) {
                    echo '<div class="status success">✓ Sample data inserted (' . $userCount . ' users)</div>';
                    
                    echo '<div class="status info">';
                    echo '<h3>Test Accounts Created:</h3>';
                    echo '<pre>';
                    echo "Company Account:\n";
                    echo "Email: company@test.com\n";
                    echo "Password: 123456\n\n";
                    echo "Passenger Account:\n";
                    echo "Email: passenger@test.com\n";
                    echo "Password: 123456";
                    echo '</pre>';
                    echo '</div>';
                } else {
                    echo '<div class="status warning">⚠ No sample data found. Tables may already exist.</div>';
                }
                
                echo '<div class="status success">';
                echo '<h3>✓ Installation Complete!</h3>';
                echo '<p style="margin-top: 1rem;">You can now use the application.</p>';
                echo '<p style="margin-top: 0.5rem;"><strong>For security, delete this install.php file after installation.</strong></p>';
                echo '<p style="margin-top: 1rem;"><a href="index.html">→ Go to Homepage</a> | <a href="pages/login.html">→ Go to Login</a></p>';
                echo '</div>';
                
            } catch(PDOException $e) {
                $errorMsg = $e->getMessage();
                echo '<div class="status error">';
                echo '<strong>✗ Database Error:</strong><br>';
                echo htmlspecialchars($errorMsg);
                echo '</div>';
                
                echo '<div class="status info">';
                echo '<p><strong>Common Issues & Solutions:</strong></p>';
                echo '<ul>';
                
                if (strpos($errorMsg, 'could not find driver') !== false || strpos($errorMsg, 'PDO') !== false) {
                    echo '<li><strong>PDO MySQL not enabled:</strong> <a href="check-pdo.php">Check PDO Status</a></li>';
                    echo '<li>Run: <code>enable_pdo.bat</code> or edit php.ini</li>';
                } elseif (strpos($errorMsg, 'Access denied') !== false) {
                    echo '<li><strong>Wrong credentials:</strong> Update config/database.php</li>';
                    echo '<li>Default: username="root", password=""</li>';
                } elseif (strpos($errorMsg, 'Connection refused') !== false || strpos($errorMsg, 'Can\'t connect') !== false) {
                    echo '<li><strong>MySQL not running:</strong> Start MySQL service</li>';
                    echo '<li>Or use XAMPP/WAMP and start MySQL from control panel</li>';
                } else {
                    echo '<li>Check MySQL is running</li>';
                    echo '<li>Verify credentials in config/database.php</li>';
                    echo '<li>Check PDO MySQL extension: <a href="check-pdo.php">check-pdo.php</a></li>';
                }
                
                echo '</ul>';
                echo '</div>';
            } catch(Exception $e) {
                echo '<div class="status error">✗ Error: ' . htmlspecialchars($e->getMessage()) . '</div>';
            }
        } else {
            // Check PDO before showing form
            $pdoAvailable = extension_loaded('pdo') && extension_loaded('pdo_mysql');
            ?>
            
            <?php if (!$pdoAvailable): ?>
            <div class="status error">
                <strong>⚠ PDO MySQL Extension Not Enabled</strong>
                <p style="margin-top: 0.5rem;">Please enable PDO MySQL before installing the database.</p>
                <p style="margin-top: 0.5rem;"><a href="check-pdo.php">→ Check PDO Status</a></p>
            </div>
            <?php else: ?>
            <div class="status success">
                ✓ PDO MySQL extension is enabled
            </div>
            <?php endif; ?>
            
            <div class="status info">
                <h3>Before Installation:</h3>
                <ul>
                    <li>Make sure MySQL server is running</li>
                    <li>Default credentials: root / (empty password)</li>
                    <li>Update <code>config/database.php</code> if your MySQL uses different credentials</li>
                    <li>This will create the database and all required tables</li>
                </ul>
            </div>
            
            <form method="POST">
                <button type="submit" class="btn" <?php echo !$pdoAvailable ? 'disabled' : ''; ?>>
                    <?php echo $pdoAvailable ? 'Install Database' : 'PDO MySQL Not Available'; ?>
                </button>
            </form>
            <?php
        }
        ?>
    </div>
</body>
</html>
