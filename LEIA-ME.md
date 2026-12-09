# Nerd Digno — guia de edição

Este pacote corrige os bugs do site atual, resolve os problemas com o AdSense e
deixa o site fácil de editar.

---

## 1. O que veio no pacote

```
index.html              → página inicial corrigida
css/style.css           → folha principal (cores, header, cards, footer, temas)
css/article.css         → só o artigo (texto, galeria, comentários)
js/main.js              → menu, busca, tema claro/escuro, voltar ao topo, shares
post-modelo.html        → modelo pronto para copiar e criar um post novo
```

---

## 2. Como instalar

1. **Salve uma cópia de segurança** do site atual antes de tudo (baixe a pasta
   inteira do servidor).
2. Envie a pasta `css/`, a pasta `js/` e o `index.html` para a raiz do site,
   substituindo os antigos.
3. **Se você já cria as páginas de post assim:** troque a tag

   ```html
   <link rel="stylesheet" href="css/article.css">
   ```

   por

   ```html
   <link rel="stylesheet" href="../css/style.css">
   <link rel="stylesheet" href="../css/article.css">
   ```

   A ordem importa: `style.css` primeiro.

4. Para um post novo, copie o `post-modelo.html` para a pasta (`posts_animes/`,
   `posts_games/` etc.) e troque os textos marcados em MAIÚSCULAS.

O site continua sendo HTML puro: não precisa de instalação, servidor especial
nem programa novo.

---

## 3. Bugs corrigidos

| Onde | Problema | Correção |
|---|---|---|
| `index.html` | Duas seções com `id="animes"` (Animes e Mangás) | Mangás agora é `id="mangas"` |
| `index.html` | Card do Michael Jackson com `<h3>` fechando depois do `<p>` e do `<a>` | Hierarquia correta: título > parágrafo > link |
| `index.html` | Card do *From* apontando para `posts_series/from.html` | Correto: `serie-origem-from-teorias.html` |
| `index.html` | `<a>` envolvendo o cabeçalho inteiro da seção Mangás | Cabeçalho fora do link |
| Ambos os CSS | Anúncio do topo sem `(adsbygoogle = ...).push({})` | Chamada presente nas três faixas |
| CSS | `@media (max-width: 768px)` repetido 6 vezes | 4 pontos de quebra organizados: 1080 / 860 / 560 |
| CSS | Mesmo `data-ad-slot` em duas posições da página | Cada posição tem slot próprio (veja a seção 5) |

---

## 4. O que ficou mais fácil de editar

**Cores em um só lugar.** No topo do `css/style.css` existe o bloco `:root`. Para
mudar a cor dos Animes no site inteiro, você mexe numa linha:

```css
--c-anime: #ff6b6b;
```

**Categoria pelo nome da classe.** Um card de série é:

```html
<article class="content-card series-card">
```

Trocar `series-card` por `movies-card` muda a cor e o brilho do card
automaticamente. Já existe um card pronto para cada categoria: `anime-card`,
`games-card`, `movies-card`, `series-card`, `mangas-card`.

**Copyright automático.** O JS escreve o ano atual sozinho, não precisa mais
editar o rodapé em janeiro.

**Novidades que vieram junto:**

- Tema claro/escuro com botão no header (a escolha fica salva no navegador);
- Botão "voltar ao topo";
- Galeria de imagens com ampliação em tela cheia (lightbox);
- Barra de progresso de leitura nos artigos;
- Botões de compartilhamento funcionando (WhatsApp, X, Facebook, Telegram e
  copiar link);
- Sumário com links internos no artigo;
- Campo de busca no header (antes estava comentado no código) — veja a seção 6.

---

## 5. AdSense — o passo que rende dinheiro

### 5.1 Crie blocos novos no painel

Hoje o `data-ad-slot="6317925864"` aparece **duas vezes na mesma página**. Isso é
contra a política do AdSense. Faça isto no painel:

1. Vá em **Anúncios → Por unidade de anúncio → Criar nova unidade**.
2. Crie quatro blocos e copie o ID de cada um:

| Posição | Formato sugerido | Onde entra no código |
|---|---|---|
| Topo da home | Horizontal / responsivo | `index.html`, primeiro bloco |
| Depois de "Produtos" | Horizontal / responsivo | `index.html`, `SEU_SLOT_AQUI_2` |
| Topo do artigo | Horizontal / responsivo | `post-modelo.html`, `SLOT_ARTIGO_TOPO` |
| Meio do artigo | **In-article (fluido)** | `post-modelo.html`, `SLOT_ARTIGO_MEIO` |

3. Troque os nomes `SEU_SLOT_AQUI_2`, `SLOT_ARTIGO_TOPO` e `SLOT_ARTIGO_MEIO`
   pelo número de cada bloco.

O bloco do sidebar (`1695916895`) já estava sozinho na sua posição e pode ficar.

### 5.2 O script que faltava

Toda página precisa deste script **uma única vez**, dentro do `<head>`:

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7712491125096856"
    crossorigin="anonymous"></script>
```

No `index.html` antigo ele estava lá, mas nas páginas de artigo faltava — sem
ele, **nenhum** anúncio da página carrega. Já incluí nas duas páginas do pacote.

### 5.3 O que muda no visual

- Cada anúncio tem o rótulo **"Publicidade"**, exigido pela política;
- As faixas têm altura reservada (`min-height`), então a página não "pula"
  enquanto o anúncio carrega — isso melhora o CLS, uma das métricas que o Google
  usa para ranquear;
- O fundo saiu do quase-preto para `#0d0d14` com gradiente sutil: os anúncios do
  AdSense são claros e num fundo preto puro parecem manchas. Com este fundo a
  página fica mais confortável de ler e o anúncio se integra melhor.

### 5.4 Regras que valem lembrar

- Nunca clique nos próprios anúncios, nem peça clique a leitores;
- Não coloque anúncio colado num botão (o "Eu quero!" dos produtos) — mantenha
  distância;
- No artigo, in-article depois do 2º ou 3º parágrafo rende mais que banner no
  topo;
- Confira em **Sites** se não há alerta de política pendente.

---

## 6. Duas coisas que dependem de você

**A busca** (`busca.html`): o formulário do header já funciona e envia
`?q=termo` para essa página. Você precisa criar o `busca.html` com o campo que lê
o termo — ou apontar o `action` para a busca do Google do seu site:

```html
<form action="https://www.google.com/search" method="get">
    <input type="hidden" name="sitesearch" value="SEUDOMINIO.com.br">
    <input type="search" name="q" ...>
```

**O domínio:** troque todas as ocorrências de `SEUDOMINIO.com.br` pelo seu
domínio real (aparecem no `canonical` e nas tags Open Graph do `index.html` e do
modelo de post). Sem isso, o link compartilhado no WhatsApp não mostra imagem.

---

## 7. Próximo passo, se quiser ir além

O site hoje tem o menu copiado em cada arquivo: para adicionar uma categoria,
você edita 8 páginas. Um gerador de site estático (Eleventy ou Jekyll) resolve
isso — menu, cards e rodapé passariam a existir em um arquivo só, e publicar um
post viraria escrever um arquivo de texto. Não é obrigatório agora; o pacote
funciona bem sem isso.
