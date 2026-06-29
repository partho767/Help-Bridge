<?php

namespace App\Controllers;

use App\Models\User;
use App\Models\Message;
use App\Utils\Response;

class UserController {
    private $userModel;
    private $messageModel;

    public function __construct($db) {
        $this->userModel = new User($db);
        $this->messageModel = new Message($db);
    }

    public function list() {
        $users = $this->userModel->list();
        Response::json($users);
    }

    public function get($id) {
        $user = $this->userModel->getById($id);
        if ($user) {
            Response::json($user);
        } else {
            Response::error("User not found", 404);
        }
    }

    public function create() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['name']) || !isset($data['email'])) {
            Response::error("Missing required fields");
        }

        $user = $this->userModel->create($data);
        if ($user) {
            Response::json($user, 201);
        } else {
            Response::error("Failed to create user");
        }
    }

    public function inbox($id) {
        $since = $_GET['since'] ?? null;
        $messages = $this->messageModel->getInbox($id, $since);
        Response::json($messages);
    }
}
