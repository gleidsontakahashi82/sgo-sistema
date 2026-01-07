# Manual de Testes - SGO v2.0

O sistema foi atualizado para utilizar React + Supabase.

## 1. Instalação
Como houve adição de novas bibliotecas (`@supabase/supabase-js`), é necessário atualizar as dependências:

```bash
npm install
```

## 2. Configuração do Banco de Dados
O sistema agora exige um backend.
1. Crie um projeto no [Supabase](https://supabase.com).
2. Execute o script `supabase_schema.sql` no SQL Editor do Supabase.
3. Copie as chaves (URL e Anon Key) para o arquivo `.env`.

## 3. Execução
```bash
npm run dev
```

## 4. Testando o Fluxo
1. **Login**: Tente logar com um usuário cadastrado no Supabase Authentication.
   - Se ainda não tiver usuário, crie um no painel do Supabase.
   - O sistema criará o perfil de 'fiscal' automaticamente no primeiro acesso.
2. **Nova OS**: Clique em "Emitir Nova OS". O dado será salvo na tabela `service_orders`.
3. **Listagem**: A lista carrega dados reais do banco.
4. **Atesto**: Clique em "Atestar" numa OS pendente. O status mudará no banco.

## Solução de Problemas
- **Erro de Conexão**: Verifique se as variáveis no `.env` estão corretas.
- **Tela Branca**: Verifique o Console do navegador (F12) para erros de JavaScript.
