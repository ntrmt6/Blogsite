<?php
require_once __DIR__ . '/db.php';

try {
    // Create users table
    $db->exec("CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )");

    // Create posts table
    $db->exec("CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )");

    // Insert default admin user if not exists
    $stmt = $db->prepare("SELECT COUNT(*) FROM users WHERE username = 'admin'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $password_hash = password_hash('admin123', PASSWORD_DEFAULT);
        $insertStmt = $db->prepare("INSERT INTO users (username, password) VALUES ('admin', ?)");
        $insertStmt->execute([$password_hash]);
        echo "Default admin user created. Username: admin, Password: admin123\n";
    }

    echo "Database setup completed successfully.\n";

} catch (PDOException $e) {
    echo "Setup failed: " . $e->getMessage();
}
?>