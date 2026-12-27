# C12V.github.io

Portal de portfólio estático de Carlos (`C12V`), reunindo 39 projetos reais entre sistemas e CLIs em C++20, utilitários e APIs em Python, projetos Java/Spring e aplicações web offline-first publicadas no GitHub Pages e prontas para Vercel.

## Recursos

- Catálogo completo com 39 projetos carregados de `js/catalog.js`.
- Estatísticas calculadas dinamicamente (total de projetos, apps ao vivo, linguagens e projetos prontos para Vercel).
- Seção de destaques com 6 projetos cobrindo todas as trilhas.
- Busca instantânea por nome, slug, descrição, stack ou tópicos.
- Filtros combináveis por categoria (`Todos`, `Uso Diário`, `C++20 / Sistemas`, `Python & Backend`, `Web DevTools`, `Java & Front-end`) e alternador `Apenas com Demo ao Vivo`.
- Tópicos clicáveis nos cartões que aplicam o filtro na barra de busca.
- Alternador de tema claro/escuro com persistência em `localStorage`.
- Zero dependências externas, zero CDNs e zero scripts inline.

## Estrutura

```text
C12V.github.io/
├── index.html
├── vercel.json
├── css/
│   └── portal.css
├── js/
│   ├── catalog.js
│   └── app.js
├── tests/
│   └── verify.py
├── LICENSE
└── .gitignore
```

## Segurança

O arquivo `vercel.json` define cabeçalhos HTTP de endurecimento (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` e `Cross-Origin-Resource-Policy`).

No cliente, o HTML não contém `<script>` inline nem atributos `on*=`. Todo o DOM e os ícones SVG são construídos exclusivamente via `document.createElement`, `document.createElementNS`, `textContent`, `replaceChildren` e `addEventListener`, sem uso de `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, `new Function` ou `document.write`.

## Execução local e verificação

Para servir localmente com Python:

```bash
python3 -m http.server 8000
```

Para executar a suíte de verificações:

```bash
python3 tests/verify.py
```

## Licença

MIT — Copyright (c) 2026 Carlos.
