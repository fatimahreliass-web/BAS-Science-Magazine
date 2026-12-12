alter table public.articles
    add column if not exists title_fr text,
    add column if not exists excerpt_fr text,
    add column if not exists content_fr text;

alter table public.categories
    add column if not exists name_fr text,
    add column if not exists description_fr text;

alter table public.issues
    add column if not exists title_fr text,
    add column if not exists description_fr text;

alter table public.students
    add column if not exists biography_fr text,
    add column if not exists quote_fr text;

notify pgrst, 'reload schema';
