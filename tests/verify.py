#!/usr/bin/env python3
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT.parent / "projects_manifest.json"

REQUIRED_FILES = [
    "index.html",
    "vercel.json",
    "css/portal.css",
    "js/catalog.js",
    "js/visuals.js",
    "js/app.js",
    "tests/verify.py",
    "README.md",
    "LICENSE",
    ".gitignore",
]

REQUIRED_HEADERS = {
    "Content-Security-Policy",
    "Strict-Transport-Security",
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Referrer-Policy",
    "Permissions-Policy",
    "Cross-Origin-Opener-Policy",
    "Cross-Origin-Resource-Policy",
}

FORBIDDEN_SINKS = [
    "eval(",
    "new Function(",
    "document.write(",
    "javascript:",
    ".innerHTML",
    ".outerHTML",
    ".insertAdjacentHTML",
]

EXTRA_SLUGS = {
    "algoritmo-viz",
    "tmdb-movie-search",
    "spring-boot-web-starter",
    "frontend-projetos-estudos",
    "Testee",
}


def read_text(rel_path: str) -> str:
    return (ROOT / rel_path).read_text(encoding="utf-8")


def check_required_files() -> None:
    missing = [p for p in REQUIRED_FILES if not (ROOT / p).is_file()]
    assert not missing, f"Arquivos ausentes: {missing}"
    empty = [p for p in REQUIRED_FILES if (ROOT / p).stat().st_size == 0]
    assert not empty, f"Arquivos vazios: {empty}"


def check_local_assets() -> None:
    html = read_text("index.html")
    refs = re.findall(r'(?:href|src)="([^"]+)"', html)
    for ref in refs:
        if ref.startswith("#") or ref.startswith("https://"):
            continue
        target = ROOT / ref
        assert target.is_file(), f"Asset local ausente: {ref}"


def check_no_http_or_cdn() -> None:
    for rel in ["index.html", "css/portal.css", "js/catalog.js", "js/visuals.js", "js/app.js"]:
        content = read_text(rel).replace("http://www.w3.org/2000/svg", "")
        assert "http://" not in content, f"URL http:// encontrada em {rel}"
        for cdn in ["cdnjs.cloudflare.com", "fonts.googleapis.com", "cdn.jsdelivr.net", "unpkg.com"]:
            assert cdn not in content, f"CDN externa ({cdn}) encontrada em {rel}"


def check_vercel_json() -> None:
    data = json.loads(read_text("vercel.json"))
    rules = data.get("headers", [])
    assert rules and rules[0].get("source") == "/(.*)", "Regra de headers ausente em vercel.json"
    header_map = {h["key"]: h["value"] for h in rules[0].get("headers", [])}
    missing = REQUIRED_HEADERS - set(header_map.keys())
    assert not missing, f"Headers ausentes em vercel.json: {sorted(missing)}"


def check_csp_strictness() -> None:
    data = json.loads(read_text("vercel.json"))
    header_map = {h["key"]: h["value"] for h in data["headers"][0]["headers"]}
    csp = header_map["Content-Security-Policy"]
    assert "default-src 'self'" in csp, "CSP sem default-src 'self'"
    assert "script-src 'self'" in csp, "CSP sem script-src 'self'"
    assert "unsafe-inline" not in csp, "CSP contém unsafe-inline"
    assert "unsafe-eval" not in csp, "CSP contém unsafe-eval"
    assert "frame-ancestors 'none'" in csp, "CSP sem frame-ancestors 'none'"


def check_no_inline_scripts() -> None:
    html = read_text("index.html")
    tags = re.findall(r"<script\b([^>]*)>(.*?)</script>", html, flags=re.IGNORECASE | re.DOTALL)
    assert len(tags) >= 2, "Tags <script> esperadas não encontradas"
    for attrs, body in tags:
        assert 'src="' in attrs, f"Script sem atributo src encontrado: {attrs!r}"
        assert body.strip() == "", f"Script inline encontrado: {body!r}"


def check_no_inline_handlers() -> None:
    html = read_text("index.html")
    matches = re.findall(r"\son[a-z]+\s*=", html, flags=re.IGNORECASE)
    assert not matches, f"Handlers inline encontrados no HTML: {matches}"


def check_no_dangerous_sinks() -> None:
    for rel in ["index.html", "js/catalog.js", "js/visuals.js", "js/app.js"]:
        content = read_text(rel)
        for sink in FORBIDDEN_SINKS:
            assert sink not in content, f"Sink proibido ({sink}) encontrado em {rel}"
        if rel.endswith(".js"):
            assert ".style." not in content, f"Atribuição .style. encontrada em {rel}"
        else:
            assert not re.search(r"\bstyle\s*=", content, flags=re.IGNORECASE), "Atributo style= encontrado em index.html"


def check_external_links_rel() -> None:
    html = read_text("index.html")
    anchors = re.findall(r"<a\b[^>]*href=\"https://[^\"]+\"[^>]*>", html)
    assert anchors, "Nenhum link externo https:// encontrado em index.html"
    for tag in anchors:
        assert 'target="_blank"' in tag, f"Link externo sem target=_blank: {tag}"
        assert 'rel="noopener noreferrer"' in tag, f"Link externo sem rel seguro: {tag}"


def check_catalog_completeness() -> None:
    catalog = read_text("js/catalog.js")
    slugs = re.findall(r'slug:\s*"([^"]+)"', catalog)
    assert len(slugs) >= 35, f"Esperados >= 35 projetos, encontrados {len(slugs)}"
    assert len(slugs) == len(set(slugs)), "Slugs duplicados encontrados em js/catalog.js"
    for extra in EXTRA_SLUGS:
        assert extra in slugs, f"Projeto extra ausente: {extra}"
    if MANIFEST_PATH.is_file():
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        manifest_slugs = {
            repo["slug"]
            for repo in manifest.get("repositories", [])
            if repo["slug"] != "C12V.github.io"
        }
        missing = manifest_slugs - set(slugs)
        assert not missing, f"Projetos do manifest ausentes no catálogo: {sorted(missing)}"


def check_featured_count() -> None:
    catalog = read_text("js/catalog.js")
    featured_count = len(re.findall(r"featured:\s*true", catalog))
    assert featured_count == 6, f"Esperados 6 destaques, encontrados {featured_count}"


def check_categories_valid() -> None:
    catalog = read_text("js/catalog.js")
    declared = set(re.findall(r'\{\s*id:\s*"([^"]+)",\s*label:', catalog))
    used = set(re.findall(r'category:\s*"([^"]+)"', catalog))
    invalid = used - declared
    assert not invalid, f"Categorias não declaradas: {sorted(invalid)}"
    assert "principais" in declared, "Categoria 'principais' ausente"
    assert "estudos" in declared, "Categoria 'estudos' ausente"
    assert "java-frontend" not in used, "Categoria legada 'java-frontend' ainda em uso"


def check_bilingual_and_study_isolation() -> None:
    catalog = read_text("js/catalog.js")
    slugs = re.findall(r'slug:\s*"([^"]+)"', catalog)
    desc_en = re.findall(r'descriptionEn:\s*"([^"]+)"', catalog)
    assert len(desc_en) == len(slugs), f"Esperados {len(slugs)} descriptionEn, encontrados {len(desc_en)}"
    assert all(d.strip() for d in desc_en), "descriptionEn vazio encontrado"
    study_flags = len(re.findall(r'study:\s*true', catalog))
    assert study_flags == 4, f"Esperados 4 projetos study: true, encontrados {study_flags}"
    app = read_text("js/app.js")
    assert '!normalizedQuery && !state.liveOnly && !state.apacheOnly && !state.stackFilter && project.study' in app, "Filtro de estudo ausente na aba principais"
    html = read_text("index.html")
    assert "Prontos p/ Vercel" not in html, "KPI interno 'Prontos p/ Vercel' ainda presente em index.html"


def check_distinct_stack_palette() -> None:
    catalog = read_text("js/catalog.js")
    visuals = read_text("js/visuals.js")
    langs = set(re.findall(r'language:\s*"([^"]+)"', catalog))
    entries = {
        m[0]: (m[1].lower(), m[2].lower())
        for m in re.findall(
            r'"([^"]+)":\s*\{\s*light:\s*"(#[0-9a-fA-F]{6})",\s*dark:\s*"(#[0-9a-fA-F]{6})"',
            visuals,
        )
    }
    missing = langs - set(entries.keys())
    assert not missing, f"Linguagens sem cor explícita em STACK_PALETTE: {sorted(missing)}"
    lights = [entries[k][0] for k in langs]
    darks = [entries[k][1] for k in langs]
    assert len(lights) == len(set(lights)), f"Cores duplicadas no tema claro: {lights}"
    assert len(darks) == len(set(darks)), f"Cores duplicadas no tema escuro: {darks}"


def check_dom_ids_match() -> None:
    html = read_text("index.html")
    app = read_text("js/app.js")
    html_ids = set(re.findall(r'\bid="([^"]+)"', html))
    js_ids = set(re.findall(r'getElementById\("([^"]+)"\)', app))
    missing = js_ids - html_ids
    assert not missing, f"IDs referenciados em app.js ausentes no HTML: {sorted(missing)}"


def check_syntax_balance() -> None:
    pairs = {"{": "}", "(": ")", "[": "]"}
    closing = {v: k for k, v in pairs.items()}
    for rel in ["css/portal.css", "js/catalog.js", "js/visuals.js", "js/app.js"]:
        text = read_text(rel)
        stack = []
        in_str = None
        escaped = False
        for ch in text:
            if escaped:
                escaped = False
                continue
            if in_str:
                if ch == "\\":
                    escaped = True
                elif ch == in_str:
                    in_str = None
                continue
            if ch in ('"', "'"):
                in_str = ch
            elif ch in pairs:
                stack.append(ch)
            elif ch in closing:
                assert stack and stack[-1] == closing[ch], f"Balanceamento inválido em {rel}: {ch}"
                stack.pop()
        assert not stack, f"Delimitadores abertos em {rel}: {stack}"
        assert in_str is None, f"String não fechada em {rel}"


def check_github_and_pages_bases() -> None:
    catalog = read_text("js/catalog.js")
    assert 'const OWNER = "C12V";' in catalog, "OWNER inválido em js/catalog.js"
    assert '"https://github.com/" + OWNER + "/"' in catalog, "GITHUB_BASE inválido"
    assert '"https://" + OWNER.toLowerCase() + ".github.io/"' in catalog, "PAGES_BASE inválido"
    html = read_text("index.html")
    ext_links = re.findall(r'href="(https://[^"]+)"', html)
    allowed_urls = {
        "https://www.linkedin.com/in/carlos-moura-75588b2b6/",
    }
    for url in ext_links:
        assert url.startswith("https://github.com/C12V") or url in allowed_urls, f"URL externa inesperada: {url}"


def check_hygiene() -> None:
    for rel in REQUIRED_FILES:
        if rel == "tests/verify.py":
            continue
        text = read_text(rel)
        for marker in ("TODO", "FIXME", "XXX"):
            assert marker not in text, f"Marcador {marker} encontrado em {rel}"
    readme = read_text("README.md")
    emoji_re = re.compile(
        "["
        "\U0001F300-\U0001F9FF"
        "\U0001FA00-\U0001FAFF"
        "\U00002600-\U000027BF"
        "]"
    )
    assert not emoji_re.search(readme), "Emoji encontrado no README.md"


CHECKS = [
    ("Arquivos obrigatórios existem e não estão vazios", check_required_files),
    ("Referências de assets locais em index.html", check_local_assets),
    ("Zero URLs http:// ou CDNs externas", check_no_http_or_cdn),
    ("vercel.json válido com todos os headers de segurança", check_vercel_json),
    ("CSP estrita sem unsafe-inline/unsafe-eval", check_csp_strictness),
    ("Zero scripts inline em index.html", check_no_inline_scripts),
    ("Zero handlers on*= inline em index.html", check_no_inline_handlers),
    ("Zero sinks XSS/eval perigosos", check_no_dangerous_sinks),
    ("Links externos com target=_blank e rel seguro", check_external_links_rel),
    ("Catálogo completo com >= 35 projetos únicos e manifest", check_catalog_completeness),
    ("Seção de destaques com exatamente 6 projetos", check_featured_count),
    ("Categorias usadas correspondem às declaradas", check_categories_valid),
    ("Tradução EN completa e isolamento de estudos", check_bilingual_and_study_isolation),
    ("Paleta de stack distinta para todas as linguagens", check_distinct_stack_palette),
    ("IDs de DOM em app.js existem em index.html", check_dom_ids_match),
    ("Balanceamento sintático em CSS e JS", check_syntax_balance),
    ("Bases de URL GitHub/Pages válidas para C12V", check_github_and_pages_bases),
    ("Higiene: sem TODO/FIXME/XXX e sem emojis no README", check_hygiene),
]


def main() -> int:
    passed = 0
    for name, fn in CHECKS:
        try:
            fn()
            print(f"[OK] {name}")
            passed += 1
        except AssertionError as exc:
            print(f"[FALHA] {name}: {exc}", file=sys.stderr)
            return 1
    print(f"\nResultado: {passed}/{len(CHECKS)} verificações aprovadas.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
