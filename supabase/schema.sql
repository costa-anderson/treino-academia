-- =====================================================================
-- Treino TAF · banco no Supabase (pode rodar de novo sem perder dados)
--
-- App de uma pessoa só. As tabelas ficam fechadas (RLS sem políticas):
-- a chave pública do app não lê nem grava nada direto. Tudo passa pelas
-- duas funções abaixo, que exigem o código de acesso, guardado como hash.
-- =====================================================================
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.treino_acesso (
  id integer primary key default 1 check (id = 1),
  codigo_hash text not null
);
create table if not exists public.treino_estado (
  id integer primary key default 1 check (id = 1),
  dados jsonb not null,
  rev integer not null default 1,
  atualizado timestamptz not null default now()
);
-- uma cópia por dia, para recuperar se algo der errado (guarda 60)
create table if not exists public.treino_copias (
  dia date primary key,
  dados jsonb not null
);
create table if not exists public.treino_tentativas (
  origem text primary key,
  falhas integer not null default 0,
  bloqueado_ate timestamptz
);
alter table public.treino_acesso enable row level security;
alter table public.treino_estado enable row level security;
alter table public.treino_copias enable row level security;
alter table public.treino_tentativas enable row level security;
revoke all on public.treino_acesso, public.treino_estado, public.treino_copias, public.treino_tentativas from anon, authenticated;

-- devolve null se o código está certo, ou a mensagem de erro
create or replace function public._treino_erro(p_codigo text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  hd json := nullif(current_setting('request.headers', true), '')::json;
  o text := coalesce(nullif(hd ->> 'cf-connecting-ip', ''), nullif(trim(split_part(hd ->> 'x-forwarded-for', ',', 1)), ''), 'desconhecido');
  h text;
begin
  -- 5 erros por endereço, ou 40 no total, param as tentativas por um tempo
  if exists (select 1 from public.treino_tentativas where origem in (o, '*') and bloqueado_ate > now()) then
    return 'Muitas tentativas erradas. Espere alguns minutos.';
  end if;
  select codigo_hash into h from public.treino_acesso where id = 1;
  if h is not null and p_codigo is not null and extensions.crypt(p_codigo, h) = h then
    delete from public.treino_tentativas where origem in (o, '*');
    return null;
  end if;
  insert into public.treino_tentativas as x (origem, falhas) values (o, 1), ('*', 1)
  on conflict (origem) do update set falhas = x.falhas + 1;
  update public.treino_tentativas set bloqueado_ate = now() + interval '5 minutes', falhas = 0 where origem = o and falhas >= 5;
  update public.treino_tentativas set bloqueado_ate = now() + interval '15 minutes', falhas = 0 where origem = '*' and falhas >= 40;
  return 'Código incorreto.';
end $$;

create or replace function public.treino_ler(p_codigo text)
returns json language plpgsql security definer set search_path = public as $$
declare e text := public._treino_erro(p_codigo); s public.treino_estado;
begin
  if e is not null then return json_build_object('erro', e); end if;
  select * into s from public.treino_estado where id = 1;
  if not found then return json_build_object('rev', 0, 'dados', null); end if;
  return json_build_object('rev', s.rev, 'dados', s.dados);
end $$;

-- só grava se o app partiu da versão mais nova; senão devolve a nova para o app juntar
create or replace function public.treino_salvar(p_codigo text, p_dados jsonb, p_rev integer)
returns json language plpgsql security definer set search_path = public as $$
declare e text := public._treino_erro(p_codigo); s public.treino_estado;
begin
  if e is not null then return json_build_object('erro', e); end if;
  if p_dados is null or jsonb_typeof(p_dados) <> 'object' or length(p_dados::text) > 1000000 then
    return json_build_object('erro', 'Dados inválidos.');
  end if;
  insert into public.treino_estado (id, dados, rev) values (1, '{}'::jsonb, 0) on conflict (id) do nothing;
  select * into s from public.treino_estado where id = 1 for update;
  if s.rev <> p_rev then return json_build_object('conflito', true, 'rev', s.rev, 'dados', s.dados); end if;
  update public.treino_estado set dados = p_dados, rev = s.rev + 1, atualizado = now() where id = 1;
  insert into public.treino_copias (dia, dados) values ((now() at time zone 'America/Fortaleza')::date, p_dados)
  on conflict (dia) do update set dados = excluded.dados;
  delete from public.treino_copias where dia < current_date - 60;
  return json_build_object('rev', s.rev + 1);
end $$;

revoke execute on function public._treino_erro(text), public.treino_ler(text), public.treino_salvar(text, jsonb, integer) from public, anon, authenticated;
grant execute on function public.treino_ler(text), public.treino_salvar(text, jsonb, integer) to anon, authenticated;
