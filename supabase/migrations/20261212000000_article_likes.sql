begin;

create table if not exists public.article_likes (
    article_id bigint not null references public.articles(id) on delete cascade,
    reader_id uuid not null,
    primary key (article_id, reader_id)
);

alter table public.article_likes enable row level security;
revoke all on table public.article_likes from public, anon, authenticated;
grant select, insert, delete on table public.article_likes to service_role;

create or replace function public.article_like_state(
    article_key bigint,
    reader_key uuid,
    desired_state boolean
)
returns table (likes bigint, liked boolean)
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if desired_state is null then
        if not exists (
            select 1 from public.articles a where a.id = article_key and a.status = 'published'
        ) then
            return;
        end if;
    else
        perform 1 from public.articles a
        where a.id = article_key and a.status = 'published'
        for share;
        if not found then
            return;
        end if;

        if desired_state then
            insert into public.article_likes (article_id, reader_id)
            values (article_key, reader_key)
            on conflict (article_id, reader_id) do nothing;
        else
            delete from public.article_likes l
            where l.article_id = article_key and l.reader_id = reader_key;
        end if;
    end if;

    return query
    select count(*), coalesce(bool_or(l.reader_id = reader_key), false)
    from public.article_likes l
    where l.article_id = article_key;
end;
$$;

create or replace function public.article_like_totals()
returns table (article_id bigint, likes bigint)
language sql
stable
security invoker
set search_path = ''
as $$
    select a.id::bigint, count(l.reader_id)
    from public.articles a
    left join public.article_likes l on l.article_id = a.id
    where a.status = 'published'
    group by a.id;
$$;

revoke execute on function public.article_like_state(bigint, uuid, boolean) from public, anon, authenticated;
revoke execute on function public.article_like_totals() from public, anon, authenticated;
grant execute on function public.article_like_state(bigint, uuid, boolean) to service_role;
grant execute on function public.article_like_totals() to service_role;
notify pgrst, 'reload schema';

commit;
