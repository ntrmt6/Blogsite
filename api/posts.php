<?php
session_start();
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

function isAuthenticated() {
    return isset($_SESSION['user_id']);
}

try {
    if ($method === 'GET') {
        if (isset($_GET['id'])) {
            // Get a single post
            $stmt = $db->prepare("SELECT * FROM posts WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $post = $stmt->fetch();

            if ($post) {
                echo json_encode($post);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Post not found']);
            }
        } else {
            // Get all posts
            $stmt = $db->query("SELECT id, title, substr(content, 1, 150) as excerpt, created_at FROM posts ORDER BY created_at DESC");
            $posts = $stmt->fetchAll();
            echo json_encode($posts);
        }
    } elseif ($method === 'POST') {
        // Create a new post
        if (!isAuthenticated()) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            exit;
        }

        $data = json_decode(file_get_contents('php://input'), true);
        $title = $data['title'] ?? '';
        $content = $data['content'] ?? '';

        if (empty($title) || empty($content)) {
            http_response_code(400);
            echo json_encode(['error' => 'Title and content are required']);
            exit;
        }

        $stmt = $db->prepare("INSERT INTO posts (title, content) VALUES (?, ?)");
        $stmt->execute([$title, $content]);
        $id = $db->lastInsertId();

        http_response_code(201);
        echo json_encode(['success' => true, 'id' => $id]);

    } elseif ($method === 'PUT') {
        // Update an existing post
        if (!isAuthenticated()) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            exit;
        }

        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Post ID is required']);
            exit;
        }

        $data = json_decode(file_get_contents('php://input'), true);
        $title = $data['title'] ?? '';
        $content = $data['content'] ?? '';

        if (empty($title) || empty($content)) {
            http_response_code(400);
            echo json_encode(['error' => 'Title and content are required']);
            exit;
        }

        $stmt = $db->prepare("UPDATE posts SET title = ?, content = ? WHERE id = ?");
        $stmt->execute([$title, $content, $_GET['id']]);

        echo json_encode(['success' => true]);

    } elseif ($method === 'DELETE') {
        // Delete a post
        if (!isAuthenticated()) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            exit;
        }

        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Post ID is required']);
            exit;
        }

        $stmt = $db->prepare("DELETE FROM posts WHERE id = ?");
        $stmt->execute([$_GET['id']]);

        echo json_encode(['success' => true]);
    } else {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>