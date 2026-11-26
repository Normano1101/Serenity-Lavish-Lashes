-- Pause online booking from the public until bot protection is in place.
--
-- The website already hides the booking button when VITE_ENABLE_PUBLIC_BOOKINGS is not 'true',
-- but that only affects the page. Anyone who knows the public API could still call
-- create_public_appointment directly and fill the calendar with fake requests. Removing the
-- permission closes that door at the database.
--
-- Not affected:
--   * Visitors can still see open times (get_public_availability).
--   * Admins can still add, edit, reschedule and cancel appointments from the dashboard.
--     Those go through the admin-only appointments table policies, not this function.
--   * No data is changed or deleted.
--
-- To turn public booking back on later (after bot protection), run:
--   grant execute on function public.create_public_appointment(text, text, text, uuid, date, time)
--       to anon, authenticated;
revoke execute on function public.create_public_appointment(text, text, text, uuid, date, time)
    from anon, authenticated;
