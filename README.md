# Amigo Secreto

Aplicação responsiva em React, TypeScript, Vite, Tailwind CSS e componentes no padrão shadcn/ui. Os dados ficam no Supabase; o navegador comunica-se somente com a Edge Function `gift-board`.

## Arquitetura e banco de dados

- `src/components`, `src/pages`, `src/hooks`, `src/services`, `src/types` e `src/utils` organizam interface, estado, chamadas, tipos e validações.
- `participants` armazena nomes; `gift_ideas` armazena as sugestões relacionadas por chave estrangeira com exclusão em cascata.
- A migration [20261201200000_create_gift_ideas.sql](./supabase/migrations/20261201200000_create_gift_ideas.sql) cria tabelas, índices, validações, triggers de atualização, RLS e a rotina atômica de cadastro.

## Segurança

- RLS está habilitado e não há políticas de acesso direto; os privilégios de `anon` e `authenticated` às tabelas foram revogados.
- `SUPABASE_SERVICE_ROLE_KEY` é usada exclusivamente na Edge Function e nunca deve ser configurada como variável `VITE_*`.
- A Edge Function desabilita a validação JWT do gateway para aceitar chaves publishable; alterações continuam protegidas pelo token individual validado no servidor.
- Consultas públicas passam pela Edge Function. Alterações exigem um token aleatório emitido no cadastro, armazenado somente em hash no banco e guardado no navegador do participante. A função confere o token e limita cada alteração ao participante e à dica correspondentes.
- Nomes, presentes e links são validados no navegador, na função e, para as regras fundamentais, no PostgreSQL.
- Nomes e dicas são públicos para permitir a consulta do grupo. Como não há autenticação individual, quem controlar o navegador usado no cadastro poderá gerenciar as dicas daquele participante.

## Configuração local

1. Crie um projeto no [Supabase](https://supabase.com/).
2. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas configurações de API do projeto. No frontend, use apenas a chave pública `anon`/publishable.
3. Instale e autentique a CLI do Supabase. Associe o projeto com `supabase link --project-ref SEU_PROJECT_REF`.
4. Execute a migration com `supabase db push`.
5. Publique a Edge Function com `supabase functions deploy gift-board`. No Windows, instale a CLI pelo Scoop, conforme o [guia oficial](https://supabase.com/docs/guides/local-development/cli/getting-started):

   ```sh
   scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
   scoop install supabase
   supabase login
   supabase link --project-ref SEU_PROJECT_REF
   supabase functions deploy gift-board
   ```

   O Supabase injeta as variáveis de projeto e a chave secreta no ambiente da função. Não cadastre variáveis reservadas com prefixo `SUPABASE_` e nunca coloque uma chave secreta no `.env` do frontend.

6. Instale dependências e inicie o Vite:

   ```sh
   npm install
   npm run dev
   ```

## Publicação na Vercel

1. Envie o projeto para um repositório no GitHub.
2. Na Vercel, importe esse repositório. O comando de build é `npm run build` e a pasta de saída é `dist`.
3. Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em **Project Settings → Environment Variables** para os ambientes desejados.
4. Publique ou faça redeploy. A Edge Function e a migration são publicadas no Supabase, não na Vercel.

## Checklist de validação

- [ ] Cadastrar um participante e confirmar que o cartão aparece sem recarregar a página.
- [ ] Tentar cadastrar o mesmo nome com capitalização diferente; o cadastro deve ser impedido.
- [ ] Cadastrar várias dicas, inclusive sem link, e rejeitar URLs inválidas.
- [ ] Abrir cartões e conferir nome e link das dicas.
- [ ] No navegador usado no cadastro, editar e excluir uma dica; confirmar a exclusão.
- [ ] Em outro navegador, confirmar que as dicas são visíveis, mas não editáveis.
- [ ] Pesquisar participantes, conferir contadores e ordenação alfabética.
- [ ] Testar layout e modais em larguras de celular, tablet e desktop.
- [ ] Confirmar que tabelas não aceitam acesso direto com a chave pública e que nenhum `service_role` está presente no bundle ou em variáveis `VITE_*`.
- [ ] Desconectar o Supabase ou remover as variáveis e conferir o feedback de erro.
