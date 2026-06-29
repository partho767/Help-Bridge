<?php

namespace App\Controllers;

use App\Utils\Response;
use PDO;

class StatsController {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function summary() {
        $stats = [
            'totalUsers' => $this->getCount('users'),
            'totalRequests' => $this->getCount('help_requests'),
            'activeRequests' => $this->getCount('help_requests', "status = 'open'"),
            'completedRequests' => $this->getCount('help_requests', "status = 'completed'"),
            'emergencyRequests' => $this->getCount('help_requests', "urgency = 'emergency' AND status = 'open'"),
            'totalHelpers' => $this->getCount('users', "help_count > 0")
        ];
        Response::json($stats);
    }

    public function recentActivity() {
        $limit = $_GET['limit'] ?? 10;
        $query = "SELECT hr.*, u.name as requester_name 
                  FROM help_requests hr
                  JOIN users u ON hr.requester_id = u.id
                  ORDER BY hr.updated_at DESC 
                  LIMIT :limit";
        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->execute();
        Response::json($stmt->fetchAll());
    }

    public function emergencyAlerts() {
        $query = "SELECT hr.*, u.name as requester_name 
                  FROM help_requests hr
                  JOIN users u ON hr.requester_id = u.id
                  WHERE hr.urgency = 'emergency' AND hr.status = 'open'
                  ORDER BY hr.created_at DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        Response::json($stmt->fetchAll());
    }

    private function getCount($table, $condition = "1=1") {
        $query = "SELECT COUNT(*) FROM $table WHERE $condition";
        $stmt = $this->conn->query($query);
        return (int)$stmt->fetchColumn();
    }
}
