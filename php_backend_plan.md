# Help-Bridge PHP Backend Architecture and Database Schema Design

## 1. Introduction

This document outlines the proposed architecture and database schema for the Help-Bridge project's PHP backend. The goal is to replicate the functionality defined in the existing OpenAPI specification and Drizzle ORM schemas, ensuring a robust and scalable API.

## 2. Architectural Overview

The PHP backend will be designed as a RESTful API, adhering to the principles of statelessness and resource-oriented URLs. A lightweight approach will be taken initially, focusing on core API logic and database interaction. A simple routing mechanism will dispatch requests to appropriate controller functions.

### 2.1 Components

*   **Router:** Handles incoming HTTP requests and maps them to specific controller actions.
*   **Controllers:** Contain the business logic for each API endpoint, interacting with services and models.
*   **Services/Models:** Encapsulate database operations and data manipulation logic.
*   **Database:** PostgreSQL, as per the existing project's Drizzle ORM configuration.
*   **Authentication (Future Consideration):** Token-based authentication (e.g., JWT) for securing API endpoints.
*   **Error Handling:** Standardized JSON error responses for API consumers.

## 3. Database Schema Design

The database schema will closely follow the existing Drizzle ORM definitions for PostgreSQL. The following tables will be created:

### 3.1 `users` Table

This table stores user information.

| Column Name   | Data Type         | Constraints          | Description                               |
| :------------ | :---------------- | :------------------- | :---------------------------------------- |
| `id`          | `SERIAL`          | `PRIMARY KEY`        | Unique identifier for the user          |
| `name`        | `VARCHAR(255)`    | `NOT NULL`           | User's full name                          |
| `email`       | `VARCHAR(255)`    | `NOT NULL`, `UNIQUE` | User's email address (unique)             |
| `avatar_url`  | `VARCHAR(255)`    | `NULLABLE`           | URL to the user's avatar image            |
| `location`    | `VARCHAR(255)`    | `NULLABLE`           | User's geographical location              |
| `help_count`  | `INTEGER`         | `NOT NULL`, `DEFAULT 0` | Number of help requests the user has assisted with |
| `created_at`  | `TIMESTAMP`       | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Timestamp of user creation                |

### 3.2 `help_requests` Table

This table stores information about help requests.

| Column Name   | Data Type         | Constraints          | Description                               |
| :------------ | :---------------- | :------------------- | :---------------------------------------- |
| `id`          | `SERIAL`          | `PRIMARY KEY`        | Unique identifier for the help request    |
| `title`       | `VARCHAR(255)`    | `NOT NULL`           | Title of the help request                 |
| `description` | `TEXT`            | `NOT NULL`           | Detailed description of the request       |
| `category`    | `VARCHAR(50)`     | `NOT NULL`           | Category of help (e.g., medicine, blood)  |
| `urgency`     | `VARCHAR(50)`     | `NOT NULL`           | Urgency level (e.g., low, emergency)      |
| `status`      | `VARCHAR(50)`     | `NOT NULL`, `DEFAULT 'open'` | Current status (e.g., open, accepted)     |
| `location`    | `VARCHAR(255)`    | `NOT NULL`           | Location relevant to the help request     |
| `latitude`    | `DOUBLE PRECISION`| `NULLABLE`           | Latitude of the request location          |
| `longitude`   | `DOUBLE PRECISION`| `NULLABLE`           | Longitude of the request location         |
| `requester_id`| `INTEGER`         | `NOT NULL`, `FOREIGN KEY (users.id)` | ID of the user who made the request       |
| `helper_id`   | `INTEGER`         | `NULLABLE`, `FOREIGN KEY (users.id)` | ID of the user who accepted the request   |
| `created_at`  | `TIMESTAMP`       | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Timestamp of request creation             |
| `updated_at`  | `TIMESTAMP`       | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Last update timestamp                     |

### 3.3 `messages` Table

This table stores messages exchanged within help requests.

| Column Name     | Data Type         | Constraints          | Description                               |
| :-------------- | :---------------- | :------------------- | :---------------------------------------- |
| `id`            | `SERIAL`          | `PRIMARY KEY`        | Unique identifier for the message         |
| `help_request_id` | `INTEGER`         | `NOT NULL`, `FOREIGN KEY (help_requests.id)` | ID of the help request this message belongs to |
| `sender_id`     | `INTEGER`         | `NOT NULL`, `FOREIGN KEY (users.id)` | ID of the user who sent the message       |
| `content`       | `TEXT`            | `NOT NULL`           | Content of the message                    |
| `created_at`    | `TIMESTAMP`       | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Timestamp of message creation             |

## 4. SQL DDL for Database Creation

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    avatar_url VARCHAR(255),
    location VARCHAR(255),
    help_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE help_requests (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL, -- e.g., medicine, blood, ride, tutoring, food, other
    urgency VARCHAR(50) NOT NULL, -- e.g., low, medium, high, emergency
    status VARCHAR(50) NOT NULL DEFAULT 'open', -- e.g., open, accepted, completed, cancelled
    location VARCHAR(255) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    requester_id INTEGER NOT NULL REFERENCES users(id),
    helper_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    help_request_id INTEGER NOT NULL REFERENCES help_requests(id) ON DELETE CASCADE,
    sender_id INTEGER NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## 5. API Endpoints (PHP Implementation Strategy)

Each endpoint identified in `openapi.yaml` will correspond to a PHP script or function. A `public/index.php` will serve as the entry point, handling routing and dispatching requests. A basic structure might look like:

```
/public
    index.php
/src
    /Controllers
        UserController.php
        HelpRequestController.php
        MessageController.php
        StatsController.php
    /Models
        User.php
        HelpRequest.php
        Message.php
    /Config
        Database.php
    /Utils
        Response.php
        Auth.php (Future)
```

This structure allows for clear separation of concerns and maintainability. Input validation and sanitization will be performed in controllers, and database interactions will be handled by model classes. Error handling will ensure appropriate HTTP status codes and JSON responses.

## 6. Next Steps

With the architecture and schema planned, the next phase will involve implementing the PHP backend code, starting with database connection and basic CRUD operations for users and help requests.
