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
| `public/premios/` | arte dos kits de prêmio dos eventos (`tga-*`, `fut-*`, `cinema-*`, `medieval-*`, `samurai-*`, `halloween-*`, `musica-*`, `cyber-*`) e enfeites soltos (`kit-petala*`, `kit-faisca*`, `kit-chama2`). Veja a seção 11 |
| `kits-premio.js` | a lista de kits que o servidor aceita (id, nome e, no Futebol, as cores que o campeão pode trocar). O id nunca muda |
| `ferramentas/kits/` | scripts em Python que recortaram a arte dos kits (não rodam no site; veja a seção 11) |
| `ferramentas/testes/` | testes do repetidor da transmissão, com uma Cloudflare de mentira (veja a seção 12) |
| `public/festas/cn/` | desenhos dourados do Ano Novo Chinês (.svg; dá para editar direto) |
| `public/fontes/`, `public/molduras/`, `public/logo/`, `public/sons/`, `public/stickers/` | fontes dos nomes, molduras do avatar, logo, soundboard, figurinhas |
| `termo-palavras.js` | palavras do Termo: `RESPOSTAS` (as do dia, 5 letras) e `ACEITAS` |
| `bolao-tga2026.js` | categorias e indicados do bolão da TGA 2026. Só foi lido uma vez, para virar o evento `tga2026`; hoje os eventos ficam no Upstash |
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
- **Eventos (bolões com prêmio)**, na aba Eventos. O passo a passo:
  1. **Novo evento**: preencha o nome, o canal (vazio = igual ao nome), o dia e a hora em que a
     votação fecha e quem decide o vencedor de cada categoria:
     - **Um admin marca**: os votos ficam abertos e você marca o vencedor depois do prazo.
     - **A opção mais votada**: os votos ficam secretos até fechar, e o resultado sai sozinho
       no canal.
  2. **Categorias**: o nome, quanto vale acertar (1 a 10) e as opções, uma por linha (de 2 a 16).
     Cada opção pode ter uma imagem (o botão com o nome dela embaixo da lista); sem imagem, aparecem
     as iniciais.
  3. **Prêmio**: escolha o kit e escreva o título do campeão em 2 linhas de até 24 letras (a de
     cima pequena, a de baixo grande). A prévia mostra como fica.
  4. **Criar evento**: o canal aparece para todo mundo, com a barra e o botão do troféu.
  5. **Depois do prazo** (ou "Fechar a votação agora" na janela do bolão): no modo "admin marca",
     toque em **Venceu** na opção certa de cada categoria (dá para desmarcar). No modo "mais
     votado", não precisa fazer nada.
  6. **Premiar**: na aba Placar do bolão, **Premiar o 1º lugar**. Empate em pontos e acertos: você
     escolhe quem. **Premiar de novo** passa o prêmio para quem estiver em 1º.

  Outras regras:
  - **Editar**: depois do primeiro voto, as categorias, as opções e o modo travam; os pontos, o
    nome, o texto do canal, o kit, o título e as imagens continuam mudando.
  - **Apagar**: só sem campeão, e apaga o canal junto.
  - **"Reabrir a votação"**: antes do horário, volta a fechar no horário; depois, fica aberta até
    um admin fechar.
  - **O prêmio é para sempre**: o campeão escolhe o que usa em Configurações → Visual do perfil →
    Meus prêmios. No kit Futebol, também escolhe as duas cores.
  - **Admins usam qualquer kit**, sem ganhar: em Meus prêmios aparecem todos os kits ("Kit de
    admin"), e o título de admin mostra o texto que você escreve ali. Quem perde o admin pelo
    painel perde esses kits.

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

**Apaguei o canal de um evento (o #tga-2026, por exemplo).**
O canal não volta, mas o evento continua na aba Eventos ("canal apagado") e o prêmio de quem já
ganhou continua valendo. Sem campeão, dá para apagar o evento e criar outro.

**Marquei o vencedor errado no bolão.**
Abra o bolão, toque em **Desmarcar** na opção marcada e depois em **Venceu** na certa. O
placar é recalculado na hora, e a mensagem nova no canal sai como "corrigido".

**Premiei a pessoa errada.**
Toque em **Premiar de novo**: o prêmio passa para quem estiver em 1º no placar, e sai de quem
estava.

**O prêmio de alguém não aparece.**
A pessoa escolheu "Nenhum" em Meus prêmios, ou está vendo pelo modo leve (aí aparece parado). As
animações só aparecem no miniperfil; no chat, a mensagem do campeão mostra a moldura parada.

**Errei a data ou o texto de um evento.**
Aba Eventos → Editar. A data só muda enquanto não há vencedor marcado nem campeão.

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

## 11. Eventos e kits de prêmio (para quem mexe no código)

**Onde ficam os dados.** Num guardado à parte no Upstash (`...:eventos`), com
`{ lista, usando, migrouTga }`:
- `lista`: cada evento com o `id`, o modo (`admin` ou `maioria`), as categorias (`cats` com
  `nome`, `pts` e `op`), os `votos` (pid → índice da categoria → índice da opção), os vencedores
  (`venc`), o campeão, o kit e o título (`l1`, `l2`).
- `usando`: o que cada campeão escolheu usar. Peças de admin ficam como `kit:<id>`, com o texto
  do título em `usando[pid].texto` (`kitDeAdmin()` no `server.js`).

Os votos guardam posições, por isso o servidor trava as categorias depois do primeiro voto. As
imagens das opções ficam em `...:img:ev:<id>` e não vão no backup; os eventos vão. O bolão
antigo da TGA virou o evento `tga2026`, e o guardado `...:bolao-tga2026` ficou de cópia.

**Rotas** (no `server.js`, procure "Eventos"):
- `bolao`, `bolao-voto`, `bolao-vencedor`, `bolao-premiar` e `bolao-prazo` recebem `ev`; sem
  ele, valem para `tga2026`.
- `premio-usar` serve para Meus prêmios e `evento-img` para as imagens das opções.
- No painel ficam as ações `eventos-listar`, `evento-criar`, `evento-editar` e `evento-apagar`.
- A config pública leva `premios` (`eventos` com campeão e `usando`).

**Como um kit é feito.** São 3 peças, todas recortadas de uma folha de arte com fundo cinza liso:
1. **Moldura**: um quadro de 320 px com o furo centrado em (160,160) e raio 87, mostrado com 160 px
   (`.mf-kit`). O que encosta na foto vai numa segunda camada, por cima dela
   (`.mf-kit-frente`).
2. **Borda do miniperfil**: a arte em 9 pedaços (`border-image`), na escala 0,6. Os cantos ficam
   inteiros e o meio estica. O que fica no meio de um lado (uma coroa, um triângulo, um "play")
   sai da arte e entra por cima, centralizado. Partes que se mexem junto com a borda usam outra
   camada com os mesmos pedaços (`.kb`).
3. **Título**: camadas do mesmo tamanho, uma em cima da outra, com o texto na placa escura
   (`.kt-texto`; a posição da placa é medida em %).

Os enfeites (brilhos, pétalas, faíscas, morcegos, aranhas) são elementos `.fx`, posicionados em
% da arte. O movimento usa só `transform` e `opacity` e para no modo leve, com "menos movimento"
e com a janela fora de foco. Nada pisca mais de 3 vezes por segundo.

**Para criar um kit novo:**
1. Gere a folha de arte, com o fundo cinza #7F7F7F e as 3 peças separadas.
2. Recorte com os scripts de `ferramentas/kits/`:
   - `recorte.py` tira o fundo.
   - `kit.py` mede o furo, monta o quadro de 320 e acha a placa.
   - `samurai.py` é um exemplo completo.
   - No Futebol, `mapas.py` faz os mapas de cor.

   Grave em `public/premios/<id>-m.webp`, `<id>-b.webp` e `<id>-t.webp`.
3. No `public/app.js`, crie um `KIT_<NOME>` como os outros (procure "KIT_SAMURAI") e ponha no
   objeto `KITS`.
4. No `public/style.css`, crie o bloco "Kit <nome>":
   - os 4 números do `border-image-slice` e os `border-width` (slice × 0,6);
   - o deslocamento da borda;
   - o `aspect-ratio` do título e a posição do texto;
   - o movimento dos enfeites.
5. No `kits-premio.js`, adicione `{ id, nome }`. O servidor só aceita os kits dessa lista.
6. Teste: crie um evento com o kit, vote, feche, premie e abra o cartão do campeão. Confira no
   computador e no celular, e no modo leve.

## 12. Transmissão: direto, repetidor e tela cheia (para quem mexe no código)

- **Direto (o padrão):** quem transmite tem uma conexão por pessoa (`S.out`, no `public/app.js`) e
  divide o upload entre elas (`fatiaPorPessoa`). A resolução sai de `planoDeEnvio`, com os quadros
  reais da captura.
- **H.264 pela placa:** no Windows, o H.264 é testado numa transmissão de verdade (`H264`, no
  `app.js`). O resultado fica no aparelho e aparece no painel → Problemas.
- **Repetidor (SFU da Cloudflare):**
  - Só existe com `CLOUDFLARE_SFU_ID` e `CLOUDFLARE_SFU_TOKEN` no Render, e começa desligado (o
    admin liga em Servidor → Repetidor).
  - Com 2 ou mais pessoas, quem transmite publica uma vez: a conexão vai em `S.out` com o id
    `__sfu__`. Quem assiste recebe o sinal `sfu` e puxa pelo servidor (rota `sfu`: `publicar`,
    `puxar`, `renegociar`). A chave nunca vai para o navegador.
  - Se falhar, todo mundo volta para o direto por 2 min. Quem assiste e não conecta pelo repetidor
    pede o direto por 5 min.
  - A trava soma TURN e repetidor (`usoTotal31`, dataset `callsUsageAdaptiveGroups`).
- **Tela cheia (programa 1.4.13):** quando a janela compartilhada cobre o monitor, o programa avisa
  a página (`tela-cheia`), e a retomada entrega o monitor com o mesmo som (`CHEIA`, no
  `desktop/main.js`).
- **Testes:** em `ferramentas/testes/`, `e2e_sfu.py`, `e2e_sfu_falha.py` e `e2e_direto.py`
  (Python + Playwright + Google Chrome; rode `python3 e2e_sfu.py` dentro da pasta). Eles usam uma
  Cloudflare de mentira (`mock_sfu.js`), em que uma página no navegador faz o papel do repetidor.
  Nada sai da máquina.

