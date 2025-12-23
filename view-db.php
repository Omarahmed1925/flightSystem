<?php
/**
 * Database Viewer - View all data in the database
 * Access at: http://localhost:8000/view-db.php
 */

require_once __DIR__ . '/config/database.php';

$db = new Database();
$conn = $db->getConnection();

if (!$conn) {
    die("Database connection failed!");
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Database Viewer - SkyWing</title>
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
            padding: 2rem;
            color: #e6f1ff;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
        }
        h1 {
            color: #64ffda;
            margin-bottom: 2rem;
            text-align: center;
        }
        .table-section {
            background: rgba(17, 34, 64, 0.9);
            border: 1px solid rgba(100, 255, 218, 0.2);
            border-radius: 10px;
            padding: 1.5rem;
            margin-bottom: 2rem;
        }
        .table-title {
            color: #64ffda;
            font-size: 1.5rem;
            margin-bottom: 1rem;
            padding-bottom: 0.5rem;
            border-bottom: 2px solid rgba(100, 255, 218, 0.3);
        }
        table {
            width: 100%;
            border-collapse: collapse;
            background: rgba(10, 25, 41, 0.5);
            border-radius: 8px;
            overflow: hidden;
        }
        th {
            background: rgba(100, 255, 218, 0.1);
            color: #64ffda;
            padding: 1rem;
            text-align: left;
            font-weight: 600;
            border-bottom: 2px solid rgba(100, 255, 218, 0.3);
        }
        td {
            padding: 0.75rem 1rem;
            border-bottom: 1px solid rgba(100, 255, 218, 0.1);
        }
        tr:hover {
            background: rgba(100, 255, 218, 0.05);
        }
        .empty {
            text-align: center;
            color: #8892b0;
            padding: 2rem;
            font-style: italic;
        }
        .badge {
            display: inline-block;
            padding: 0.25rem 0.75rem;
            border-radius: 12px;
            font-size: 0.85rem;
            font-weight: 500;
        }
        .badge-success {
            background: rgba(76, 175, 80, 0.2);
            color: #4caf50;
        }
        .badge-warning {
            background: rgba(255, 152, 0, 0.2);
            color: #ff9800;
        }
        .badge-info {
            background: rgba(33, 150, 243, 0.2);
            color: #2196f3;
        }
        .count {
            color: #64ffda;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🗄️ SkyWing Database Viewer</h1>
        
        <?php
        // Get all tables
        $tables = ['users', 'companies', 'passengers', 'flights', 'flight_itinerary', 'bookings', 'messages', 'sessions'];
        
        foreach ($tables as $tableName) {
            try {
                $stmt = $conn->query("SELECT * FROM $tableName LIMIT 100");
                $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                // Get total count
                $countStmt = $conn->query("SELECT COUNT(*) as total FROM $tableName");
                $total = $countStmt->fetch(PDO::FETCH_ASSOC)['total'];
                
                echo '<div class="table-section">';
                echo '<div class="table-title">' . ucfirst(str_replace('_', ' ', $tableName)) . ' <span class="count">(' . $total . ' records)</span></div>';
                
                if (count($rows) > 0) {
                    echo '<table>';
                    echo '<thead><tr>';
                    foreach (array_keys($rows[0]) as $column) {
                        echo '<th>' . htmlspecialchars($column) . '</th>';
                    }
                    echo '</tr></thead>';
                    echo '<tbody>';
                    
                    foreach ($rows as $row) {
                        echo '<tr>';
                        foreach ($row as $key => $value) {
                            if ($value === null) {
                                echo '<td style="color: #8892b0;">NULL</td>';
                            } elseif (in_array($key, ['password'])) {
                                echo '<td style="color: #8892b0;">••••••••</td>';
                            } elseif (strlen($value) > 50) {
                                echo '<td>' . htmlspecialchars(substr($value, 0, 50)) . '...</td>';
                            } else {
                                echo '<td>' . htmlspecialchars($value) . '</td>';
                            }
                        }
                        echo '</tr>';
                    }
                    echo '</tbody>';
                    echo '</table>';
                    
                    if ($total > 100) {
                        echo '<p style="margin-top: 1rem; color: #8892b0; text-align: center;">Showing first 100 of ' . $total . ' records</p>';
                    }
                } else {
                    echo '<div class="empty">No records found</div>';
                }
                
                echo '</div>';
            } catch (PDOException $e) {
                echo '<div class="table-section">';
                echo '<div class="table-title">' . ucfirst(str_replace('_', ' ', $tableName)) . '</div>';
                echo '<div class="empty">Error: ' . htmlspecialchars($e->getMessage()) . '</div>';
                echo '</div>';
            }
        }
        ?>
        
    </div>
</body>
</html>






