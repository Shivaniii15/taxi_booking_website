CabsOnline - Taxi Booking System
Student: Shivani (23207535)
===========================================

FILES IN THIS SYSTEM
--------------------
booking.html     - Customer-facing taxi booking page (HTML/CSS)
booking.js       - Client-side validation and Fetch logic for booking
booking.php      - Server-side booking handler; inserts records into MySQL

admin.html       - Admin panel for searching and assigning bookings (HTML/CSS)
admin.js         - Client-side logic for admin search and assign actions
admin.php        - Server-side handler for booking search and assignment

mysqlcommand.txt - SQL commands to create the bookings database table
readme.txt       - This file (instructions of how to use and all the files in this system)

HOW TO USE
----------

BOOKING PAGE (booking.html):
1. Open booking.html in the webdev browser.
2. Fill in Customer Name, Phone Number, Street Number, Street Name (required).
   Unit Number, Pickup Suburb, and Destination Suburb are optional.
3. The date and time fields default to now; adjust as needed. You cannot set
   a pickup time in the past.
4. Click "Book Now". A confirmation with your reference number, pickup time,
   and pickup date will appear on the same page.

ADMIN PAGE (admin.html):
1. Open admin.html in a browser.
2. To find a specific booking: type a reference number (e.g. BRN00001) and
   click "Search Bookings".
3. To see upcoming unassigned bookings: leave the field blank and click
   "Search Bookings". Returns all unassigned bookings with a pickup within
   the next 2 hours.
4. Click the "Assign" button in any row to mark that booking as assigned.
   The status updates immediately and a confirmation message is displayed.