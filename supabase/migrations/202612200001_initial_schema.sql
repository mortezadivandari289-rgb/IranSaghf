-- Iran Saghf initial schema
-- Apply in Supabase SQL Editor. Never expose the service_role key in the mobile app.

create extension if not exists pgcrypto;

create type public.app_role as enum ('customer', 'admin', 'staff');
create type public.order_status as enum (
  'submitted', 'reviewing', 'awaiting_customer', 'confirmed',
  'preparing', 'ready', 'completed', 'cancelled'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text unique,
  email text,
  address text,
  role public.app_role not null default 'customer',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.product_categories(id) on delete set null,
  name text not null,
  description text,
  image_url text,
  sku text unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  status public.order_status not null default 'submitted',
  customer_note text,
  internal_note text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  quantity numeric(12,2) not null check (quantity > 0),
  customer_note text,
  quoted_unit_price numeric(14,2) check (quoted_unit_price is null or quoted_unit_price >= 0),
  preparation_due_at timestamptz,
  item_status text not null default 'requested'
    check (item_status in ('requested','quoted','accepted','rejected','removed','preparing','ready','completed'))
);

create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  order_item_id uuid references public.order_items(id) on delete set null,
  actor_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  assigned_to uuid references public.profiles(id) on delete set null,
  title text not null,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  expo_push_token text not null unique,
  device_label text,
  created_at timestamptz not null default now()
);

create table public.recovery_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.staff_permissions (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.profiles(id) on delete cascade,
  permission text not null,
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (staff_id, permission)
);

create index orders_customer_created_idx on public.orders(customer_id, submitted_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index order_events_order_created_idx on public.order_events(order_id, created_at desc);
create index tasks_assignee_due_idx on public.tasks(assigned_to, due_at);
create index notifications_user_created_idx on public.notifications(user_id, created_at desc);

-- Create a customer profile automatically after Supabase Auth signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.phone,
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- SECURITY DEFINER helper prevents recursive RLS checks on profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
      and p.is_active = true
  );
$$;

create or replace function public.has_permission(required_permission text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1
    from public.staff_permissions sp
    join public.profiles p on p.id = sp.staff_id
    where sp.staff_id = (select auth.uid())
      and sp.permission = required_permission
      and p.role = 'staff'
      and p.is_active = true
  );
$$;

alter table public.profiles enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.tasks enable row level security;
alter table public.notifications enable row level security;
alter table public.push_tokens enable row level security;
alter table public.recovery_codes enable row level security;
alter table public.staff_permissions enable row level security;

-- Profiles: customers see/update only their own non-privileged fields.
create policy "profile read self or admin" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

create policy "profile update self or admin" on public.profiles
for update to authenticated
using (id = (select auth.uid()) or public.is_admin())
with check (
  (id = (select auth.uid()) and role = 'customer')
  or public.is_admin()
);

-- Public catalogue is read-only for signed-in customers; privileged staff manage it.
create policy "active categories visible" on public.product_categories
for select to anon, authenticated using (is_active = true or public.has_permission('catalog.manage'));
create policy "catalog managers manage categories" on public.product_categories
for all to authenticated
using (public.has_permission('catalog.manage'))
with check (public.has_permission('catalog.manage'));

create policy "active products visible" on public.products
for select to anon, authenticated using (is_active = true or public.has_permission('catalog.manage'));
create policy "catalog managers manage products" on public.products
for all to authenticated
using (public.has_permission('catalog.manage'))
with check (public.has_permission('catalog.manage'));

-- Orders: customer can create and read own orders. All sensitive updates are staff-only.
create policy "customer read own orders" on public.orders
for select to authenticated
using (customer_id = (select auth.uid()) or public.has_permission('orders.manage'));

create policy "customer create own order" on public.orders
for insert to authenticated
with check (customer_id = (select auth.uid()));

create policy "order managers update orders" on public.orders
for update to authenticated
using (public.has_permission('orders.manage'))
with check (public.has_permission('orders.manage'));

create policy "customer read own order items" on public.order_items
for select to authenticated
using (
  exists (select 1 from public.orders o
          where o.id = order_id
            and (o.customer_id = (select auth.uid()) or public.has_permission('orders.manage')))
);

create policy "order managers manage order items" on public.order_items
for all to authenticated
using (public.has_permission('orders.manage'))
with check (public.has_permission('orders.manage'));

create policy "participants read order events" on public.order_events
for select to authenticated
using (
  exists (select 1 from public.orders o
          where o.id = order_id
            and (o.customer_id = (select auth.uid()) or public.has_permission('orders.manage')))
);

create policy "order managers write events" on public.order_events
for insert to authenticated
with check (public.has_permission('orders.manage'));

create policy "users read assigned tasks" on public.tasks
for select to authenticated
using (assigned_to = (select auth.uid()) or public.has_permission('tasks.manage'));
create policy "task managers manage tasks" on public.tasks
for all to authenticated
using (public.has_permission('tasks.manage'))
with check (public.has_permission('tasks.manage'));

create policy "users read own notifications" on public.notifications
for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "users mark own notifications read" on public.notifications
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "notification managers create notifications" on public.notifications
for insert to authenticated
with check (public.has_permission('notifications.send'));

create policy "users manage own push tokens" on public.push_tokens
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Recovery hashes and staff permissions are never directly accessible to mobile clients.
create policy "admins manage recovery codes" on public.recovery_codes
for all to authenticated
using (public.is_admin())
with check (public.is_admin());
create policy "admins manage staff permissions" on public.staff_permissions
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- No customer-facing policy grants access to recovery code hashes.
revoke all on public.recovery_codes from anon, authenticated;
revoke all on public.staff_permissions from anon, authenticated;

grant select on public.product_categories, public.products to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select on public.order_items, public.order_events to authenticated;
grant select, insert, update on public.tasks to authenticated;
grant select, insert, update on public.notifications to authenticated;
grant select, insert, update, delete on public.push_tokens to authenticated;

