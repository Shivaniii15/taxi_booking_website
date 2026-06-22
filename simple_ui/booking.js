/**
 * Student: Shivani (23207535)
 * File: booking.js
 * Description: Client-side script for the CabsOnline booking page. It automatically fills in the current date and time 
		when the page loads, checks that all required fields are valid (including making sure the pickup time 
		is not in the past), and sends the booking request to booking.php using Fetch without refreshing the page. 
		The booking confirmation returned by the server is then displayed inside the #reference section on booking.html. */

/**
 * setDefaults - Runs on page load.
 * Sets the date input to today's date (YYYY-MM-DD) and the time input
 * to the current local time (HH:MM) in 24-hour format.
 */
window.onload = function setDefaults() {
  const now = new Date();

  // Date field: YYYY-MM-DD (required by <input type="date">)
  document.getElementById('date').value = now.toISOString().split('T')[0];

  // Time field: HH:MM in 24-hour format
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('time').value = `${hh}:${mm}`;
};

/**
 * submitBooking - Called when the Book Now button is clicked.
 * Validates all required fields and business rules, then POSTs to booking.php.
 * On success, renders a confirmation message inside #reference.
 */
async function submitBooking() {
  const ref = document.getElementById('reference');

  // Collect field values
  const cname   = document.getElementById('cname').value.trim();
  const phone   = document.getElementById('phone').value.trim();
  const snumber = document.getElementById('snumber').value.trim();
  const stname  = document.getElementById('stname').value.trim();
  const date    = document.getElementById('date').value;   // YYYY-MM-DD
  const time    = document.getElementById('time').value;   // HH:MM

  // --- Required field validation ---
  if (!cname || !phone || !snumber || !stname || !date || !time) {
    ref.innerHTML = '<div class="error-msg">Please fill in all required fields.</div>';
    return;
  }

  // --- Phone: digits only, length 10–12 ---
  if (!/^\d{10,12}$/.test(phone)) {
    ref.innerHTML = '<div class="error-msg">Phone number must be 10 to 12 digits with no spaces or dashes.</div>';
    return;
  }

  // --- Pickup date/time must not be earlier than now ---
  const now = new Date();
  const pickupDateTime = new Date(`${date}T${time}`);
  if (pickupDateTime < now) {
    ref.innerHTML = '<div class="error-msg">Pickup date and time cannot be earlier than the current date and time.</div>';
    return;
  }

  // --- Build FormData and POST to server ---
  const formData = new FormData();
  formData.append('cname',   cname);
  formData.append('phone',   phone);
  formData.append('unumber', document.getElementById('unumber').value.trim());
  formData.append('snumber', snumber);
  formData.append('stname',  stname);
  formData.append('sbname',  document.getElementById('sbname').value.trim());
  formData.append('dsbname', document.getElementById('dsbname').value.trim());
  formData.append('date',    date);
  formData.append('time',    time);

  try {
    const response = await fetch('booking.php', { method: 'POST', body: formData });
    const result   = await response.json();

    // Display confirmation inside the #reference div using a <p id="reference"> element
    ref.innerHTML = `<p id="reference">Thank you for your booking!<br>
      Booking reference number: ${result.ref}<br>
      Pickup time: ${result.time}<br>
      Pickup date: ${result.date}</p>`;
  } catch (err) {
    ref.innerHTML = '<div class="error-msg">Could not connect to the server. Please try again.</div>';
  }
}