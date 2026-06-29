<?php

namespace App\Controllers;

use App\Models\HelpRequest;
use App\Models\Message;
use App\Utils\Response;

class HelpRequestController {
    private $helpRequestModel;
    private $messageModel;

    public function __construct($db) {
        $this->helpRequestModel = new HelpRequest($db);
        $this->messageModel = new Message($db);
    }

    public function list() {
        $filters = [
            'status' => $_GET['status'] ?? null,
            'urgency' => $_GET['urgency'] ?? null,
            'category' => $_GET['category'] ?? null,
            'limit' => $_GET['limit'] ?? 50
        ];
        $requests = $this->helpRequestModel->list(array_filter($filters));
        Response::json($requests);
    }

    public function get($id) {
        $request = $this->helpRequestModel->getById($id);
        if ($request) {
            Response::json($request);
        } else {
            Response::error("Help request not found", 404);
        }
    }

    public function create() {
        $data = json_decode(file_get_contents("php://input"), true);
        $required = ['title', 'description', 'category', 'urgency', 'location', 'requester_id'];
        foreach ($required as $field) {
            if (!isset($data[$field])) {
                Response::error("Missing required field: $field");
            }
        }

        $request = $this->helpRequestModel->create($data);
        if ($request) {
            Response::json($request, 201);
        } else {
            Response::error("Failed to create help request");
        }
    }

    public function update($id) {
        $data = json_decode(file_get_contents("php://input"), true);
        $request = $this->helpRequestModel->update($id, $data);
        if ($request) {
            Response::json($request);
        } else {
            Response::error("Failed to update help request or not found", 404);
        }
    }

    public function delete($id) {
        if ($this->helpRequestModel->delete($id)) {
            Response::json(['success' => true]);
        } else {
            Response::error("Failed to delete help request or not found", 404);
        }
    }

    public function accept($id) {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['helperId'])) {
            Response::error("Missing helperId");
        }

        $current = $this->helpRequestModel->getById($id);
        if (!$current || $current['status'] !== 'open') {
            Response::error("Request cannot be accepted", 400);
        }

        $updated = $this->helpRequestModel->update($id, [
            'status' => 'accepted',
            'helper_id' => $data['helperId']
        ]);

        if ($updated) {
            Response::json($updated);
        } else {
            Response::error("Failed to accept request");
        }
    }

    public function listMessages($id) {
        $messages = $this->messageModel->listByRequestId($id);
        Response::json($messages);
    }

    public function createMessage($id) {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['senderId']) || !isset($data['content'])) {
            Response::error("Missing required fields");
        }

        $data['help_request_id'] = $id;
        $message = $this->messageModel->create($data);
        if ($message) {
            Response::json($message, 201);
        } else {
            Response::error("Failed to send message");
        }
    }
}
