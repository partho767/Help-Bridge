<?php

namespace App\Models;

use PDO;

class Message {
    private $conn;
    private $table_name = "messages";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function listByRequestId($requestId) {
        $query = "SELECT m.*, u.name as sender_name 
                  FROM " . $this->table_name . " m
                  JOIN users u ON m.sender_id = u.id
                  WHERE m.help_request_id = :request_id
                  ORDER BY m.created_at ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':request_id', $requestId, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function create($data) {
        $query = "INSERT INTO " . $this->table_name . " (help_request_id, sender_id, content) VALUES (:request_id, :sender_id, :content) RETURNING *";
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(':request_id', $data['help_request_id'], PDO::PARAM_INT);
        $stmt->bindParam(':sender_id', $data['sender_id'], PDO::PARAM_INT);
        $stmt->bindParam(':content', $data['content']);

        if ($stmt->execute()) {
            return $stmt->fetch();
        }
        return false;
    }

    public function getInbox($userId, $since = null) {
        if (!$since) {
            $since = date('Y-m-d H:i:s', strtotime('-7 days'));
        }

        $query = "SELECT m.*, u.name as sender_name, hr.title as request_title
                  FROM " . $this->table_name . " m
                  JOIN help_requests hr ON m.help_request_id = hr.id
                  JOIN users u ON m.sender_id = u.id
                  WHERE hr.requester_id = :user_id 
                  AND m.sender_id != :user_id
                  AND m.created_at > :since
                  ORDER BY m.created_at DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindParam(':since', $since);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}
