-- Optional AXIOM Arcade. No direct client grants on any table.
create schema if not exists axiom;
revoke all on schema axiom from public, anon, authenticated;
create table axiom.saves (
  player uuid primary key references auth.users on delete cascade,
  data jsonb not null, updated timestamptz not null default now()
);
create table axiom.maps (
  id uuid primary key default gen_random_uuid(), player uuid not null references auth.users on delete cascade,
  code text unique not null, created timestamptz not null default now()
);
create table axiom.scores (
  player uuid references auth.users on delete cascade, day date, slots int not null, ms int not null,
  primary key(player,day)
);
create table axiom.rooms (
  id uuid primary key default gen_random_uuid(), mode text not null, queued boolean not null,
  a uuid not null references auth.users on delete cascade, b uuid references auth.users on delete cascade,
  created timestamptz not null default now(), starts timestamptz, won_a timestamptz, won_b timestamptz,
  spell_a text, spell_b text, cast_a timestamptz, cast_b timestamptz, closed boolean default false
);
create index on axiom.rooms(created);
create index on axiom.scores(day,slots,ms);
create index on axiom.maps(created);
create or replace function public.axiom_arcade(op text, arg jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid:=auth.uid(); result jsonb; r axiom.rooms%rowtype; mine boolean;
  kind text:=arg->>'mode'; spell text:=arg->>'spell'; code text:=arg->>'code';
  stamp timestamptz:=clock_timestamp(); d date; n int; elapsed int;
begin
  if u is null or octet_length(arg::text)>180000 then raise exception 'Invalid request'; end if;
  if op='save' then
    if jsonb_typeof(arg->'progress') is distinct from 'object' then raise exception 'Invalid progress';end if;
    insert into axiom.saves(player,data) values(u,arg->'progress')
      on conflict(player) do update set data=excluded.data,updated=now();
    return 'true';
  elsif op='load' then
    select data into result from axiom.saves where player=u;
    return result;
  elsif op='publish' then
    if length(code)<>344 or code !~ '^AX2-[1-8][1-3][01]-[.#BRWFSIGTHKCPYV]{336}$'
      or length(replace(code,'P',''))<>343 or length(replace(code,'G',''))<>343 then raise exception 'Invalid room'; end if;
    if (select count(*) from axiom.maps where player=u and created>now()-interval '1 day')>=10 then raise exception 'Daily limit';end if;
    insert into axiom.maps(player,code) values(u,code) on conflict do nothing;
    return 'true';
  elsif op='maps' then
    select jsonb_agg(x) into result from (select id, maps.code,player=u as mine from axiom.maps order by created desc limit 50) x;
    return coalesce(result,'[]');
  elsif op='remove' then
    delete from axiom.maps where player=u and id=(arg->>'id')::uuid;return 'true';
  elsif op='score' then
    d:=(arg->>'date')::date; n:=(arg->>'slots')::int;elapsed:=(arg->>'ms')::int;
    if abs(d-current_date)>1 or n not between 1 and 3 or elapsed not between 500 and 86400000 then raise exception 'Invalid result';end if;
    insert into axiom.scores as old(player,day,slots,ms) values(u,d,n,elapsed)
      on conflict(player,day) do update set slots=excluded.slots,ms=excluded.ms
      where (old.slots,old.ms)>(excluded.slots,excluded.ms);
    return 'true';
  elsif op='board' then
    select jsonb_agg(x) into result from (
      select left(md5(player::text),6) as tag,player=u as mine,count(*) as days,sum(slots) as slots,sum(ms) as ms
      from axiom.scores where day between (arg->>'date')::date-6 and (arg->>'date')::date
      group by player order by days desc,slots,ms limit 50) x;
    return coalesce(result,'[]');
  end if;
  if op in ('host','queue') then
    if kind is null or kind not in ('race','coop') then raise exception 'Invalid mode';end if;
    perform pg_advisory_xact_lock(4837245);
    delete from axiom.rooms where created<now()-interval '15 minutes';
    update axiom.rooms set closed=true where u in (a,b) and not closed;
    if op='queue' then
      select * into r from axiom.rooms where queued and mode=kind and b is null and not closed
        and a<>u and created>now()-interval '90 seconds' order by created limit 1 for update;
    end if;
    if r.id is null then
      insert into axiom.rooms(a,mode,queued) values(u,kind,op='queue') returning * into r;
    else
      update axiom.rooms set b=u,starts=stamp+interval '4 seconds' where id=r.id returning * into r;
    end if;
  else
    select * into r from axiom.rooms where id=(arg->>'id')::uuid for update;
    if r.id is null or r.created<now()-interval '15 minutes' then raise exception 'Room expired';end if;
    if op='join' and r.a<>u and r.b is null and not r.closed and not r.queued then
      update axiom.rooms set b=u,starts=stamp+interval '4 seconds' where id=r.id returning * into r;
    end if;
    if r.a<>u and r.b is distinct from u then raise exception 'Room unavailable';end if;
    mine:=r.a=u;
    if op='leave' then update axiom.rooms set closed=true where id=r.id;return 'true';end if;
    if op in ('cast','finish') then
      if r.closed or r.starts is null or stamp<r.starts then raise exception 'Inactive';end if;
      if op='finish' then
        update axiom.rooms set won_a=case when mine then coalesce(won_a,stamp) else won_a end,
          won_b=case when not mine then coalesce(won_b,stamp) else won_b end where id=r.id returning * into r;
      elsif spell in ('heavy','mirror','shield','slow','boost') and
        (case when r.mode='coop' then spell='boost' else spell<>'boost' end)
        and coalesce(case when mine then r.cast_a else r.cast_b end,r.starts-interval '12 seconds')<=stamp-interval '10 seconds' then
        update axiom.rooms set spell_a=case when mine then spell else spell_a end,
          cast_a=case when mine then stamp else cast_a end,spell_b=case when not mine then spell else spell_b end,
          cast_b=case when not mine then stamp else cast_b end where id=r.id returning * into r;
      end if;
    end if;
  end if;
  mine:=r.a=u;
  return jsonb_build_object('id',r.id,'mode',r.mode,'mine',mine,'closed',r.closed,
    'wait',extract(epoch from r.starts-stamp),'a',r.won_a,'b',r.won_b,
    'outgoing',case when mine then r.spell_a else r.spell_b end,
    'incoming',case when mine then r.spell_b else r.spell_a end,
    'age',extract(epoch from stamp-(case when mine then r.cast_b else r.cast_a end)),
    'since',extract(epoch from stamp-(case when mine then r.cast_a else r.cast_b end)));
end $$;
revoke all on function public.axiom_arcade(text,jsonb) from public, anon;
grant execute on function public.axiom_arcade(text,jsonb) to authenticated;
