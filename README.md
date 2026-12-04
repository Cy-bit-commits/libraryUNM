This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Quick demo without an account

Visitors can browse resources without signing in. The upload page creates a Supabase
anonymous session on the first upload; users do not need to register or enter credentials.
The regular login and registration pages remain available.

Configure the Supabase project used by this app before demoing:

1. Enable anonymous sign-ins in **Authentication → Sign In / Providers**.
2. Make the `academic-files` storage bucket public so its public download URLs can be read.
3. If row-level security is enabled, add policies that let `anon` and `authenticated`
   read categories and resources, let `authenticated` insert resources only when
   `auth.uid() = user_id`, and let `authenticated` upload objects to `academic-files`.
   Supabase anonymous sessions use the `authenticated` database role.

For example, the following policies provide those demo permissions. Run them once in
the Supabase SQL Editor; review them before using this public-upload setup beyond a demo.

```sql
create policy "Demo users can read categories"
on public.categories for select
to anon, authenticated
using (true);

create policy "Guest users can add category tags"
on public.categories for insert
to authenticated
with check (true);

create policy "Demo users can read resources"
on public.resources for select
to anon, authenticated
using (true);

create policy "Signed-in and guest users can add resources"
on public.resources for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Signed-in and guest users can upload academic files"
on storage.objects for insert
to authenticated
with check (bucket_id = 'academic-files');
```

If category creation fails with a row-level security error, run this separately in the
Supabase SQL Editor. Dropping the named policy first makes this safe to re-run:

```sql
drop policy if exists "Guest users can add category tags" on public.categories;

create policy "Guest users can add category tags"
on public.categories for insert
to authenticated
with check (true);
```

Also confirm **Authentication → Sign In / Providers → Anonymous Sign-Ins** is enabled.
The app creates an anonymous Supabase session before inserting a new category.

## Enable multiple tags per resource

Run this migration once in the Supabase SQL Editor. It creates the many-to-many tag
table, keeps the existing `resources.category_id` column intact, and copies each
resource's current category into the new table.

```sql
create table if not exists public.resource_categories (
  resource_id uuid not null references public.resources(id) on delete cascade,
  category_id bigint not null references public.categories(id) on delete cascade,
  primary key (resource_id, category_id)
);

insert into public.resource_categories (resource_id, category_id)
select id, category_id
from public.resources
where category_id is not null
on conflict do nothing;

alter table public.resource_categories enable row level security;

create policy "Anyone can read resource tags"
on public.resource_categories for select
to anon, authenticated
using (true);

create policy "Users can tag their own resources"
on public.resource_categories for insert
to authenticated
with check (
  exists (
    select 1
    from public.resources
    where resources.id = resource_categories.resource_id
      and resources.user_id = auth.uid()
  )
);
```

If the `resources.id` or `categories.id` columns in your project use different data
types, adjust the corresponding foreign-key column types in the `create table` statement.
Existing category suggestions remain available, and each upload can now have up to five tags.

The `resources.user_id` column must accept the ID of an anonymous Supabase Auth user.
If it references `profiles`, ensure the project's profile-creation trigger also handles
anonymous users.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
