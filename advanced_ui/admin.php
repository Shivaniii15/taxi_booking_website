<?php
/**
 * Student: Shivani (23207535)
 * File: admin.php
 * Description: Server-side script for the CabsOnline admin page. It processes two POST actions:
 *		1. action=search – Searches bookings using a reference number or retrieves all unassigned 
 *		bookings with pickup times within the next 2 hours. 
 *		2. action=assign – Changes a booking’s status from "unassigned" to "assigned" using its booking_ref.

 * All responses are sent back in JSON format.

 *This script is written procedurally, with actions handled through $_POST['action'] instead of separate named functions. */

// --- Database connection ---
$conn = new mysqli("localhost", "csk9638", "tfiokembmpplerzrbgfcndxzlyqmidr", "csk9638");
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed.']);
    exit;
}

header('Content-Type: application/json');

$action = $_POST['action'] ?? '';

// =====================================================================
// ACTION: search
// =====================================================================
if ($action === 'search') {
    $bsearch = trim($_POST['bsearch'] ?? '');
    $records = [];
 
    if ($bsearch !== '') {
        // Search by specific reference number
        $ref  = $conn->real_escape_string($bsearch);
        $sql  = "SELECT booking_ref, cname, phone, sbname, dsbname,
                        pickup_date, pickup_time, status
                 FROM bookings
                 WHERE booking_ref = '$ref'
                 LIMIT 1";
        $result = $conn->query($sql);
        if ($result && $result->num_rows > 0) {
            $row = $result->fetch_assoc();
            $records[] = formatRecord($row);
        }
    } else {
        // No input: return unassigned bookings with pickup within next 2 hours.
        // pickup_date is stored as VARCHAR 'YYYY-MM-DD' and pickup_time as 'HH:MM'
        // so STR_TO_DATE is used to safely convert them for datetime comparison.
        $now      = date('Y-m-d H:i:s');
        $twoHours = date('Y-m-d H:i:s', strtotime('+2 hours'));
        $sql      = "SELECT booking_ref, cname, phone, sbname, dsbname,
                            pickup_date, pickup_time, status
                     FROM bookings
                     WHERE status = 'unassigned'
                       AND STR_TO_DATE(CONCAT(pickup_date, ' ', pickup_time), '%Y-%m-%d %H:%i:%s') >= '$now'
                       AND STR_TO_DATE(CONCAT(pickup_date, ' ', pickup_time), '%Y-%m-%d %H:%i:%s') <= '$twoHours'
                     ORDER BY pickup_date ASC, pickup_time ASC";
        $result = $conn->query($sql);
        if ($result) {
            while ($row = $result->fetch_assoc()) {
                $records[] = formatRecord($row);
            }
        }
    }
 
    echo json_encode(['records' => $records]);
 
// =====================================================================
// ACTION: assign
// =====================================================================
} elseif ($action === 'assign') {
    $ref = $conn->real_escape_string(trim($_POST['booking_ref'] ?? ''));
    $sql = "UPDATE bookings SET status = 'assigned' WHERE booking_ref = '$ref'";
    $conn->query($sql);
 
    if ($conn->affected_rows > 0) {
        echo json_encode(['success' => true, 'booking_ref' => $ref]);
    } else {
        echo json_encode(['success' => false, 'booking_ref' => $ref]);
    }
 
// =====================================================================
// ACTION: driver
// Returns all assigned bookings with a future pickup time, for Driver View
// =====================================================================
} elseif ($action === 'driver') {
    $now  = date('Y-m-d H:i:s');
    $sql  = "SELECT booking_ref, cname, phone, sbname, dsbname,
                    pickup_date, pickup_time, status
             FROM bookings
             WHERE status = 'assigned'
               AND STR_TO_DATE(CONCAT(pickup_date, ' ', pickup_time), '%Y-%m-%d %H:%i:%s') >= '$now'
             ORDER BY pickup_date ASC, pickup_time ASC";
    $result  = $conn->query($sql);
    $records = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $records[] = formatRecord($row);
        }
    }
    echo json_encode(['records' => $records]);
 
} else {
    echo json_encode(['error' => 'Unknown action.']);
}
 
$conn->close();
 
/**
 * formatRecord - Converts a raw database row into a display-ready array.
 * Formats pickup_date from YYYY-MM-DD to DD/MM/YYYY and combines date/time.
 *
 * @param array $row  Associative array from mysqli fetch_assoc()
 * @return array      Formatted record ready for JSON output
 */
function formatRecord($row) {
    // Convert YYYY-MM-DD to DD/MM/YYYY
    $parts       = explode('-', $row['pickup_date']);
    $displayDate = $parts[2] . '/' . $parts[1] . '/' . $parts[0];
    $displayTime = substr($row['pickup_time'], 0, 5);    // trim to HH:MM
 
    return [
        'booking_ref'      => $row['booking_ref'],
        'cname'            => $row['cname'],
        'phone'            => $row['phone'],
        'sbname'           => $row['sbname'] ?? '',
        'dsbname'          => $row['dsbname'] ?? '',
        'pickup_datetime'  => $displayDate . ' ' . $displayTime,
        'status'           => $row['status']
    ];
}
?>