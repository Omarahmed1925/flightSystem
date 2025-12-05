<?php
/**
 * Database Configuration
 * SkyWing Flight Booking System
 */

class Database {
    private $host = "localhost";
    private $db_name = "skywing_db";
    private $username = "root";
    private $password = "";
    public $conn;

    public function getConnection() {
        $this->conn = null;

        try {
            // Check if PDO MySQL is available
            if (!extension_loaded('pdo_mysql')) {
                throw new PDOException("PDO MySQL extension is not loaded. Please enable it in php.ini");
            }
            
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->exec("set names utf8");
        } catch(PDOException $exception) {
            // Don't output error here - let the calling code handle it
            // This prevents "headers already sent" errors
            error_log("Database connection error: " . $exception->getMessage());
            throw $exception;
        }

        return $this->conn;
    }
}
?>
