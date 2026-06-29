<?php

require_once __DIR__ . '/../src/Config/Database.php';
require_once __DIR__ . '/../src/Utils/Response.php';
require_once __DIR__ . '/../src/Models/User.php';
require_once __DIR__ . '/../src/Models/HelpRequest.php';
require_once __DIR__ . '/../src/Models/Message.php';
require_once __DIR__ . '/../src/Controllers/UserController.php';
require_once __DIR__ . '/../src/Controllers/HelpRequestController.php';
require_once __DIR__ . '/../src/Controllers/StatsController.php';

use App\Config\Database;
use App\Utils\Response;
use App\Controllers\UserController;
use App\Controllers\HelpRequestController;
use App\Controllers\StatsController;

// Simple Router
$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = str_replace('/api', '', $uri);

try {
    $database = new Database();
    $db = $database->getConnection();

    if ($uri === '/healthz' && $method === 'GET') {
        Response::json(['status' => 'ok']);
    }

    // Users
    if ($uri === '/users' && $method === 'GET') {
        (new UserController($db))->list();
    } elseif ($uri === '/users' && $method === 'POST') {
        (new UserController($db))->create();
    } elseif (preg_match('/^\/users\/(\d+)$/', $uri, $matches) && $method === 'GET') {
        (new UserController($db))->get($matches[1]);
    } elseif (preg_match('/^\/users\/(\d+)\/inbox$/', $uri, $matches) && $method === 'GET') {
        (new UserController($db))->inbox($matches[1]);
    }

    // Help Requests
    if ($uri === '/help-requests' && $method === 'GET') {
        (new HelpRequestController($db))->list();
    } elseif ($uri === '/help-requests' && $method === 'POST') {
        (new HelpRequestController($db))->create();
    } elseif (preg_match('/^\/help-requests\/(\d+)$/', $uri, $matches)) {
        if ($method === 'GET') {
            (new HelpRequestController($db))->get($matches[1]);
        } elseif ($method === 'PATCH') {
            (new HelpRequestController($db))->update($matches[1]);
        }
    } elseif (preg_match('/^\/help-requests\/(\d+)\/delete$/', $uri, $matches) && $method === 'DELETE') {
        (new HelpRequestController($db))->delete($matches[1]);
    } elseif (preg_match('/^\/help-requests\/(\d+)\/accept$/', $uri, $matches) && $method === 'POST') {
        (new HelpRequestController($db))->accept($matches[1]);
    } elseif (preg_match('/^\/help-requests\/(\d+)\/messages$/', $uri, $matches)) {
        if ($method === 'GET') {
            (new HelpRequestController($db))->listMessages($matches[1]);
        } elseif ($method === 'POST') {
            (new HelpRequestController($db))->createMessage($matches[1]);
        }
    }

    // Stats
    if ($uri === '/stats/summary' && $method === 'GET') {
        (new StatsController($db))->summary();
    } elseif ($uri === '/stats/recent-activity' && $method === 'GET') {
        (new StatsController($db))->recentActivity();
    } elseif ($uri === '/stats/emergency-alerts' && $method === 'GET') {
        (new StatsController($db))->emergencyAlerts();
    }

    Response::error("Not Found", 404);

} catch (\Exception $e) {
    Response::error($e->getMessage(), 500);
}
