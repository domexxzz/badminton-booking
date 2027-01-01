-- 0039_cancel_by_noon_the_day_before.sql
--
-- The house rules on the home page say a booking must be cancelled by 12:00 on the day
-- BEFORE it is played. 0013 let customers cancel until 12:00 on the day itself, so a court
-- could come free, with a refund owed, a few hours before play. The rule now matches the text.
--
-- request_cancel() (0016) and cancel_booking() (0014) both read this function, so nothing
-- else changes. It applies at once to bookings already made. Admins are not limited by it.
--
-- Keep in sync with src/lib/cancel-policy.ts.
create or replace function public.self_cancel_deadline(p_starts_at timestamptz) returns timestamptz
language sql stable as $$
  select ((p_starts_at at time zone 'Asia/Bangkok')::date - 1 + time '12:00') at time zone 'Asia/Bangkok'
$$;
