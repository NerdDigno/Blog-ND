#!/usr/bin/env python3
"""
gerar-indice.py — monta o posts.json que alimenta a busca do site.

Como usar:
    python3 gerar-indice.py

O script varre as pastas de posts (posts_animes, posts_games, posts_filmes,
posts_series, posts_mangas) e escreve 'posts.json' na raiz do site.

Rode isto ANTES de subir o site. Se você usa o Netlify com build automático,
basta colocar 'python3 gerar-indice.py' como comando de build no netlify.toml
e ele roda sozinho a cada push.

O que ele lê de cada post:
    - <title>                        → título
    - <meta name="description">      → resumo
    - <meta property="og:image">     → capa
    - <span class="article-category">→ categoria
    - <time datetime="...">          → data
    - as <a class="tag">             → tags

Não precisa de banco de dados: o resultado é um arquivo .json estático.
"""

import json
import os
import re
import sys
from datetime import datetime

# ---------------------------------------------------------------------------
# CONFIGURAÇÃO — ajuste aqui se mudar os nomes das pastas ou o domínio
# ---------------------------------------------------------------------------

PASTAS_DE_POSTS = [
    "posts_animes",
    "posts_games",
    "posts_filmes",
    "posts_series",
    "posts_mangas",
]

ARQUIVO_SAIDA = "posts.json"

# Nome da categoria quando o post não declara uma
CATEGORIA_PADRAO = "Geral"

# Pastas que nunca devem entrar no índice
IGNORAR = {"css", "js", "imagens", "uploads", "node_modules", ".git", "scratch", "outputs"}


# ---------------------------------------------------------------------------
# LEITURA DOS DADOS
# ---------------------------------------------------------------------------

def limpar_texto(texto):
    """Remove espaços repetidos, quebras de linha e entidades HTML comuns."""
    if not texto:
        return ""
    texto = re.sub(r"<[^>]+>", "", texto)
    substituicoes = {
        "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"',
        "&#39;": "'", "&apos;": "'", "&nbsp;": " ",
    }
    for de, para in substituicoes.items():
        texto = texto.replace(de, para)
    return re.sub(r"\s+", " ", texto).strip()


def buscar_padrao(padrao, html, grupo=1, flags=re.IGNORECASE | re.DOTALL):
    """Devolve o primeiro grupo capturado pelo padrão, ou string vazia."""
    encontrado = re.search(padrao, html, flags)
    return encontrado.group(grupo).strip() if encontrado else ""


def ler_post(caminho_arquivo, caminho_relativo):
    """Extrai os dados de um arquivo HTML de post."""
    try:
        with open(caminho_arquivo, encoding="utf-8") as arquivo:
            html = arquivo.read()
    except (OSError, UnicodeDecodeError) as erro:
        print(f"  ! não consegui ler {caminho_relativo}: {erro}")
        return None

    # --- Título ---
    titulo = buscar_padrao(r"<title>(.*?)</title>", html)
    # Tira o sufixo do site: "Título do post - Nerd Digno"
    titulo = re.sub(r"\s*[-–|]\s*Nerd\s*Digno\s*$", "", titulo, flags=re.IGNORECASE)

    # Se o <title> estiver vazio, tenta o h1 do artigo
    if not titulo:
        titulo = buscar_padrao(r'<h1[^>]*class="[^"]*article-title[^"]*"[^>]*>(.*?)</h1>', html)

    titulo = limpar_texto(titulo)

    if not titulo:
        print(f"  ! {caminho_relativo} não tem título — pulando")
        return None

    # --- Resumo ---
    resumo = buscar_padrao(r'<meta\s+name="description"\s+content="([^"]*)"', html)
    if not resumo:
        resumo = buscar_padrao(r'<meta\s+property="og:description"\s+content="([^"]*)"', html)
    if not resumo:
        resumo = buscar_padrao(r'<p[^>]*class="[^"]*article-subtitle[^"]*"[^>]*>(.*?)</p>', html)
    resumo = limpar_texto(resumo)

    # --- Capa ---
    capa = buscar_padrao(r'<meta\s+property="og:image"\s+content="([^"]*)"', html)
    if not capa:
        # Primeira imagem do artigo, se houver
        capa = buscar_padrao(r'<img[^>]+src="([^"]+)"', html)
    capa = capa.strip()

    # --- Categoria ---
    categoria = buscar_padrao(
        r'<span[^>]*class="[^"]*article-category[^"]*"[^>]*>(.*?)</span>', html
    )
    categoria = limpar_texto(categoria) or CATEGORIA_PADRAO

    # --- Data ---
    data = buscar_padrao(r'<time[^>]*datetime="([^"]*)"', html)
    if not data:
        data = buscar_padrao(r'<meta\s+property="article:published_time"\s+content="([^"]*)"', html)

    # --- Tags ---
    tags = [
        limpar_texto(t)
        for t in re.findall(r'<a[^>]*class="[^"]*tag[^"]*"[^>]*>(.*?)</a>', html, re.DOTALL)
    ]
    tags = [t for t in tags if t and len(t) < 40]

    return {
        "titulo": titulo,
        "resumo": resumo,
        "url": caminho_relativo.replace(os.sep, "/"),
        "categoria": categoria,
        "capa": capa,
        "data": data,
        "tags": tags,
    }


def encontrar_posts(raiz):
    """Varre a raiz do site e devolve a lista de posts encontrados."""
    posts = []

    for pasta in PASTAS_DE_POSTS:
        caminho_pasta = os.path.join(raiz, pasta)

        if not os.path.isdir(caminho_pasta):
            print(f"  - pasta '{pasta}' não existe, pulando")
            continue

        arquivos = sorted(
            nome for nome in os.listdir(caminho_pasta)
            if nome.endswith(".html") and not nome.startswith("_")
        )

        if not arquivos:
            print(f"  - '{pasta}' está vazia")
            continue

        print(f"  + {pasta}: {len(arquivos)} arquivo(s)")

        for nome in arquivos:
            caminho_completo = os.path.join(caminho_pasta, nome)
            caminho_relativo = os.path.join(pasta, nome)
            dados = ler_post(caminho_completo, caminho_relativo)

            if dados:
                posts.append(dados)

    return posts


# ---------------------------------------------------------------------------
# EXECUÇÃO
# ---------------------------------------------------------------------------

def main():
    # A raiz é a pasta onde este script está
    raiz = os.path.dirname(os.path.abspath(__file__))

    print("Gerando o índice de busca do site...")
    print(f"Raiz: {raiz}")

    posts = encontrar_posts(raiz)

    if not posts:
        print("\nNenhum post encontrado.")
        print("Confira se as pastas de posts existem e têm arquivos .html dentro.")
        # Mesmo vazio, escreve o arquivo para a busca não quebrar
        posts = []

    # Ordena: mais recentes primeiro; sem data vai para o fim
    def chave_ordenacao(post):
        data = post.get("data", "")
        try:
            return datetime.fromisoformat(data.replace("Z", "+00:00"))
        except (ValueError, AttributeError):
            return datetime.min

    posts.sort(key=chave_ordenacao, reverse=True)

    saida = os.path.join(raiz, ARQUIVO_SAIDA)

    with open(saida, "w", encoding="utf-8") as arquivo:
        json.dump(posts, arquivo, ensure_ascii=False, indent=2)

    tamanho = os.path.getsize(saida)
    print(f"\nOK: {len(posts)} post(s) indexado(s)")
    print(f"Arquivo: {saida} ({tamanho} bytes)")

    return 0


if __name__ == "__main__":
    sys.exit(main())
