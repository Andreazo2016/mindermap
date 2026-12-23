# MinderMap

Editor web de mapas mentais. Crie mapas, adicione tópicos e subtópicos com um clique, arraste tópicos para reorganizar a hierarquia e exporte o resultado como imagem PNG. Os mapas ficam salvos na sua conta, com salvamento automático.

Feito com [vinext](https://github.com/cloudflare/vinext) (Next.js sobre Vite), React 19, Cloudflare Workers e Cloudflare D1 (SQLite) com Drizzle.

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

Pré-requisito: Node.js `>=22.13.0`.

```sh
npm run install:ci   # instala as dependências pelo lockfile
npm run dev          # inicia em http://127.0.0.1:5173
```

Em desenvolvimento local o login é simulado: clique em **Entrar com ChatGPT** para entrar como o usuário de teste `local_seedy` (Seedy). Em produção, o login é feito pela plataforma de hospedagem (Sign in with ChatGPT).

### Banco de dados local (D1)

A tabela de mapas é criada pela migração em `drizzle/`. Para aplicá-la no banco local, gere o build uma vez e execute a migração:

```sh
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB \
  --local --config dist/server/wrangler.json --persist-to .wrangler/state \
  --file drizzle/0000_fluffy_mister_fear.sql
```

Os dados locais ficam em `.wrangler/state` (ignorado pelo git).

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Build do Worker para publicação |
| `npm start` | Roda o build localmente com Wrangler |
| `npm run lint` | ESLint |
| `node --test tests/*.test.ts` | Testes do modelo e do repositório |
| `npm run db:generate` | Gera migrações do Drizzle após mudar `db/schema.ts` |

## Estrutura

```
app/
  page.tsx               página inicial (exige login)
  minder-app.tsx         biblioteca e editor (cliente)
  globals.css            estilos
  api/maps/route.ts      GET lista / POST cria mapa
  api/maps/[id]/route.ts GET / PUT (com versão) / DELETE
lib/
  model.ts               tipos, validação, layout automático e geração do SVG usado na exportação
  repository.ts          acesso ao D1
db/schema.ts             schema Drizzle
drizzle/                 migrações SQL
tests/                   testes (node --test)
worker/index.ts          entrada do Cloudflare Worker
```

## API

Todas as rotas exigem usuário autenticado e só acessam os mapas do próprio usuário.

- `GET /api/maps`: lista os mapas, com título, versão, data, número de tópicos e prévia.
- `POST /api/maps`: cria um mapa a partir de `{ document }`.
- `GET /api/maps/:id`: retorna um mapa.
- `PUT /api/maps/:id`: salva uma nova versão. Retorna conflito se a versão enviada estiver desatualizada.
- `DELETE /api/maps/:id`: exclui o mapa.
