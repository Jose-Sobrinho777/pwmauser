<?php
// Database connection details
$host = 'sql201.infinityfree.com';
$username = 'if0_40774061';
$password = 'bttSU1VcwSU';
$database = 'if0_40774061_mauserpw';

// Create a connection
$conn = new mysqli($host, $username, $password, $database);

// Check the connection
if ($conn->connect_error) {
    die('Database connection failed: ' . $conn->connect_error);
}
?>
