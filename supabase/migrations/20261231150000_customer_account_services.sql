create or replace function public.subscribe_newsletter(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
begin
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Enter a valid email address';
  end if;

  insert into public.newsletter_subscribers (email, subscribed_at, unsubscribed_at)
  values (v_email, now(), null)
  on conflict (email) do update
  set subscribed_at = now(), unsubscribed_at = null;

  return jsonb_build_object('subscribed', true, 'email', v_email);
end;
$$;

revoke all on function public.subscribe_newsletter(text) from public;
grant execute on function public.subscribe_newsletter(text) to anon, authenticated;

create or replace function public.unsubscribe_newsletter(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
begin
  update public.newsletter_subscribers
  set unsubscribed_at = now()
  where email = v_email;

  return jsonb_build_object('subscribed', false, 'email', v_email);
end;
$$;

revoke all on function public.unsubscribe_newsletter(text) from public;
grant execute on function public.unsubscribe_newsletter(text) to anon, authenticated;
