<?php

namespace App\Config;

use PDO;
use PDOException;

class Database {
    private $host;
    private $db_name;
    private $username;
    private $password;
    private $port;
    public $conn;

    public function __construct() {
        $url = getenv('DATABASE_URL');
        if ($url) {
            $dbopts = parse_url($url);
            $this->host = $dbopts['host'];
            $this->port = $dbopts['port'] ?? 5432;
            $this->username = $dbopts['user'];
            $this->password = $dbopts['pass'];
            $this->db_name = ltrim($dbopts['path'], '/');
        } else {
            // Default fallback or throw error
            throw new \Exception("DATABASE_URL environment variable is not set.");
        }
    }

    public function getConnection() {
        $this->conn = null;

        try {
            $dsn = "pgsql:host=" . $this->host . ";port=" . $this->port . ";dbname=" . $this->db_name;
            $this->conn = new PDO($dsn, $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
        }

        return $this->conn;
    }
}
