-- Habilitar UUIDs
create extension if not exists "uuid-ossp";

-- Tabela de Perfis (Public Profiles) ligada ao Auth do Supabase
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  name text,
  role text check (role in ('admin', 'fiscal')) default 'fiscal',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de Configurações do Contrato (Para BDI global ou configurações futuras)
-- Por enquanto não necessária, mas bom ter em mente.

-- Tabela de Locais (Unidades)
create table public.locations (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  address text,
  city text not null,
  state text not null,
  area_size numeric,
  active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de Itens do Contrato
create table public.contract_items (
  id uuid default uuid_generate_v4() primary key,
  description text not null,
  category text not null, -- 'Jardinagem', 'Diarista', etc.
  estimated_quantity numeric not null default 0,
  unit_value_no_bdi numeric not null default 0,
  bdi numeric not null default 0,
  unit_value_with_bdi numeric not null default 0,
  expense_element text,
  sub_item text,
  active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de Ordens de Serviço
create table public.service_orders (
  id uuid default uuid_generate_v4() primary key,
  os_number text not null,
  created_by uuid references public.profiles(id),
  date date not null,
  location_id uuid references public.locations(id) not null,
  contract_item_id uuid references public.contract_items(id) not null,
  quantity numeric not null check (quantity > 0),
  unit_value numeric not null,
  total_value numeric not null,
  sei_link text,
  observations text,
  status text check (status in ('Pendente', 'Concluída', 'Cancelada')) default 'Pendente',
  
  -- Campos de Atesto
  is_attested boolean default false,
  attest_date date,
  payment_month text, -- Formato YYYY-MM
  payment_process text,
  
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.contract_items enable row level security;
alter table public.service_orders enable row level security;

-- Políticas de Segurança Simplificadas (Para começar)
-- Leitura pública para autenticados
create policy "Public profiles are viewable by everyone" on public.profiles
  for select using (auth.role() = 'authenticated');

create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Locais e Itens: Leitura para todos, Escrita apenas Admin (mock rule for now, permitir all authenticated write para facilitar setup inicial ou restringir depois)
create policy "Authenticated users can view locations" on public.locations
  for select using (auth.role() = 'authenticated');
  
create policy "Authenticated users can view items" on public.contract_items
  for select using (auth.role() = 'authenticated');

-- Service Orders: Admin vê tudo, Fiscal vê o que criou (ou tudo? Geralmente tudo no SGO).
-- Vamos permitir que todos vejam todas as OS para transparência nesta fase.
create policy "Authenticated users can view all orders" on public.service_orders
  for select using (auth.role() = 'authenticated');

create policy "Authenticated users can insert orders" on public.service_orders
  for insert with check (auth.role() = 'authenticated');

create policy "Authenticated users can update orders" on public.service_orders
  for update using (auth.role() = 'authenticated');
  
-- Trigger para criar perfil automaticamente ao cadastrar usuário (Opcional, mas útil)
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'name', 'fiscal');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Dados Iniciais (Seed) - Opcional, descomente para rodar
/*
INSERT INTO public.locations (name, address, city, state) VALUES
('Fórum Geral de Porto Velho', 'Av. Pinheiro Machado, 777', 'Porto Velho', 'RO'),
('Fórum Cível', 'Rua José Camacho, 123', 'Porto Velho', 'RO'),
('TJRO Sede', 'Rua José Camacho, 585', 'Porto Velho', 'RO');

INSERT INTO public.contract_items (description, category, estimated_quantity, unit_value_with_bdi, balance) VALUES
('Jardineiro - Diária', 'Jardinagem', 220, 150.00, 220),
('Diarista - Limpeza Pesada', 'Diarista', 500, 120.00, 500);
-- Nota: balance não é coluna real na tabela nova, é calculado, mas no insert inicial ok se tiver logica
*/
