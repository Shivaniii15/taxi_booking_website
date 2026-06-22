/**
 * Student: Shivani (23207535)
 * File: admin.js
 * Description: Client-side script for the CabsOnline admin page. 
 *		It manages booking searches and taxi assignment requests by 
 *		communicating with admin.php asynchronously using Fetch. The results are displayed 
 *		inside the div.content section without refreshing the page.
 *
 * Functions:
 *   searchBookings() - Runs when the "Search Bookings" button is clicked. If a booking reference 
 *			number is entered, it checks whether the format is valid (BRNxxxxx) and 
 *			retrieves that booking. If the field is empty, it fetches all unassigned bookings 
 *			with pickup times within the next 2 hours. The results are shown as an HTML 
 *			table inside div#content. 
 *
 *   assignTaxi(ref, btn) - Sends a request to assign a taxi to a specific booking reference. 
 *			    If successful, it updates the booking status directly in the table row. 
*/

async function searchBookings() {
  const input   = document.getElementById('bsearch').value.trim();
  const content = document.getElementById('content');
  const assignMsg = document.getElementById('assignMsg');
  assignMsg.innerHTML = '';
 
  // --- Validate reference format if non-empty ---
  if (input !== '') {
    if (!/^BRN\d{5}$/.test(input)) {
      content.innerHTML = '<div class="msg-box msg-error" style="margin:16px">Invalid format. Booking reference must be in the format BRNxxxxx (e.g. BRN00001).</div>';
      return;
    }
  }
 
  // --- Build query string and fetch ---
  const params = new URLSearchParams({ action: 'search', bsearch: input });
  try {
    const response = await fetch('admin.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });
    const data = await response.json();
 
    if (!data.records || data.records.length === 0) {
      const msg = input
        ? `No booking found for reference <strong>${input}</strong>.`
        : 'No unassigned bookings with a pickup within the next 2 hours.';
      content.innerHTML = `<div class="msg-box msg-info" style="margin:16px">${msg}</div>`;
      return;
    }
 
    // --- Build results table ---
    let html = `<table>
      <thead>
        <tr>
          <th>Booking Reference Number</th>
          <th>Customer Name</th>
          <th>Phone</th>
          <th>Pickup Suburb</th>
          <th>Destination Suburb</th>
          <th>Pickup Date and Time</th>
          <th>Status</th>
          <th>Assign</th>
        </tr>
      </thead>
      <tbody>`;
 
    data.records.forEach(function(row) {
      const isAssigned = row.status.toLowerCase() === 'assigned';
      const badgeClass = isAssigned ? 'status-assigned' : 'status-unassigned';
      const btnDisabled = isAssigned ? 'disabled' : '';
 
      html += `<tr id="row-${row.booking_ref}">
        <td>${row.booking_ref}</td>
        <td>${row.cname}</td>
        <td>${row.phone}</td>
        <td>${row.sbname || '-'}</td>
        <td>${row.dsbname || '-'}</td>
        <td>${row.pickup_datetime}</td>
        <td><span class="status-badge ${badgeClass}" id="status-${row.booking_ref}">${row.status}</span></td>
        <td><button class="btn-assign" name="Assign" onclick="assignTaxi('${row.booking_ref}', this)" ${btnDisabled}>Assign</button></td>
      </tr>`;
    });
 
    html += '</tbody></table>';
    content.innerHTML = html;
 
  } catch (err) {
    content.innerHTML = '<div class="msg-box msg-error" style="margin:16px">Could not reach the server. Please try again.</div>';
  }
}
 
/**
 * assignTaxi - Called when an Assign button in the results table is clicked.
 * Sends the booking reference to admin.php with action=assign.
 * On success: updates the status badge in the table row to "assigned",
 * disables the Assign button, and displays a confirmation message.
 *
 * @param {string} ref - The booking reference number (e.g. BRN00001)
 * @param {HTMLButtonElement} btn - The clicked Assign button element
 */
async function assignTaxi(ref, btn) {
  const assignMsg = document.getElementById('assignMsg');
  assignMsg.innerHTML = '';
 
  const params = new URLSearchParams({ action: 'assign', booking_ref: ref });
  try {
    const response = await fetch('admin.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });
    const data = await response.json();
 
    if (data.success) {
      // Update the status badge in the table row
      const badge = document.getElementById(`status-${ref}`);
      if (badge) {
        badge.textContent = 'assigned';
        badge.className = 'status-badge status-assigned';
      }
 
      // Disable the Assign button
      btn.disabled = true;
 
      // Show confirmation message
      assignMsg.innerHTML = `<div class="msg-box msg-success">Congratulations! Booking request ${ref} has been assigned!</div>`;
    } else {
      assignMsg.innerHTML = `<div class="msg-box msg-error">Failed to assign booking ${ref}. Please try again.</div>`;
    }
  } catch (err) {
    assignMsg.innerHTML = '<div class="msg-box msg-error">Could not reach the server. Please try again.</div>';
  }
}