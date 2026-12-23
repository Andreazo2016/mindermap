# MinderMap

Editor web de mapas mentais. Crie mapas, adicione tópicos e subtópicos com um clique, arraste tópicos para reorganizar a hierarquia e exporte o resultado como imagem PNG. Os mapas ficam salvos na sua conta, com salvamento automático.

Feito com Next.js 16 e React 19, login com Google pelo [Better Auth](https://www.better-auth.com) e banco SQLite (o `node:sqlite` nativo do Node, sem dependência nativa). Roda num container Docker atrás de um Caddy.

## Funcionalidades

- **Biblioteca de mapas:** lista os seus mapas com prévia dos ramos principais; criar, abrir, renomear e excluir.
- **Edição direta no mapa:** selecione um tópico e clique no **+** para criar um subtópico. Digite o texto direto no mapa, sem modal.
  - `Enter` confirma, `Tab` confirma e já cria outro subtópico, `Esc` cancela.
  - `F2`, duplo clique ou simplesmente começar a digitar editam o tópico selecionado.
- **Arrastar para reorganizar:** solte um tópico no meio de outro para virar subtópico dele, ou na borda de cima/baixo para ficar antes/depois como irmão. O layout é automático, então o mapa se reorganiza sozinho.
- **Câmera que acompanha:** a visualização se move para manter visível o tópico em edição.
- **Navegação:** arrastar o fundo (ou segurar Espaço e arrastar) ou rolar para mover; `Ctrl` + rolagem para zoom; `Ctrl+0` ajusta à tela.
- **Teclado:** `Enter` cria um tópico irmão, `Tab` um subtópico, `Delete` exclui o ramo, `Ctrl+S` salva na hora.
- **Desfazer/refazer:** `Ctrl+Z` / `Ctrl+Shift+Z`.
- **Salvamento automático** com controle de versão: se o mesmo mapa for alterado em outra aba, o conflito é detectado em vez de sobrescrever. Rascunhos ficam no navegador até serem salvos.
- **Exportação em PNG**, com escolha de resolução, sem os controles do editor.

A lista completa de atalhos aparece no botão de ajuda do editor.

## Rodando localmente

Pré-requisito: Node.js `>=22.13.0` (recomendado 24).

```sh
npm ci
cp .env.example .env.local   # preencha BETTER_AUTH_SECRET (openssl rand -base64 32)
npm run dev                  # http://127.0.0.1:5173
```

O banco fica em `data/mindermap.db` (ignorado pelo git) e as migrações de `migrations/` rodam sozinhas na primeira conexão.

Para entrar sem configurar o Google, ponha `DEV_LOGIN=1` no `.env.local`: aparece o link **Entrar como usuário de teste** na tela inicial. Isso só funciona no `npm run dev`; em produção fica desligado.

### Login com Google

1. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crie um **ID do cliente OAuth** do tipo **Aplicativo da Web**.
2. Em **URIs de redirecionamento autorizados**, cadastre `<BETTER_AUTH_URL>/api/auth/callback/google`, por exemplo `http://127.0.0.1:5173/api/auth/callback/google` e o do domínio de produção.
3. Copie o ID e a chave secreta para `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`.
4. Liste em `ALLOWED_EMAILS` (separados por vírgula) quem pode entrar. Com a lista vazia, ninguém entra. Tirar um email da lista bloqueia a pessoa já na próxima requisição.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Build de produção (`.next/standalone`) |
| `npm start` | Roda o build localmente |
| `npm run lint` | ESLint |
| `npm test` | Testes do modelo, do banco e da lista de emails |

## Produção (VPS com Docker)

O app roda como container na rede Docker `web`, com o alias `mindermap-web:3000`, sem publicar portas. O HTTPS fica com o Caddy compartilhado da VPS.

```sh
git clone https://github.com/Andreazo2016/mindermap.git ~/mindermap && cd ~/mindermap
cp .env.example deploy/.env && chmod 600 deploy/.env   # preencha com os dados de produção
deploy/deploy.sh                                       # git pull, build e sobe
```

No Caddy compartilhado: `mindermap.<dominio> { reverse_proxy mindermap-web:3000 }`.

- O banco fica no volume `mindermap_data` (`/data/mindermap.db` dentro do container).
- `deploy/backup.sh` faz uma cópia consistente do SQLite (`VACUUM INTO`), guarda em `/var/backups/mindermap` e envia para `RCLONE_REMOTE`, se estiver definido.

## Estrutura

```
app/
  page.tsx               página inicial (login ou biblioteca)
  minder-app.tsx         biblioteca e editor (cliente)
  globals.css            estilos
  entrar/, sair/         começam o login com Google / encerram a sessão
  api/auth/[...all]/     rotas do Better Auth (callback do Google etc.)
  api/maps/route.ts      GET lista / POST cria mapa
  api/maps/[id]/route.ts GET / PUT (com versão) / DELETE
lib/
  model.ts               tipos, validação, layout automático e geração do SVG usado na exportação
  db.ts                  conexão SQLite e migrações
  auth.ts, allowlist.ts  Better Auth (Google) e lista de emails liberados
  repository.ts          consultas dos mapas
migrations/              SQL aplicado em ordem (mapas e tabelas do login)
deploy/                  compose, deploy e backup da VPS
tests/                   testes (node --test)
```

## API

Todas as rotas exigem usuário autenticado (e com email liberado) e só acessam os mapas do próprio usuário.

- `GET /api/maps`: lista os mapas, com título, versão, data, número de tópicos e prévia.
- `POST /api/maps`: cria um mapa a partir de `{ document }`.
- `GET /api/maps/:id`: retorna um mapa.
- `PUT /api/maps/:id`: salva uma nova versão. Retorna conflito se a versão enviada estiver desatualizada.
- `DELETE /api/maps/:id`: exclui o mapa.
