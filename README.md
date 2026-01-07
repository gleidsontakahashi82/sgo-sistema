<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# SGO - Sistema de Gestão de Ordens de Serviço

Este é um sistema completo de gestão financeira e operacional para contratos de serviço, focado em órgãos públicos (Tribunais, Secretarias).
Possui integração com **Supabase** para backend e banco de dados em tempo real.

## 🚀 Tecnologias

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **Deploy**: Vercel

## 🛠️ Configuração Inicial (Supabase)

Para fazer o sistema funcionar, você precisa configurar um projeto gratuito no [Supabase](https://supabase.com).

1. Crie um novo projeto.
2. No painel do projeto, vá em **Project Settings > API** e copie:
   - `URL`
   - `anon` / `public` key
3. Crie um arquivo `.env` na raiz do projeto (copie de `.env.local` se quiser) e adicione:
   ```env
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_chave_anonima
   ```
4. No painel do Supabase, vá em **SQL Editor** e rode o conteúdo do arquivo `supabase_schema.sql` (disponível na raiz deste repositório) para criar as tabelas e políticas de segurança.
5. Em **Authentication > Settings**, certifique-se que o "Email Provider" está habilitado.

## 📦 Rodando Localmente

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

## ☁️ Deploy na Vercel

1. Faça o push deste código para o GitHub.
2. Acesse a [Vercel](https://vercel.com) e importe o projeto.
3. Nas **Environment Variables** da configuração do projeto na Vercel, adicione as mesmas variáveis do passo 3 acima.
4. Clique em **Deploy**.

## 🔑 Acesso Inicial

Após configurar o banco, você precisará criar o primeiro usuário.
Como o registro público geralmente é desabilitado em sistemas internos, você pode:
1. Ir no painel do Supabase > Authentication > Users > Add User.
2. Criar um usuário (ex: `admin@gestor.gov`).
3. O trigger do banco de dados irá criar um perfil automaticamente. O padrão é `fiscal`. Se quiser ser admin, vá na tabela `profiles` e mude o role para `admin`.
