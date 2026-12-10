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
| `public/premios/` | prêmio do campeão do bolão da TGA: `tga-moldura.webp` (furo da foto no centro), `tga-borda.webp` (cortada em 9 pedaços em volta do cartão) e `tga-titulo.webp` (o texto é escrito em código por cima da placa) |
| `public/festas/cn/` | desenhos dourados do Ano Novo Chinês (.svg; dá para editar direto) |
| `public/fontes/`, `public/molduras/`, `public/logo/`, `public/sons/`, `public/stickers/` | fontes dos nomes, molduras do avatar, logo, soundboard, figurinhas |
| `termo-palavras.js` | palavras do Termo: `RESPOSTAS` (as do dia, 5 letras) e `ACEITAS` |
| `bolao-tga2026.js` | categorias e indicados do bolão da The Game Awards 2026 (canal #tga-2026). Não mude a ordem depois que alguém votar |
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
anterior. Sem terminal, use o "Rollback" do Render (veja "Problemas comuns", seção 9).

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
- **Bolão da TGA** (canal #tga-2026, botão do troféu): fechar a votação antes da hora ou
  reabri-la (antes das 21h25 volta ao horário; depois, fica aberta até um admin fechar), e, depois que fecha, tocar em **Venceu** no indicado que ganhou cada
  categoria (dá para desmarcar se errar). O placar se atualiza sozinho para todo mundo.
  No fim, na aba Placar, **Premiar o 1º lugar** dá ao campeão (para sempre) a moldura, a borda e
  o título "Verdadeiro Gaymer: JOGOU TODOS!!!". Empate em pontos e acertos: você escolhe quem.
  Errou? **Premiar de novo** passa o prêmio para quem estiver em 1º.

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

## 9. Problemas comuns que você mesmo resolve

### Site e publicação

**O site demora uns segundos (ou 1 minuto) para abrir.**
É normal logo depois de uma publicação ou de o servidor reiniciar. Se acontece toda hora, veja
no painel → Servidor → "Servidor ligado" (a data só muda quando ele reinicia) e confira no
Render, em Environment, se não existe `MANTER_ACORDADO` com o valor `0`.

**O site saiu do ar no fim do mês.**
O Render grátis suspende quando passam as 750 horas ou os 5 GB de tráfego do mês, e o site volta
sozinho no mês seguinte. Para não acontecer: não crie outro serviço grátis na mesma conta do
Render e fique de olho na barra de tráfego (painel → Servidor).

**Publiquei uma mudança e o site quebrou.**
Se a versão nova nem liga, o Render continua com a anterior no ar. Se ela liga mas está com
defeito:
1. No Render, abra o serviço → Events, ache a última publicação que funcionava e clique em
   **Rollback** → **Rollback to this deploy**. Em 1 ou 2 minutos o site volta como era.
2. O Rollback desliga a publicação automática (para o defeito não voltar no próximo envio).
   Depois de corrigir o código, religue em Settings → Auto-Deploy → **On Commit**.

**"Failed to fetch" testando no computador.**
O `index.html` foi aberto direto da pasta. Abra pelo `iniciar.bat` (http://localhost:3000).

### Entrar e contas

**Esqueci a senha de admin.**
Render → serviço → Environment → edite `ADMIN_SENHA` com uma senha nova (sem aspas) e clique em
"Save and deploy". Espere terminar e entre com "Sou admin". No computador, acrescente
`set "ADMIN_SENHA=senha-nova"` no `iniciar.bat`, embaixo de `set "ABRIR_NAVEGADOR=1"`.

**Errei a senha de admin várias vezes e agora nem a certa entra.**
Depois de 8 erros, aquele IP fica bloqueado por 10 minutos. Espere ou reinicie o serviço no
painel do Render.

**Um amigo trocou de celular ou limpou o navegador e não consegue entrar com o nome dele.**
Painel → Nomes (ou clique no nome dele) → "Gerar código de acesso". Ele entra com "Já tenho um
nome (entrar com código)". Se ele ainda tem outro aparelho logado, ele mesmo gera o código em
Configurações → Conta e aparelhos.

**Alguém ficou parado em "Pedido enviado!".**
Nome novo espera um admin: painel → Pessoas → Aprovar. Pedidos sem resposta somem em 7 dias;
aí a pessoa pede de novo.

**Bani a pessoa errada.** Painel → Banidos → desbanir.

**Um banido voltou com outra internet.**
O banimento pega o IP e o navegador. Troque a senha de entrada (`.senha nova-senha` no chat) e
passe a senha nova só para quem deve entrar. Em emergência, `.trancar` impede qualquer pessoa
nova de entrar até você usar `.destrancar` (admins sempre entram).

### Voz, câmera e transmissão

**Ninguém me ouve.**
1. Confira os botões embaixo à esquerda: o microfone tem que estar ligado e o fone não pode
   estar riscado (sala mutada desliga o microfone junto).
2. Configurações → Voz e áudio: escolha o microfone certo e fale; a barra tem que ficar verde.
3. No navegador, clique no cadeado ao lado do endereço → Microfone → Permitir, e recarregue.
4. No Windows: Configurações → Privacidade e segurança → Microfone → deixe ligado para os apps e
   para os aplicativos da área de trabalho.

**Não ouço ninguém.**
O fone não pode estar riscado; em Voz e áudio, escolha a saída certa (use "Testar som"); e
confira o volume da pessoa (clique no nome dela dentro da sala → "Volume da voz e dos sons").

**A voz ou a transmissão de alguém não conecta (fica carregando), quase sempre no 4G ou na
rede da faculdade/empresa.**
Essas redes precisam do servidor TURN. Painel → Servidor → Servidor TURN mostra se ele está
ligado e, se não estiver, o motivo:
- desligado por um admin: ligue de novo ali mesmo;
- chegou no limite de segurança (700 GB em 31 dias): ele volta sozinho quando o uso cair;
- a chave não funcionou: veja "Algo que usa chave parou", mais abaixo.

Enquanto isso, a pessoa pode usar o Wi-Fi de casa.

**A transmissão vai sem som.**
No navegador, marque a opção de compartilhar o áudio na janela de escolher o que mostrar. No
programa, "Só desta janela" e "Só de um programa" precisam do Windows 11; no Windows 10, use
"Computador todo" (sem chamada de voz aberta).

### Programa para Windows

**"O Windows protegeu o computador" ao instalar.**
Clique em "Mais informações" → "Executar assim mesmo". O aviso aparece porque o programa não
tem certificado pago, não porque tenha algo errado.

**O site avisa que o programa está desatualizado.**
Feche e abra o programa: ele baixa a versão nova e pergunta se pode reiniciar. Se não der, baixe
o instalador de novo pelo link "Baixar o programa para Windows" na tela de entrada do site.

### Visual

**Alguém não vê a data comemorativa.**
A pessoa desmarcou "Usar o visual de ..." em Configurações → Aparência. No modo leve, a
animação não aparece (o resto aparece).

**O site está pesado num computador fraco.**
Configurações → Aparência → "Habilitar modo leve".

### Espaço, chaves e Termo

**A barra de espaço do Upstash ficou amarela (passou de 70%).**
Painel → Servidor → Espaço guardado mostra o que está ocupando. Dá para tirar GIFs pesados de
perfil (Moderar, no nome da pessoa) ou ligar o arquivo de mensagens antigas no GitHub (LEIA-ME,
"Arquivo no GitHub"). `.limpar` apaga **todas** as mensagens do canal: baixe um backup antes. Em
100%, o Upstash grátis para de aceitar mensagens novas, sem cobrar nada.

**Algo que usa chave parou (GIFs, YouTube, Spotify, notícias com voz, TURN, arquivo no
GitHub), ou o painel avisa que uma chave venceu.**
Gere uma chave nova no site do serviço (o LEIA-ME explica onde, em cada um), cole no Render →
Environment, na variável certa, e clique em "Save and deploy". A chave só vai no Render, em mais
nenhum lugar.

**Apaguei o canal #termo.**
Ele não volta sozinho, e criar outro com o mesmo nome não traz o jogo de volta (precisa mexer no
código). Renomear ou mudar o canal de lugar pode à vontade.

**Apaguei o canal #tga-2026 (bolão).**
Ele não volta sozinho. Os votos continuam guardados, mas sem o canal não dá para ver.

**Marquei o vencedor errado no bolão.**
Abra o bolão, toque em **Desmarcar** no indicado marcado e depois em **Venceu** no certo. O
placar é recalculado na hora, e a mensagem nova no canal sai como "corrigido".

### Quando nada disso resolve

- Painel → Problemas mostra os erros que aconteceram na página das pessoas e os relatos do botão
  "Relatar problema".
- Antes de qualquer coisa arriscada, baixe um backup (painel → Servidor → "Baixar backup").

## 10. Pedir ajuda a outra IA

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
