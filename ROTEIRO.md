# Roteiro para a IA da IDE — Site do TeleLy

> Cole este arquivo inteiro na IA da sua IDE (ou salve na raiz do projeto como `ROTEIRO.md` e peça: "Leia o ROTEIRO.md e construa o site seguindo tudo à risca").
> Instrução para a IA: **não faça perguntas**. Tome as decisões que faltarem, registre-as no final em "Decisões que tomei" e entregue o site funcionando mesmo sem os prints e sem os links reais (use os placeholders descritos abaixo).

---

## 1. O que é e o que o site precisa fazer

**TeleLy** é um programa para Windows (arquivo `.exe`) de projeção para cultos: slides (PDF), letras de músicas, Bíblia (várias versões embutidas), imagens e vídeos. Funciona offline, com o controle no computador e a projeção em uma segunda tela (projetor). Feito para igrejas.

O site tem **uma única ação principal: baixar o programa.** Tudo o mais (explicar, mostrar, tirar dúvidas, oferecer músicas em `.txt`) existe para levar a essa ação ou para ajudar quem já baixou.

Páginas:
1. `index.html` — página principal (apresentação + download).
2. `musicas/index.html` — biblioteca de músicas em `.txt` para baixar e importar no TeleLy.
3. `404.html`.

## 2. Restrições técnicas (inegociáveis)

- **Site 100% estático**: HTML + CSS + JavaScript puro. Sem framework, sem build obrigatório, sem backend, sem banco, sem formulário.
- Hospedagem **Netlify** (publicar a raiz do projeto).
- **Arquivos pesados não ficam no site.** O `.exe` e as pastas de músicas ficam no **Google Drive**; o site só tem os links. Todos os links e números vêm de `data/config.json` — para trocar versão, link ou tamanho, o dono edita **só esse JSON**, nunca o HTML.
- Peso: HTML+CSS+JS juntos abaixo de ~150 KB (sem contar imagens e fontes). Imagens em `loading="lazy"` com `width`/`height` definidos (sem salto de layout). Fontes com `font-display: swap`.
- Sem rastreadores, sem cookies, sem pop-ups. (Deixe um comentário no `<head>` mostrando onde colar um analytics que respeite privacidade, desativado.)
- Acessível e responsivo: contraste AA, navegação por teclado, `lang="pt-BR"`, link "Pular para o conteúdo", `prefers-reduced-motion` respeitado. Testar em 360, 768, 1280 e 1920 px de largura, sem rolagem horizontal.

## 3. Estrutura de pastas

```
telely-site/
├── index.html
├── 404.html
├── musicas/
│   └── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js          # header, tema, FAQ, demo de projeção
│   └── musicas.js       # busca/filtro da biblioteca
├── data/
│   ├── config.json      # app, links de download, músicas, contato
│   └── exemplo-musica.txt   # exemplo real do formato de importação (o dono coloca aqui)
├── assets/
│   ├── fonts/           # woff2 (se self-hosted)
│   └── img/
│       ├── logo/        # logo.png (fundo claro) e logo_escuro.png (fundo escuro)
│       ├── brand/       # favicon.ico, favicon-32.png, icon-192.png, icon-512.png,
│       │                # apple-touch-icon.png, og-image.png, icone-1024.png
│       └── screens/     # prints do app (ver seção 7)
├── tools/
│   └── otimizar-imagens.py   # opcional: PNG -> WebP + tamanhos responsivos (Pillow)
├── netlify.toml
├── robots.txt
├── sitemap.xml
└── README.md            # como editar links, trocar versão, publicar
```

> **Onde colocar o que o dono já tem:** as logos e os ícones já prontos vão em `assets/img/logo/` e `assets/img/brand/`; os prints das telas do app vão em `assets/img/screens/`. A IA deve referenciar exatamente esses caminhos.

## 4. Direção de design

**Ideia central: "o feixe de luz e o enquadramento."** A logo do TeleLy é um T com um feixe de luz azul saindo da barra, dentro de quatro colchetes de visor de câmera. O site inteiro usa esses dois gestos e nada mais de decoração:

- **O feixe**: no hero, um cone de luz azul desce do topo e "ilumina" o print principal do app. Só isso. Sutil, sem blur exagerado.
- **Os colchetes**: os quatro cantos aparecem em volta dos prints (e aparecem/se fecham levemente no hover). É o enquadramento da projeção.

**Tom visual:** minimalista, profissional, moderno, quieto. Muito espaço, tipografia forte, uma única cor de destaque. Parece um site de software bem cuidado, não um template.

### 4.1 Cores (tokens — usar como variáveis CSS)

```css
:root{
  --navy-950:#00103C;   /* fundo do hero e rodapé */
  --navy-900:#0E223B;   /* superfícies escuras */
  --navy-700:#16335C;
  --blue-500:#0A82FC;   /* ÚNICA cor de destaque: botão principal, feixe, links */
  --blue-400:#3D9BFF;
  --ice-200:#C8DCFF;
  --paper:#F5F7FB;      /* fundo das seções claras */
  --ink:#0B1B33;        /* texto sobre claro */
  --muted:#5B6B85;      /* texto secundário sobre claro */
  --line:#DDE4F0;       /* filetes sobre claro */
  --line-dark:rgba(255,255,255,.12);
  --white:#fff;
}
```
Azul só em: botão principal, feixe de luz, links, foco. Nunca em gradientes de fundo gigantes.

### 4.2 Tipografia
- **Títulos:** Outfit (600/700) — é a mesma família da logo.
- **Texto:** Figtree (400/500/600).
- **Rótulos técnicos** (versão, tamanho, hash, nomes de arquivo): DM Mono, pequeno, com espaçamento entre letras.
- Escala generosa: H1 `clamp(2.4rem, 5vw, 4.25rem)`, linha 1.05, espaçamento levemente negativo. Texto corrido 17–18 px, linha 1.65, largura máxima ~62 caracteres.
- Preferir fontes locais (baixar woff2 e colocar em `assets/fonts/`); se não for possível, Google Fonts com `preconnect` e `display=swap`.

### 4.3 O que NÃO fazer (para não ter cara de IA)
- Sem gradiente roxo/rosa, sem "blobs", sem glassmorphism, sem sombras gigantes, sem brilho neon.
- Sem grade de 3 ou 6 cartões iguais com ícone + título + frase. Sem emojis. Sem ícones decorativos de biblioteca.
- Sem fotos de banco de imagem (pessoas rindo, mãos levantadas, etc.). As imagens são **prints reais do programa**.
- Sem textos de efeito: nada de "revolucione", "potencialize", "solução completa", "experiência incrível", "poderoso". Frases curtas, concretas, em português do dia a dia.
- Sem animação que chame atenção para si. Movimento só onde ajuda (feixe, colchetes, demo de projeção, acordeão).
- Cantos retos ou com raio pequeno (2–6 px). Nada de cartões "pílula" por todo lado. Filetes finos (1 px) para separar.
- Alinhamento à esquerda e assimetria controlada; evitar tudo centralizado.

### 4.4 Receitas de CSS (ponto de partida)

Feixe do hero:
```css
.hero__beam{
  position:absolute; inset:0; pointer-events:none;
  background:
    radial-gradient(55% 35% at 50% 0%, rgba(10,130,252,.38), transparent 70%),
    linear-gradient(180deg, rgba(10,130,252,.30), rgba(10,130,252,0) 78%);
  clip-path:polygon(40% 0, 60% 0, 94% 100%, 6% 100%);
  mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.55) 55%,transparent 100%);
}
```

Colchetes (enquadramento) em volta de um elemento `.frame`:
```css
.frame{position:relative;--l:26px;--b:2px;--c:rgba(255,255,255,.85);--gap:-14px}
.frame::before,.frame::after{
  content:"";position:absolute;inset:var(--gap);pointer-events:none;
  background-repeat:no-repeat;transition:inset .35s ease;
}
.frame::before{background-image:
  linear-gradient(var(--c),var(--c)),linear-gradient(var(--c),var(--c)),
  linear-gradient(var(--c),var(--c)),linear-gradient(var(--c),var(--c));
  background-size:var(--l) var(--b),var(--b) var(--l),var(--l) var(--b),var(--b) var(--l);
  background-position:left top,left top,right top,right top}
.frame::after{background-image:
  linear-gradient(var(--c),var(--c)),linear-gradient(var(--c),var(--c)),
  linear-gradient(var(--c),var(--c)),linear-gradient(var(--c),var(--c));
  background-size:var(--l) var(--b),var(--b) var(--l),var(--l) var(--b),var(--b) var(--l);
  background-position:left bottom,left bottom,right bottom,right bottom}
.frame:hover{--gap:-8px}
@media (prefers-reduced-motion:reduce){.frame::before,.frame::after{transition:none}}
```
(Em seções claras, trocar `--c` por `var(--ink)` com ~55% de opacidade. Os cantos da logo são arredondados; se quiser, arredondar levemente as pontas.)

## 5. Cabeçalho e logos

- Cabeçalho fixo, transparente sobre o hero, com `logo_escuro.png`. Depois de rolar além do hero, vira sólido claro (`--paper` a ~92% com `backdrop-filter: blur(8px)` e filete inferior) e troca para `logo.png`.
- Links: **Recursos · Como usar · Músicas · Perguntas** e, à direita, botão discreto **Baixar** (contorno). Em telas pequenas: menu simples em tela cheia, sem biblioteca.
- A logo é larga (≈2,7:1). Altura no cabeçalho: ~32 px (desktop) / 26 px (mobile).
- Rodapé escuro com `logo_escuro.png`.

## 6. Seções da página principal (nesta ordem)

### 6.1 Hero (fundo `--navy-950`, texto branco)
- **Rótulo pequeno (mono):** `PROJEÇÃO PARA IGREJAS · WINDOWS`
- **H1:** `Projeção para o culto, sem complicação.`
- **Subtítulo:** `O TeleLy projeta slides, letras de músicas e a Bíblia na tela do projetor, direto do seu computador e sem precisar de internet.`
- **Botão principal (azul, grande):** `Baixar para Windows` + linha mono abaixo: `versão {version} · {size} · {os}` (vindos do JSON; se vazio, não mostrar).
- **Link secundário (texto):** `Ver como funciona ↓`
- Abaixo/à direita: o **print principal** (`01-apresentacoes.png`) dentro do `.frame`, iluminado pelo feixe. Se o print não existir, mostrar um quadro 16:9 elegante com o nome do arquivo esperado (placeholder discreto, não imagem de banco).
- Opcional (se `price.note` no JSON estiver preenchido): mostrar pequeno texto ao lado do botão, ex.: `Download gratuito`. **Não afirmar que é gratuito se o campo estiver vazio.**

### 6.2 Faixa de fatos (fundo claro, uma linha, sem ícones)
Três blocos de texto lado a lado, separados por filetes verticais:
- `Funciona sem internet` — Os dados ficam no seu computador.
- `Duas telas` — Você controla no PC e o público vê no projetor.
- `Feito para o culto` — Bíblia, músicas e slides no mesmo lugar.

### 6.3 Recursos (id `recursos`) — "capítulos", não grade
Cada capítulo: texto de um lado, **print real** no `.frame` do outro, alternando o lado. Número mono (`01`, `02`...) como único ornamento.

1. **Slides em PDF** — `Importe o PDF, o TeleLy separa as páginas e você projeta uma a uma na segunda tela. Marque o que já foi apresentado para acompanhar uma apresentação em partes.` (print: `01-apresentacoes.png`)
2. **Bíblia** — `Várias versões já vêm embutidas. Digite o livro, o capítulo e o versículo e projete em tela cheia, com a referência no rodapé. Um histórico guarda as leituras de cada dia.` (print: `02-biblia.png`, `04-projecao-biblia.png`)
3. **Músicas** — `Monte o repertório do dia, arraste para reordenar e projete a letra estrofe por estrofe, com um slide de título e autor no começo. Importe várias letras de uma vez a partir de arquivos .txt.` (print: `03-musicas.png`, `05-projecao-musica.png`)
4. **Imagens e vídeos** — `Projete imagens (PNG, JPG) e vídeos (MP4, MOV) em tamanho grande, no mesmo painel de controle.` (print: `06-imagens-videos.png`)
5. **Camadas** — `A Bíblia e as letras entram como camada sobre o slide. Quando você fecha, volta exatamente para onde estava.` (sem print; usar a demo da seção 6.4)

Depois dos capítulos, uma lista compacta em **duas colunas de texto** (sem ícones) chamada `Detalhes que fazem diferença`:
modo de teste · janela de teste e overlay · fundo configurável (cor ou imagem) · botões de tamanho de fonte A− / A+ · busca rápida ao digitar · tema claro e escuro · remover da biblioteca sem apagar do catálogo · atalhos de teclado (Delete, Esc, Ctrl+L).
> A IA deve usar **somente** esses recursos. Não inventar funcionalidades (nada de controle remoto pelo celular, nuvem, escala de membros etc.).

### 6.4 Demo "Projeção" (feita em HTML/CSS, sem imagens)
Um quadro 16:9 escuro com abas acessíveis (`role="tablist"`) **Slide · Bíblia · Música**. Cada aba troca o conteúdo com um fade curto:
- **Bíblia:** `O SENHOR é o meu pastor, nada me faltará.` e referência `Salmos 23.1` (texto de domínio público).
- **Música:** título e autor genéricos de exemplo (`Título da música` / `Autor`) e duas linhas de letra fictícias.
- **Slide:** um quadro simples com título e um subtítulo genérico.
Serve para mostrar o conceito de camadas e dá vida à página sem peso. Acompanhado do texto `É assim que o público vê.`

### 6.5 Como usar (id `como-usar`) — 3 passos numerados
1. **Baixe** o arquivo e abra o `TeleLy.exe`.
2. **Escolha a tela de projeção** (a do projetor) nas Configurações.
3. **Adicione** seus slides, músicas e versículos e projete.
Texto auxiliar: `Precisa de músicas? Baixe nossas pastas em .txt e importe de uma vez.` → link para `/musicas/`.

### 6.6 Download (id `baixar`, fundo escuro)
- Título: `Baixar o TeleLy`.
- Botão grande **Baixar para Windows** (link `app.downloadUrl`) e, logo abaixo, link pequeno `Se o download não iniciar, abra no Drive` (link `app.fallbackUrl`). Se existir `app.mirrors[]`, listar como links "Outro espelho".
- Tabela mono sem bordas pesadas: **Versão · Data · Tamanho · Sistema · SHA-256** (omitir linhas vazias). O SHA-256 com botão `Copiar` (usar `navigator.clipboard`, com fallback).
- **Bloco "O Windows avisou algo?"** (importante, o arquivo não é assinado): explicar em linguagem simples que, por ser um programa novo, o Windows pode mostrar "O Windows protegeu o computador". Passos: clicar em **Mais informações** → **Executar assim mesmo**. Dizer que o hash acima permite conferir o arquivo. Tom calmo, sem dramatizar.
- Requisitos mínimos em uma linha mono (vindos do JSON).
- Histórico de versões em `<details>` ("Novidades"), alimentado por `app.changelog[]`.

### 6.7 Músicas (teaser na home)
Faixa curta: `Biblioteca de músicas em .txt` + texto `Pastas organizadas por artista, prontas para importar no TeleLy.` + botão secundário `Abrir biblioteca` → `/musicas/`.

### 6.8 Perguntas (id `perguntas`) — `<details>` estilizado, filetes finos
- **Preciso de internet?** Não. Depois de baixado, o TeleLy funciona offline.
- **Quais versões do Windows funcionam?** (usar `app.os` do JSON).
- **Preciso instalar?** (responder conforme `app.kind`: `portable` = "Não, basta abrir o arquivo"; `installer` = "Sim, execute o instalador").
- **Como uso duas telas?** Conecte o projetor, escolha a tela de projeção nas Configurações e controle tudo no computador.
- **Posso usar meus slides do PowerPoint?** Exporte como PDF e importe no TeleLy.
- **Como importo as músicas?** Aba Músicas → Nova música → importar .txt (ver `/musicas/`).
- **O Windows bloqueou o programa.** Ver o bloco da seção de download.
- **Onde ficam meus dados?** No seu computador, em um banco local. Nada vai para a internet.
- **Encontrei um erro / tenho uma sugestão.** Contato conforme `contact` do JSON.

### 6.9 Rodapé
Logo escura · `Sistema desenvolvido por Miquéias Teles, 2026. Todos os direitos reservados.` · links: Baixar, Músicas, Perguntas, Contato · aviso curto sobre direitos autorais das músicas (ver 8.4).

## 7. Prints do app (o dono vai fornecer)

Pasta: `assets/img/screens/`. Nomes esperados (PNG, 1920×1080 ou maior, janela maximizada, tema consistente, sem dados pessoais):

| Arquivo | O que mostra |
|---|---|
| `01-apresentacoes.png` | aba Apresentações com a grade de miniaturas |
| `02-biblia.png` | aba Bíblia com busca livro → capítulo → versículo |
| `03-musicas.png` | aba Músicas com o repertório do dia |
| `04-projecao-biblia.png` | tela de projeção em tela cheia com um versículo |
| `05-projecao-musica.png` | tela de projeção em tela cheia com uma letra |
| `06-imagens-videos.png` | abas Imagens/Vídeos |
| `07-configuracoes.png` | (opcional) Configurações |

Regras para a IA:
- Usar `<picture>` com WebP quando existir, PNG como fallback; `alt` descritivo em português (ex.: "Aba Bíblia do TeleLy com a busca por livro e capítulo").
- Se um arquivo não existir, o site **não quebra**: mostrar o quadro 16:9 placeholder com o nome esperado.
- Criar `tools/otimizar-imagens.py` (Pillow): converte cada PNG em WebP (qualidade ~82) em larguras 800, 1200 e 1920 e imprime o `srcset`. Documentar no README.
- Prints sempre dentro do `.frame`, sem moldura de navegador falsa e sem sombra pesada (uma sombra suave de 1 camada no máximo).

## 8. Biblioteca de músicas (`/musicas/`)

### 8.1 Cabeçalho da página
Título: `Músicas para importar no TeleLy`. Texto: `Arquivos .txt prontos, organizados por artista. Baixe a pasta de quem você precisa ou tudo de uma vez.`

### 8.2 Bloco "Baixar tudo"
Destaque no topo: botão **Baixar todas as músicas** (`songs.all.url`), com contagem e tamanho se existirem (`{count} músicas · {size}`).

### 8.3 Lista de artistas
- Campo de **busca** (filtra enquanto digita, ignorando acentos e maiúsculas) e contador "N artistas".
- Lista em linhas (não cartões): nome do artista · quantidade de músicas (mono) · botão `Baixar pasta`.
- Ordem alfabética, com agrupamento por letra (A, B, C…) e índice lateral/topo para pular. Dados de `songs.artists[]` do JSON: `{ "name", "count", "size", "url", "type" }`.
- Se `type` for `"folder"`, o botão diz `Abrir pasta no Drive`; se for `"file"` (um `.zip`), diz `Baixar pasta (.zip)`.
- Estado vazio amigável quando a busca não encontra nada.

### 8.4 Como importar no TeleLy
Passos numerados curtos: baixe e **descompacte** a pasta → no TeleLy abra a aba **Músicas** → **Nova música** → **Importar .txt** → selecione um ou vários arquivos.
Mostrar o formato esperado dentro de um bloco de código **carregando o conteúdo de `data/exemplo-musica.txt`** com `fetch` (o dono coloca ali um arquivo real). Se o arquivo não existir, esconder o bloco. Formato de referência: título entre colchetes, autor entre parênteses, letra entre aspas e estrofes separadas por linha em branco — **confirmar sempre pelo arquivo de exemplo, não inventar o formato.**
**Aviso de direitos autorais** (texto editável em `songs.notice` no JSON), exibido discretamente na página e no rodapé. Texto padrão: `As letras pertencem aos seus autores e editoras. Esta biblioteca é oferecida para uso em cultos e reuniões da igreja. Se você é titular de algum conteúdo e deseja a remoção, entre em contato.`

## 9. `data/config.json` (modelo — a IA deve criar com estes campos)

```json
{
  "app": {
    "name": "TeleLy",
    "version": "",
    "releaseDate": "",
    "size": "",
    "os": "Windows 10 ou 11 (64 bits)",
    "kind": "portable",
    "sha256": "",
    "downloadUrl": "https://drive.google.com/uc?export=download&id=COLE_O_ID_DO_ARQUIVO",
    "fallbackUrl": "https://drive.google.com/file/d/COLE_O_ID_DO_ARQUIVO/view",
    "mirrors": [],
    "changelog": [
      { "version": "", "date": "", "notes": [] }
    ]
  },
  "price": { "note": "" },
  "songs": {
    "notice": "",
    "all": { "url": "", "type": "folder", "count": 0, "size": "" },
    "artists": [
      { "name": "Exemplo de Artista", "count": 0, "size": "", "url": "", "type": "file" }
    ]
  },
  "contact": { "email": "", "whatsapp": "", "instagram": "" },
  "site": { "url": "https://SEU-DOMINIO.netlify.app", "language": "pt-BR" }
}
```
Regras: campo vazio = não mostrar aquele item (nunca mostrar "undefined", "0" ou texto de exemplo ao público). O JS carrega o JSON com `fetch` e preenche os `data-*`. Se o fetch falhar, o botão de download usa um link embutido no HTML como reserva.

**Sobre os links do Google Drive (para constar no README):**
- Compartilhar como **"Qualquer pessoa com o link"**.
- Download direto de arquivo: `https://drive.google.com/uc?export=download&id=ID_DO_ARQUIVO`. Em arquivos grandes (acima de ~100 MB) o Drive pode mostrar uma página de confirmação de vírus; por isso existe o `fallbackUrl`.
- **Pasta do Drive não baixa em um clique por link.** Recomendado: compactar cada pasta de artista em `.zip`, subir o `.zip` e usar `type: "file"`. Se preferir abrir a pasta no próprio Drive, usar `type: "folder"` (o botão muda o texto).
- O Drive limita downloads muito frequentes de um mesmo arquivo. Por isso `mirrors[]` aceita um segundo endereço (ex.: GitHub Releases).

## 10. SEO, compartilhamento e metadados
- `<title>`: `TeleLy — Projeção de slides, músicas e Bíblia para igrejas`. Meta description de ~150 caracteres. `canonical`. Tema da barra do navegador `#00103C`.
- Open Graph e Twitter Card com `assets/img/brand/og-image.png` (1200×630, já pronto).
- Ícones: `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, e um `site.webmanifest` simples com `icon-192.png` e `icon-512.png`.
- JSON-LD `SoftwareApplication` (nome, categoria `MultimediaApplication`, `operatingSystem: Windows`, versão do JSON, `offers` só se `price.note` indicar gratuito).
- `robots.txt` e `sitemap.xml` (home e `/musicas/`).

## 11. Netlify (`netlify.toml`)
- `publish = "."`, sem comando de build.
- Cabeçalhos: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` restritiva.
- Cache: `assets/*` por 1 semana; `data/*.json`, `*.html` e `*.css/js` com `max-age=0, must-revalidate` (para o dono ver mudanças de link na hora).
- Redirecionamentos: `/baixar` → `/#baixar`; `404.html` como página de erro.
- README com o passo a passo: arrastar a pasta no Netlify Drop ou conectar ao Git; configurar domínio próprio e HTTPS.

## 12. Comportamentos de interface
- Rolagem suave só com `prefers-reduced-motion: no-preference`. Âncoras com deslocamento do cabeçalho.
- O cabeçalho troca de estado com `IntersectionObserver` (sem listener de scroll pesado).
- Botão principal: foco visível forte (anel azul de 2 px com afastamento), estados hover e ativo sutis.
- Botão `Copiar` do hash mostra "Copiado" por 2 s.
- Todos os links externos de download com `rel="noopener"` e `download` quando aplicável.

## 13. Textos — voz da marca
Português do Brasil, direto, caloroso sem exagero, como um colega que entende de culto e de computador. Frases curtas. Verbos concretos (baixe, importe, projete). Nada de jargão técnico sem necessidade. Evitar travessão longo repetido e listas de adjetivos.

## 14. Etapas de entrega
1. Estrutura de pastas, `config.json`, tokens CSS, fontes, cabeçalho e hero (com placeholders).
2. Seções da home (fatos, recursos, demo, como usar, download, perguntas, rodapé).
3. Página `/musicas/` com busca e dados do JSON.
4. SEO, ícones, `netlify.toml`, `404`, `robots`, `sitemap`.
5. Acessibilidade, desempenho e README.

## 15. Critérios de aceite (a IA deve conferir e relatar)
- [ ] Abre e funciona sem prints, sem links reais e sem versão preenchida (nada quebrado, nada de "undefined").
- [ ] Editar apenas `data/config.json` muda botões, versão, tamanho, hash, lista de artistas e contatos.
- [ ] Lighthouse (mobile): Performance ≥ 95, Acessibilidade ≥ 95, Boas práticas ≥ 95, SEO ≥ 95.
- [ ] Sem rolagem horizontal em 360 px; sem texto cortado; alvos de toque ≥ 44 px.
- [ ] Navegação completa só com teclado; foco sempre visível; contraste AA.
- [ ] Nenhum emoji, nenhum ícone decorativo, nenhuma foto de banco de imagem, nenhum gradiente roxo.
- [ ] Logos corretas por fundo (`logo_escuro.png` sobre escuro, `logo.png` sobre claro); favicons e og-image no lugar.
- [ ] README explica: trocar links do Drive, subir nova versão, adicionar artista, otimizar imagens, publicar na Netlify.
- [ ] Ao final, lista **"Decisões que tomei"** e **"O que falta o dono preencher"** (IDs do Drive, versão, tamanho, hash, contatos, domínio, prints, `exemplo-musica.txt`).
