# Site do TeleLy

Site estático oficial do **TeleLy** (HTML + CSS + JavaScript puro, sem build e sem dependências externas).

Todos os links de download, números de versão, hash, contatos e lista de artistas ficam centralizados em `data/config.json`. Para atualizar o site, basta editar esse arquivo.

---

## 1. Como preparar os links do Google Drive

1. Suba o arquivo (`TeleLy.exe` ou `.zip`) no Google Drive.
2. Clique com o botão direito → **Compartilhar** → **Qualquer pessoa com o link** (permissão de Leitor).
3. Copie o link gerado. Ele terá este formato:
   `https://drive.google.com/file/d/ID_DO_ARQUIVO/view?usp=sharing`
4. Use esse `ID_DO_ARQUIVO` no `data/config.json`:
   - `downloadUrl`: `https://drive.google.com/uc?export=download&id=ID_DO_ARQUIVO`
   - `fallbackUrl`: `https://drive.google.com/file/d/ID_DO_ARQUIVO/view`

**Por que existem os dois links?** Em arquivos maiores que ~100 MB, o Google Drive exibe uma tela de confirmação de verificação de vírus. O `fallbackUrl` garante que a pessoa consiga abrir o arquivo direto no Drive se o download automático não iniciar.

**Sobre espelhos (`mirrors`):** o Google Drive pode limitar downloads muito frequentes do mesmo arquivo. Você pode colocar um segundo link (por exemplo, no GitHub Releases) em `app.mirrors`:
```json
"mirrors": [
  { "label": "Outro espelho (GitHub)", "url": "https://github.com/..." }
]
```

---

## 2. Como subir uma nova versão do TeleLy

Abra `data/config.json` e atualize o bloco `app`:

- `version`: número da versão (ex.: `"1.0.0"`).
- `releaseDate`: data de lançamento (ex.: `"15/12/2026"`).
- `size`: tamanho do arquivo (ex.: `"48 MB"`).
- `os`: sistemas compatíveis (ex.: `"Windows 10 ou 11 (64 bits)"`).
- `kind`: `"portable"` (basta abrir o `.exe`) ou `"installer"` (instalador). Isso ajusta automaticamente a resposta na seção de Perguntas.
- `sha256`: código SHA-256 do arquivo. Para gerar no Windows, abra o PowerShell na pasta do arquivo e rode:
  ```powershell
  Get-FileHash .\TeleLy.exe -Algorithm SHA256
  ```
- `downloadUrl` e `fallbackUrl`: novos links do Google Drive.
- `changelog`: adicione o novo item no topo da lista com `version`, `date` e `notes`.

Se quiser informar que o download é gratuito, preencha `"price": { "note": "Download gratuito" }`. Se deixar vazio, o texto não aparece.

> **Nota de reserva:** também vale atualizar o link de reserva `href` nos dois botões `data-download-btn` do `index.html`, caso o visitante esteja com JavaScript desativado.

---

## 3. Como adicionar artistas na biblioteca (`/musicas/`)

No `data/config.json`, edite `songs`:

- **Pacote completo (`songs.all`)**: preencha `url`, `type` (`"file"` para `.zip` ou `"folder"` para pasta do Drive), `count` (total de músicas) e `size`.
- **Artistas (`songs.artists`)**: adicione um objeto por artista. A ordem alfabética e o agrupamento por letra (A, B, C...) são feitos automaticamente pelo site.

```json
{
  "name": "Nome do Artista",
  "count": 24,
  "size": "120 KB",
  "url": "https://drive.google.com/uc?export=download&id=ID_DO_ZIP",
  "type": "file"
}
```

**Importante sobre pastas do Drive:** o Google Drive não permite baixar uma pasta inteira em um único clique por link direto.
- **Recomendado:** compacte a pasta de cada artista em `.zip`, suba o `.zip` e use `"type": "file"` (o botão exibirá `Baixar pasta (.zip)`).
- Se preferir apontar direto para a pasta do Drive, use `"type": "folder"` (o botão exibirá `Abrir pasta no Drive`).

**Exemplo do formato `.txt`:** salve um arquivo real de música em `data/exemplo-musica.txt`. A página `/musicas/` carrega e mostra esse arquivo automaticamente na seção "Como importar no TeleLy". Enquanto o arquivo não existir, o bloco fica oculto.

---

## 4. Como adicionar e otimizar os prints do app

1. Salve os prints em PNG (1920×1080 ou maior, sem dados pessoais) na pasta `assets/img/screens/` com os nomes:
   - `01-apresentacoes.png`
   - `02-biblia.png`
   - `03-musicas.png`
   - `04-projecao-biblia.png`
   - `05-projecao-musica.png`
   - `06-imagens-videos.png`
   - `07-configuracoes.png` (opcional)
2. Assim que os PNGs estiverem na pasta, o site já exibe todos automaticamente no lugar dos placeholders.
3. (Opcional, recomendado para desempenho) Gere versões WebP responsivas com o script incluído:
   ```powershell
   pip install pillow
   python tools/otimizar-imagens.py
   ```
   O script cria os arquivos `-800.webp`, `-1200.webp` e `-1920.webp` e imprime a tag `<source type="image/webp" ...>` pronta para colar dentro de cada `<picture>` no `index.html`.

---

## 5. Como publicar na Netlify

### Opção A — Netlify Drop (mais rápido)
1. Acesse [app.netlify.com/drop](https://app.netlify.com/drop).
2. Arraste a pasta inteira do projeto para a área indicada.
3. O arquivo `netlify.toml` já configura cabeçalhos de segurança, cache, redirecionamento `/baixar` e página `404.html`.

### Opção B — Conectado ao GitHub (atualização automática)
1. Envie esta pasta para um repositório no GitHub.
2. Na Netlify, clique em **Add new site** → **Import an existing project**.
3. Escolha o repositório e mantenha **Build command** vazio e **Publish directory** como `.` (já definido no `netlify.toml`).
4. A cada `git push`, o site é atualizado em segundos.

### Domínio próprio e HTTPS
1. No painel da Netlify, vá em **Domain management** → **Add a domain**.
2. Aponte o DNS do seu domínio conforme as instruções da Netlify.
3. O certificado HTTPS (Let's Encrypt) é ativado automaticamente.
4. Por fim, troque `https://SEU-DOMINIO.netlify.app` pelo seu domínio real em `data/config.json`, `index.html`, `musicas/index.html`, `robots.txt` e `sitemap.xml`.
