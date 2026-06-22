<?php
/**
 * Student: Shivani (23207535)
 * File: booking.php
 * Description: Server-side handler for CabsOnline booking requests.
 *              Receives POST data from booking.html/booking.js, generates a
 *              unique incremental booking reference number (BRNxxxxx), stores
 *              the booking in the MySQL database with status "unassigned", and
 *              returns a JSON response containing the reference, pickup time,
 *              and pickup date (DD/MM/YYYY).
 *
 * Functions:
 *   (procedural script - no named functions)
 */

// --- Database connection ---
$conn = new mysqli("localhost", "csk9638", "tfiokembmpplerzrbgfcndxzlyqmidr", "csk9638");
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed.']);
    exit;
}

// --- Sanitise inputs using prepared statement approach ---
$cname   = $conn->real_escape_string(trim($_POST['cname']   ?? ''));
$phone   = $conn->real_escape_string(trim($_POST['phone']   ?? ''));
$unumber = $conn->real_escape_string(trim($_POST['unumber'] ?? ''));
$snumber = $conn->real_escape_string(trim($_POST['snumber'] ?? ''));
$stname  = $conn->real_escape_string(trim($_POST['stname']  ?? ''));
$sbname  = $conn->real_escape_string(trim($_POST['sbname']  ?? ''));
$dsbname = $conn->real_escape_string(trim($_POST['dsbname'] ?? ''));
$date    = $conn->real_escape_string(trim($_POST['date']    ?? '')); // YYYY-MM-DD
$time    = $conn->real_escape_string(trim($_POST['time']    ?? '')); // HH:MM

// --- Generate next incremental booking reference number (BRNxxxxx) ---
$result  = $conn->query("SELECT booking_ref FROM bookings ORDER BY booking_id DESC LIMIT 1");
$lastRef = "BRN00000";
if ($result && $result->num_rows > 0) {
    $row     = $result->fetch_assoc();
    $lastRef = $row['booking_ref'];
}
$num    = intval(substr($lastRef, 3)) + 1;
$newRef = "BRN" . str_pad($num, 5, "0", STR_PAD_LEFT);

// --- Record booking datetime and initial status ---
$bookingDatetime = date('Y-m-d H:i:s');
$status          = "unassigned";

// --- Insert booking record into MySQL table ---
$conn->query("INSERT INTO bookings
    (booking_ref, cname, phone, unumber, snumber, stname, sbname, dsbname,
     pickup_date, pickup_time, booking_datetime, status)
  VALUES
    ('$newRef','$cname','$phone','$unumber','$snumber','$stname',
     '$sbname','$dsbname','$date','$time','$bookingDatetime','$status')");

// --- Format pickup date as DD/MM/YYYY for display ---
$parts       = explode("-", $date);
$displayDate = $parts[2] . "/" . $parts[1] . "/" . $parts[0];

// --- Return JSON confirmation to client ---
header('Content-Type: application/json');
echo json_encode(['ref' => $newRef, 'time' => $time, 'date' => $displayDate]);
?>