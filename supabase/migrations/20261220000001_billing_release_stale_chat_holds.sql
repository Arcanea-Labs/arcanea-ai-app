-- Account-mode chat holds credits before a streamed model call. If the stream
-- dies without an error/abort callback (hard crash, dropped lambda), the hold
-- would stay 'running' forever. This releases a user's own stale chat holds;
-- the chat route calls it before reserving, so no scheduler is required.
create or replace function public.billing_release_stale_chat_holds(
  p_user uuid, p_older_than interval default interval '10 minutes')
returns integer language plpgsql security definer set search_path = '' as $$
declare r record; n integer := 0;
begin
  for r in
    select o.reference from public.billing_operations o
    where o.user_id = p_user and o.state = 'running'
      and o.reference like p_user::text || ':chat:%'
      and o.updated_at < now() - p_older_than
  loop
    perform public.billing_request_release(p_user, r.reference);
    perform public.billing_release_reservation(p_user, r.reference,
      '{"reason":"stale_chat_hold"}'::jsonb);
    n := n + 1;
  end loop;
  return n;
end $$;

revoke all on function public.billing_release_stale_chat_holds(uuid, interval)
  from public, anon, authenticated;
grant execute on function public.billing_release_stale_chat_holds(uuid, interval)
  to service_role;
