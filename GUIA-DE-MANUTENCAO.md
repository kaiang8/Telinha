# Guia de manutenção do Caras E Telas

Este guia é para quem for mexer no código depois: você, outra pessoa ou uma IA. O LEIA-ME.txt
explica o que o site tem e como usar. Aqui está como o projeto é montado, as regras dele e o
caminho seguro para mudar alguma coisa.

## 1. Como tudo se encaixa

| Peça | Onde fica | Observação |
|---|---|---|
| Código | GitHub, `kaiang8/Telinha`, ramo `main` | público; nunca tem dados nem senhas |
| Site | Render (plano grátis), https://telas-e-bocas.onrender.com | publica sozinho a cada envio para a `main` |
| Dados | Upstash (plano grátis, 256 MB) | mensagens, perfis, imagens, sons, Termo |
| Chaves e senhas | variáveis de ambiente no painel do Render | nunca no código |
| Programa para Windows | `desktop/` (Electron) | o GitHub monta o instalador e publica em Releases; quem tem o programa atualiza sozinho |

Nada disso depende de assinatura de IA. Se ninguém mexer no código, o site continua funcionando
do jeito que está.

## 2. Mapa dos arquivos

| Arquivo | O que tem |
|---|---|
| `server.js` | o servidor inteiro, em Node.js puro (sem dependências): rotas da API, salas, painel de admin, Termo, datas comemorativas, limites de uso |
| `public/index.html` | a página |
| `public/app.js` | todo o site do lado de quem usa (um arquivo grande, organizado por seções com `// ===` no título) |
| `public/style.css` | todo o visual |
| `public/tema.js` | cores, tema claro/escuro, paletas e as cores de cada data comemorativa |
| `public/voz-efeito.js`, `public/voz-portao.js` | o "Mudar a voz" e o corte de ruído do microfone (rodam como AudioWorklet) |
| `public/som-programa.js` | o som de um programa só (programa para Windows) |
| `public/festas/` | figuras das datas comemorativas; `cn-*.webp` são os medalhões do Ano Novo Chinês |
| `public/festas/cn/` | desenhos dourados do Ano Novo Chinês (.svg; dá para editar direto) |
| `public/fontes/`, `public/molduras/`, `public/logo/`, `public/sons/`, `public/stickers/` | fontes dos nomes, molduras do avatar, logo, soundboard, figurinhas |
| `termo-palavras.js` | palavras do Termo: `RESPOSTAS` (as do dia, 5 letras) e `ACEITAS` |
| `termo-dicionario.js` | dicionário que aceita os palpites (licença MPL-2.0, no topo do arquivo) |
| `desktop/` | o programa para Windows; a versão fica em `desktop/package.json` |
| `.github/workflows/site.yml` | "Site no ar": confere se o Render publicou o último envio |
| `.github/workflows/programa.yml` | "Programa para Windows": monta, testa e publica o instalador |
| `.github/workflows/sons.yml`, `imagens.yml` | rodam só na mão, para trocar sons do soundboard e baixar imagens para revisar |
| `render.yaml` | configuração do serviço no Render |
| `iniciar.bat` | abre o site no seu computador para testar |
| `LEIA-ME.txt` | o manual (BOM + quebras de linha do Windows: mantenha assim ao editar) |

## 3. Regras do projeto

1. **Nunca enviar `data.json`** nem os outros arquivos de dados (`*-imagens.json`,
   `*-mensagens.json` e parecidos). O `.gitignore` já barra, mas confira com `git status` antes
   de cada envio.
2. **Nada pago.** Só planos grátis, sem cartão e sem créditos.
3. **Nunca colar senha, token ou chave** em conversa, no código ou num commit. Chaves ficam nas
   variáveis de ambiente do Render.
4. **Testar antes de publicar.** Na dúvida, não publica.
5. **Desenhos originais.** Nada de personagens, logos ou marcas de terceiros.
6. **Tudo em português do Brasil**: textos do site, comentários e mensagens de commit.
7. **Commits em nome de** `kaiang8 <kaiang8@users.noreply.github.com>`.
8. **Atualizar o LEIA-ME.txt** quando mudar algo que as pessoas usam.

## 4. Testar no seu computador

1. Instale o Node.js 18 ou mais novo (https://nodejs.org).
2. Dê dois cliques em `iniciar.bat` (no Mac ou Linux: `node server.js` na pasta do projeto).
3. O navegador abre em http://localhost:3000. A senha de admin aparece na janela preta.
4. Para testar como duas pessoas, abra uma janela normal e uma anônima.

Sem as variáveis do Upstash, o servidor guarda tudo em arquivos locais (`data.json` e
parecidos) e não toca nos dados de verdade. Para começar do zero, feche o servidor e apague esses
arquivos.

Variáveis úteis para teste (num terminal, antes de `node server.js`):

| Variável | Para quê |
|---|---|
| `PORT=3123` | outra porta |
| `DATA_FILE=/tmp/teste.json` | guardar os dados de teste em outro lugar |
| `ADMIN_SENHA=...` | senha de admin fixa |

O que conferir depende do que mudou, mas o mínimo é:
- entrar com um nome, mandar mensagem e ver a mensagem chegar na outra janela;
- abrir o painel de admin e as Configurações;
- testar no tamanho de celular (F12 → ícone de celular);
- olhar o Console do navegador (F12) atrás de erros vermelhos.

Para uma IA com terminal: `node --check server.js`, `node --check public/app.js` e
`node --check public/tema.js` acham erros de sintaxe; para testes automáticos, suba o servidor com as variáveis acima e use o Playwright com
dois contextos de navegador (duas pessoas).

## 5. Publicar

**Pelo terminal (git):**

```
git status                      # confira: nada de data.json nem *-imagens.json
git add server.js public/app.js # só os arquivos que você mudou
git -c user.name="kaiang8" -c user.email="kaiang8@users.noreply.github.com" commit -m "O que mudou, em português"
git push origin main
```

**Pelo site do GitHub**, para uma mudança pequena: abra o arquivo, clique no lápis, edite e
clique em "Commit changes" direto na `main`.

Nos dois casos, o Render publica em 2 a 5 minutos. Para confirmar, abra a aba **Actions** do
repositório: o "Site no ar" do seu envio tem que ficar verde. Com o GitHub CLI:

```
gh api "repos/kaiang8/Telinha/actions/runs?head_sha=$(git rev-parse HEAD)" --jq '.workflow_runs[] | "\(.name): \(.status) \(.conclusion)"'
```

O esperado é `Site no ar: completed success`.

**Se quebrou algo:** `git revert HEAD` e `git push origin main` publicam de novo a versão
anterior. No painel do Render também dá para voltar uma publicação ("Rollback").

## 6. Programa para Windows

- Mudanças em `public/` ou `server.js` **não** precisam de versão nova do programa: ele abre o
  próprio site e já pega tudo.
- Mudanças em `desktop/` precisam de versão nova: aumente `"version"` em `desktop/package.json`
  (por exemplo, de 1.4.12 para 1.4.13) e envie. O GitHub monta, testa e publica o instalador em
  Releases, e os programas instalados se atualizam sozinhos.
- Se o instalador falhar, a aba Actions mostra o passo que deu errado. A versão que já estava
  publicada continua valendo.
- As novidades que aparecem para as pessoas ficam em `NV_MUDOU`, no `public/app.js` (a primeira
  da lista é a mais nova).

## 7. O dia a dia (sem mexer em código)

Tudo isto se faz pelo painel de admin:

- **Datas comemorativas** (aba Datas): um clique liga o visual para todo mundo e não liga
  sozinho. Próximos Anos Novos Chineses, na pasta "Ano Novo Chinês":

  | Ano | Animal | Começa em |
  |---|---|---|
  | 2027 | Cabra | 06/02/2027 |
  | 2028 | Macaco | 26/01/2028 |
  | 2029 | Galo | 13/02/2029 |
  | 2030 | Cão | 03/02/2030 |

- **Nomes novos** (aba Pessoas): aprovar ou recusar.
- **Moderar** (clique no nome de alguém): silenciar, renomear, tirar som de entrada, foto,
  faixa ou fundo do cartão, expulsar, banir.
- **Backup** (aba Servidor → "Baixar backup"): guarde um de vez em quando.
- **Espaço e tráfego** (aba Servidor): o Upstash grátis tem 256 MB e o Render grátis, 5 GB de
  tráfego por mês. O painel mostra quanto já foi usado dos dois, e o site avisa os admins no
  chat quando o tráfego do mês está acabando.
- **Relatos de problema** (aba Problemas).

Coisas que rodam sozinhas: a palavra do Termo de cada dia (1.134 palavras, uns 3 anos sem
repetir; depois a lista recomeça), os rankings do Termo e o campeão do mês, e o servidor se
mantém acordado.

## 8. Limites dos planos grátis

- **Render**: 750 horas por mês, e o site acordado direto usa quase todas. Não crie outro
  serviço grátis na mesma conta. Passou de 5 GB de tráfego no mês, o Render suspende o site
  até o mês seguinte.
- **Upstash**: 256 MB. Fotos, GIFs e sons ocupam a maior parte. O painel mostra quanto está
  usado.
- **GitHub Actions**: grátis para repositório público.

## 9. Pedir ajuda a outra IA

Cole isto no começo da conversa (e anexe o arquivo que for mudar, se a IA não ler o GitHub):

```
Vou mexer no Caras E Telas, um site privado tipo Discord para os meus amigos.
- Código: https://github.com/kaiang8/Telinha (ramo main). Leia o GUIA-DE-MANUTENCAO.md e o LEIA-ME.txt antes.
- Node.js puro no server.js; o site todo em public/app.js, public/style.css e public/tema.js.
- Publica sozinho no Render a cada envio para a main; os dados ficam no Upstash.
Regras:
- Responda em português do Brasil e comece cada resposta com "Classificação: Baixo/Médio/Alto/Extra" (o tamanho da tarefa).
- Nunca envie data.json nem arquivos de dados; nunca me peça para colar senha, token ou chave.
- Nada pago: só planos grátis.
- Teste antes de publicar; se tiver dúvida, não publique e me pergunte.
- Desenhos originais, sem personagens ou marcas de terceiros.
- Commits em português, como kaiang8 <kaiang8@users.noreply.github.com>.
- Atualize o LEIA-ME.txt quando mudar algo que as pessoas usam.
O que eu quero agora: ...
```
