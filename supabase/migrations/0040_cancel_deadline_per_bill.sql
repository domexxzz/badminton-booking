-- 0040_cancel_deadline_per_bill.sql
--
-- Cancelling always cancels the whole bill, but the deadline was read from the one court the
-- customer opened. A bill covering several days now has one deadline: 12:00 on the day before
-- its FIRST day. After that the customer contacts the shop. Admins are not limited by it.
--
-- cancel_booking() is the version from 0014 and request_cancel() the one from 0016, each with
-- only the deadline line changed. Moving a booking to another time is not touched.

-- Courts that are no longer booked do not count. Keep in sync with src/lib/cancel-policy.ts.
create or replace function public.bill_cancel_deadline(p_group_id uuid) returns timestamptz
language sql stable security definer set search_path = public as $$
  select self_cancel_deadline(min(starts_at)) from bookings
  where group_id = p_group_id and status = 'confirmed'
$$;
revoke execute on function public.bill_cancel_deadline(uuid) from public, anon, authenticated;

create or replace function public.cancel_booking(p_booking_id uuid)
returns public.bookings
language plpgsql security definer set search_path = public as $$
declare
  v_admin boolean := is_admin();
  v_row bookings;
begin
  select * into v_row from bookings
  where id = p_booking_id and (user_id = auth.uid() or v_admin)
  for update;
  if not found then
    raise exception 'BOOKING_NOT_FOUND' using errcode = 'P0002';
  end if;

  if not (
    v_row.status = 'pending_payment'
    or (v_admin and v_row.status in ('awaiting_review', 'confirmed'))
    or (v_row.status = 'confirmed' and v_row.pay_later and v_row.paid_at is null)
  ) then
    raise exception 'INVALID_STATUS' using errcode = '22023';
  end if;
  if not v_admin and v_row.status = 'confirmed' and now() >= bill_cancel_deadline(v_row.group_id) then
    raise exception 'CANCEL_DEADLINE_PASSED' using errcode = '22023';
  end if;

  update bookings set status = 'cancelled'
  where group_id = v_row.group_id;

  select * into v_row from bookings where id = p_booking_id;
  return v_row;
end $$;

create or replace function public.request_cancel(p_booking_id uuid, p_qr_path text, p_reason text, p_refund_account text)
returns public.booking_requests
language plpgsql security definer set search_path = public as $$
declare
  v_row    bookings := lock_changeable_booking(p_booking_id);
  v_amount numeric(10, 2);
  v_req    booking_requests;
  v_account text := nullif(regexp_replace(p_refund_account, '^\s+|\s+$', '', 'g'), '');
begin
  if now() >= bill_cancel_deadline(v_row.group_id) then
    raise exception 'CANCEL_DEADLINE_PASSED' using errcode = '22023';
  end if;
  -- Nothing was paid, so there is nothing to refund: cancel_booking() handles it.
  if v_row.pay_later and v_row.paid_at is null then
    raise exception 'NO_REFUND_NEEDED' using errcode = '22023';
  end if;
  if char_length(v_account) > 300 then
    raise exception 'INVALID_REFUND_ACCOUNT' using errcode = '22023';
  end if;
  if p_qr_path is null and v_account is null then
    raise exception 'REFUND_DETAILS_REQUIRED' using errcode = '22023';
  end if;
  if p_qr_path is not null and (p_qr_path !~ ('^' || v_row.user_id::text || '/' || v_row.id::text || '-qr-[0-9]+\.(jpg|jpeg|png|webp)$')
     or not exists (select 1 from storage.objects where bucket_id = 'refunds' and name = p_qr_path)) then
    raise exception 'INVALID_QR' using errcode = '22023';
  end if;

  -- One bill, one cancel: every paid court booked together goes.
  with cancelled as (
    update bookings set status = 'cancelled'
    where group_id = v_row.group_id and user_id = v_row.user_id and status = 'confirmed'
    returning amount
  )
  select coalesce(sum(amount), 0) into v_amount from cancelled;

  -- Requests on the other courts of the bill no longer apply.
  update booking_requests set status = 'withdrawn', resolved_at = now()
  where status = 'pending'
    and booking_id in (select id from bookings where group_id = v_row.group_id);

  insert into booking_requests (booking_id, user_id, kind, status, reason, refund_qr_path, refund_amount, refund_account)
  values (
    v_row.id, v_row.user_id, 'cancel', 'refund_pending',
    nullif(left(trim(coalesce(p_reason, '')), 300), ''), p_qr_path, v_amount, v_account
  )
  returning * into v_req;
  return v_req;
end $$;
