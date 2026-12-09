/* ==========================================================================
   NERD DIGNO — main.js
   --------------------------------------------------------------------------
   Responsabilidades, em ordem:
     1. Menu mobile (abre/fecha, submenu sanfone)
     2. Header com sombra ao rolar
     3. Botão "voltar ao topo"
     4. Animação de entrada dos cards (reveal)
     5. Tema claro/escuro com persistência
     6. Ano do rodapé automático
     7. Botões de compartilhamento nos artigos
   Nada aqui é obrigatório para a página funcionar: se o JS falhar, o site
   continua legível.
   ========================================================================== */

(function () {
    'use strict';

    /* ----------------------------------------------------------------------
       1. MENU MOBILE
       ---------------------------------------------------------------------- */
    var menuBtn = document.querySelector('.mobile-menu-btn');
    var nav = document.querySelector('.nav');

    if (menuBtn && nav) {
        menuBtn.addEventListener('click', function () {
            var aberto = nav.classList.toggle('active');
            menuBtn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
            menuBtn.textContent = aberto ? '✕' : '☰';
        });

        // Fecha o menu ao clicar fora dele
        document.addEventListener('click', function (e) {
            if (!nav.classList.contains('active')) return;
            if (nav.contains(e.target) || menuBtn.contains(e.target)) return;
            nav.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.textContent = '☰';
        });

        // Fecha com a tecla Esc
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && nav.classList.contains('active')) {
                nav.classList.remove('active');
                menuBtn.setAttribute('aria-expanded', 'false');
                menuBtn.textContent = '☰';
                menuBtn.focus();
            }
        });
    }

    // Submenu em sanfone no mobile
    document.querySelectorAll('.has-submenu > .nav-link').forEach(function (link) {
        link.addEventListener('click', function (e) {
            if (window.innerWidth > 860) return;
            e.preventDefault();
            var pai = link.closest('.has-submenu');
            if (pai) pai.classList.toggle('open');
        });
    });

    /* ----------------------------------------------------------------------
       2. HEADER COM SOMBRA AO ROLAR
       ---------------------------------------------------------------------- */
    var header = document.querySelector('.header');

    if (header) {
        var aplicarHeader = function () {
            header.classList.toggle('scrolled', window.scrollY > 20);
        };
        aplicarHeader();
        window.addEventListener('scroll', aplicarHeader, { passive: true });
    }

    /* ----------------------------------------------------------------------
       3. BOTÃO VOLTAR AO TOPO
       ---------------------------------------------------------------------- */
    var topo = document.querySelector('.back-to-top');

    if (topo) {
        var aplicarTopo = function () {
            topo.classList.toggle('visible', window.scrollY > 500);
        };
        aplicarTopo();
        window.addEventListener('scroll', aplicarTopo, { passive: true });

        topo.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ----------------------------------------------------------------------
       4. REVEAL DOS CARDS
       Usa IntersectionObserver: se o navegador não tiver, tudo aparece direto.
       ---------------------------------------------------------------------- */
    var paraRevelar = document.querySelectorAll('.reveal');

    if (paraRevelar.length) {
        if ('IntersectionObserver' in window) {
            var obs = new IntersectionObserver(function (entradas) {
                entradas.forEach(function (entrada) {
                    if (entrada.isIntersecting) {
                        entrada.target.classList.add('is-visible');
                        obs.unobserve(entrada.target);
                    }
                });
            }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

            paraRevelar.forEach(function (el) { obs.observe(el); });
        } else {
            paraRevelar.forEach(function (el) { el.classList.add('is-visible'); });
        }
    }

    /* ----------------------------------------------------------------------
       5. TEMA CLARO / ESCURO
       ---------------------------------------------------------------------- */
    var raiz = document.documentElement;
    var botaoTema = document.querySelector('.theme-toggle');
    var CHAVE = 'nerddigno-tema';

    // Lê a preferência salva; se não houver, usa a do sistema
    var temaSalvo = null;
    try { temaSalvo = localStorage.getItem(CHAVE); } catch (err) { /* modo privado */ }

    if (!temaSalvo && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        temaSalvo = 'light';
    }
    if (temaSalvo === 'light') raiz.setAttribute('data-theme', 'light');

    var atualizarIconeTema = function () {
        if (!botaoTema) return;
        var claro = raiz.getAttribute('data-theme') === 'light';
        botaoTema.textContent = claro ? '🌙' : '☀️';
        botaoTema.setAttribute('aria-label', claro ? 'Ativar tema escuro' : 'Ativar tema claro');
    };
    atualizarIconeTema();

    if (botaoTema) {
        botaoTema.addEventListener('click', function () {
            var claro = raiz.getAttribute('data-theme') === 'light';
            if (claro) {
                raiz.removeAttribute('data-theme');
            } else {
                raiz.setAttribute('data-theme', 'light');
            }
            try { localStorage.setItem(CHAVE, claro ? 'dark' : 'light'); } catch (err) { /* ignora */ }
            atualizarIconeTema();
        });
    }

    /* ----------------------------------------------------------------------
       6. ANO DO RODAPÉ
       Assim você nunca mais precisa atualizar o copyright à mão.
       ---------------------------------------------------------------------- */
    document.querySelectorAll('[data-ano-atual]').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });

    /* ----------------------------------------------------------------------
       7. COMPARTILHAMENTO EM ARTIGOS
       Botões com data-share="whatsapp|twitter|facebook|telegram|copiar".
       ---------------------------------------------------------------------- */
    document.querySelectorAll('[data-share]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            var tipo = btn.getAttribute('data-share');
            var url = encodeURIComponent(window.location.href);
            var titulo = encodeURIComponent(document.title);
            var destino = '';

            switch (tipo) {
                case 'whatsapp':
                    destino = 'https://wa.me/?text=' + titulo + '%20' + url;
                    break;
                case 'twitter':
                    destino = 'https://twitter.com/intent/tweet?text=' + titulo + '&url=' + url;
                    break;
                case 'facebook':
                    destino = 'https://www.facebook.com/sharer/sharer.php?u=' + url;
                    break;
                case 'telegram':
                    destino = 'https://t.me/share/url?url=' + url + '&text=' + titulo;
                    break;
                case 'copiar':
                    if (navigator.clipboard) {
                        navigator.clipboard.writeText(window.location.href).then(function () {
                            var original = btn.textContent;
                            btn.textContent = 'Link copiado!';
                            setTimeout(function () { btn.textContent = original; }, 2000);
                        });
                    }
                    return;
                default:
                    return;
            }

            window.open(destino, '_blank', 'noopener,noreferrer,width=640,height=560');
        });
    });

    /* ----------------------------------------------------------------------
       8. BARRA DE PROGRESSO DE LEITURA (só em páginas de artigo)
       ---------------------------------------------------------------------- */
    var progresso = document.querySelector('.reading-progress');

    if (progresso) {
        var aplicarProgresso = function () {
            var altura = document.documentElement.scrollHeight - window.innerHeight;
            var pct = altura > 0 ? (window.scrollY / altura) * 100 : 0;
            progresso.style.width = Math.min(pct, 100) + '%';
        };
        aplicarProgresso();
        window.addEventListener('scroll', aplicarProgresso, { passive: true });
    }

})();
