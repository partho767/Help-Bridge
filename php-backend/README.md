# Help-Bridge PHP Backend

This is the PHP implementation of the Help-Bridge backend API. It replicates the functionality of the original Node.js backend using pure PHP and PDO for database interactions.

## Prerequisites

*   PHP 8.0 or higher
*   PostgreSQL database
*   `DATABASE_URL` environment variable set (e.g., `postgres://user:password@host:port/dbname`)

## Project Structure

*   `public/index.php`: The entry point and simple router for the API.
*   `src/Config/Database.php`: Handles database connection using PDO.
*   `src/Controllers/`: Contains the logic for handling different API endpoints.
*   `src/Models/`: Contains the database interaction logic for each entity.
*   `src/Utils/Response.php`: Utility for sending JSON responses and handling errors.

## Setup and Running

1.  **Database Configuration:**
    Ensure your PostgreSQL database is running and accessible. Set the `DATABASE_URL` environment variable.

2.  **Running with PHP Built-in Server:**
    From the `php-backend` directory, run:
    ```bash
    php -S localhost:8000 -t public
    ```
    The API will be available at `http://localhost:8000/api`.

## API Endpoints

The API follows the specification defined in the project's `openapi.yaml`.

### Health Check
*   `GET /api/healthz`

### Users
*   `GET /api/users`: List all users.
*   `POST /api/users`: Create a new user.
*   `GET /api/users/{id}`: Get user by ID.
*   `GET /api/users/{id}/inbox`: Get user's message inbox.

### Help Requests
*   `GET /api/help-requests`: List help requests (supports `status`, `urgency`, `category`, `limit` filters).
*   `POST /api/help-requests`: Create a new help request.
*   `GET /api/help-requests/{id}`: Get help request by ID.
*   `PATCH /api/help-requests/{id}`: Update a help request.
*   `DELETE /api/help-requests/{id}/delete`: Delete a help request.
*   `POST /api/help-requests/{id}/accept`: Accept a help request.
*   `GET /api/help-requests/{id}/messages`: List messages for a request.
*   `POST /api/help-requests/{id}/messages`: Send a message for a request.

### Stats
*   `GET /api/stats/summary`: Platform summary statistics.
*   `GET /api/stats/recent-activity`: Recent activity feed.
*   `GET /api/stats/emergency-alerts`: Active emergency alerts.
