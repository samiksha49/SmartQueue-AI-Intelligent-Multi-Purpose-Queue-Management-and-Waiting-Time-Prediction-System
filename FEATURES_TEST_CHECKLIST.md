# SmartQueue AI – Day 2 Feature Test Checklist

Run the backend and frontend using the existing project setup. Test with a registered customer account, Staff account, and Admin account. Use test bookings/tokens only; do not delete historical records.

## 1. Customer Notifications
- [ ] Register/login as a customer and generate a token in Hospital.
- [ ] Confirm a token-generated notification appears in Customer Portal.
- [ ] Login as Staff, call the customer's token, and confirm the call notification appears.
- [ ] Start and complete service; confirm status notifications appear.
- [ ] Mark a notification as read and confirm it stays read after refresh.
- [ ] Repeat one test in Bank and Mall.

## 2. Customer Feedback & Rating
- [ ] Complete a customer-owned token.
- [ ] Submit a 1–5 rating with an optional comment.
- [ ] Confirm a second submission for the same token is rejected.
- [ ] Confirm a token that is not completed cannot be rated.
- [ ] Login as Admin and confirm average rating and review count update.

## 3. Peak-Hour Analytics
- [ ] Login as Admin and open System Operations Dashboard.
- [ ] Confirm the existing Today's Hourly Token Activity chart remains visible.
- [ ] Confirm Peak-Hour Analytics lists Hospital, Bank and Mall.
- [ ] Create tokens in different hours/days as needed and verify the busiest hour is based on the last 30 days of records.

## 4. Improved Public Queue Display
- [ ] Open Public Live Display.
- [ ] Create multiple waiting tokens in each environment.
- [ ] Confirm the next waiting token and predicted wait appear for each environment.
- [ ] Call/start a token and confirm Now Serving / Called and Up Next remain updated.
- [ ] Confirm no private customer phone/email details are displayed.

## 5. Appointment Booking
- [ ] Login as a customer and book a future date/time for Hospital.
- [ ] Confirm appointment appears in Customer Portal after refresh/relogin.
- [ ] Confirm an appointment notification appears.
- [ ] Login as Staff and confirm the booking appears under Upcoming Appointments for Hospital.
- [ ] Repeat for Bank and Mall.
- [ ] Confirm a past appointment time is rejected.

## Existing functionality regression checks
- [ ] Customer registration/login still works.
- [ ] Token generation, queue position and wait prediction still work.
- [ ] Staff Call → Start → Complete flow still works.
- [ ] Cancel token and counter open/close still work.
- [ ] Admin KPI cards, sector chart, recent records and counter creation still work.
- [ ] Database records remain after backend restart.

## Notes
- Notifications are in-app only; no SMS/email provider is configured.
- Appointment booking stores reservations and shows them to Staff; it does not automatically create a queue token.
- Peak-hour analysis uses the last 30 days of ticket records.


## 6. Additional Queue Operations & Analytics
- [ ] Login as Staff and mark a CALLED token as Missed; confirm a customer notification is created when the token belongs to a signed-in customer.
- [ ] Confirm a WAITING or SERVING token cannot be marked as missed.
- [ ] Login as Admin and confirm the Missed Tokens KPI updates.
- [ ] Confirm Service & Department Queue shows service-level totals for the last 30 days.
- [ ] Confirm Peak-Hour Heatmap shows weekday/hour activity without breaking the existing peak-hour summary.
- [ ] Confirm Counter Activity shows each counter's open/closed state and assigned waiting/serving counts.
- [ ] Confirm existing WAITING → CALLED → SERVING → COMPLETED and cancellation flows still work.
