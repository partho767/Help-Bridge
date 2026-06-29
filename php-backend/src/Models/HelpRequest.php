<?php

namespace App\Models;

use PDO;

class HelpRequest {
    private $conn;
    private $table_name = "help_requests";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function list($filters = []) {
        $query = "SELECT hr.*, u.name as requester_name, h.name as helper_name 
                  FROM " . $this->table_name . " hr
                  JOIN users u ON hr.requester_id = u.id
                  LEFT JOIN users h ON hr.helper_id = h.id";
        
        $conditions = [];
        $params = [];

        if (isset($filters['status'])) {
            $conditions[] = "hr.status = :status";
            $params[':status'] = $filters['status'];
        }
        if (isset($filters['urgency'])) {
            $conditions[] = "hr.urgency = :urgency";
            $params[':urgency'] = $filters['urgency'];
        }
        if (isset($filters['category'])) {
            $conditions[] = "hr.category = :category";
            $params[':category'] = $filters['category'];
        }

        if (!empty($conditions)) {
            $query .= " WHERE " . implode(" AND ", $conditions);
        }

        $query .= " ORDER BY hr.created_at DESC";
        
        if (isset($filters['limit'])) {
            $query .= " LIMIT :limit";
        }

        $stmt = $this->conn->prepare($query);
        foreach ($params as $key => $val) {
            $stmt->bindValue($key, $val);
        }
        if (isset($filters['limit'])) {
            $stmt->bindValue(':limit', (int)$filters['limit'], PDO::PARAM_INT);
        }

        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getById($id) {
        $query = "SELECT hr.*, u.name as requester_name, h.name as helper_name 
                  FROM " . $this->table_name . " hr
                  JOIN users u ON hr.requester_id = u.id
                  LEFT JOIN users h ON hr.helper_id = h.id
                  WHERE hr.id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function create($data) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (title, description, category, urgency, location, latitude, longitude, requester_id) 
                  VALUES (:title, :description, :category, :urgency, :location, :latitude, :longitude, :requester_id) 
                  RETURNING *";
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(':title', $data['title']);
        $stmt->bindParam(':description', $data['description']);
        $stmt->bindParam(':category', $data['category']);
        $stmt->bindParam(':urgency', $data['urgency']);
        $stmt->bindParam(':location', $data['location']);
        $stmt->bindParam(':latitude', $data['latitude']);
        $stmt->bindParam(':longitude', $data['longitude']);
        $stmt->bindParam(':requester_id', $data['requester_id'], PDO::PARAM_INT);

        if ($stmt->execute()) {
            return $stmt->fetch();
        }
        return false;
    }

    public function update($id, $data) {
        $fields = [];
        $params = [':id' => $id];

        foreach ($data as $key => $value) {
            if (in_array($key, ['title', 'description', 'urgency', 'status', 'helper_id'])) {
                $fields[] = "$key = :$key";
                $params[":$key"] = $value;
            }
        }

        if (empty($fields)) return false;

        $query = "UPDATE " . $this->table_name . " SET " . implode(", ", $fields) . ", updated_at = CURRENT_TIMESTAMP WHERE id = :id RETURNING *";
        $stmt = $this->conn->prepare($query);
        foreach ($params as $key => $val) {
            $stmt->bindValue($key, $val);
        }

        if ($stmt->execute()) {
            return $stmt->fetch();
        }
        return false;
    }

    public function delete($id) {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id, PDO::PARAM_INT);
        return $stmt->execute();
    }
}
