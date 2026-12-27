#!/usr/bin/env python3
"""Builds the website's front-end.

  python3 client-src/gen/build_prod.py client-src .      (npm run rebuild)

1. gen/assemble4.py joins the base page with site/parts/*
2. prod.js (the real-server data layer), kids.js (the children's shop) and kids_admin.js (its admin pages) are added
3. two separate bundles are written, so a visitor never downloads the admin panel:
     public/assets/shop.js  + shop.css     every page a visitor opens
     public/assets/admin.js + admin.css    /admin only
   server/generated/shell.ts               page markup of both + cache-busting versions

Parts between  /*#admin*/  and  /*#end*/  exist only in the admin bundle.
"""
import hashlib, json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "client-src")
APP = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else ".")
PARTS = os.path.join(ROOT, "site", "parts")
part = lambda f: open(os.path.join(PARTS, f), encoding="utf-8").read()
with tempfile.TemporaryDirectory() as tmp:
    out = os.path.join(tmp, "page.html")
    subprocess.run([sys.executable, os.path.join(ROOT, "gen", "assemble4.py"), ROOT, out], check=True)
    src = open(out, encoding="utf-8").read()

css = src[src.index("<style>") + 7: src.index("</style>")]
markup = src[src.index("</style>") + 8: src.index("<script>")].strip()
js = src[src.index("<script>") + 8: src.rindex("</script>")]

def rep(s, a, b, count=1):
    n = s.count(a)
    assert n >= count, f"build_prod: expected to find {a[:70]!r} ({n} found)"
    return s.replace(a, b)

# ---- images: real files ----
CUT = os.path.join(ROOT, "cut")
BRAND = ["cover.jpg", "logo-dark.png", "logo-light.png", "logo-gold.png"]
img_map = {f[:-5]: "/assets/img/" + f for f in sorted(os.listdir(CUT)) if f.endswith(".webp")}
img_map.update({f.rsplit(".", 1)[0]: "/assets/brand/" + f for f in BRAND})
js = rep(js, "__IMG_MAP__", json.dumps(img_map))

# ---- production data layer, the children's shop, boot ----
js = js[: js.index("// ================= boot =================")] + part("prod.js") + "\n" + part("kids.js") + "\n"
js_admin = js + "/*#admin*/\n" + open(os.path.join(ROOT, "vendor", "qrcode.js"), encoding="utf-8").read() + "\n" + part("kids_admin.js") + "\n/*#end*/\nprodBoot();\n})();\n"

# ---- wording: this is the real shop now ----
for old, new in [
    ("Figures come from your own orders. Demo orders are included until you clear them.", "Figures come from your own orders."),
    ("Checked on the server in the real panel, not just hidden in the menu", "Checked on the server for every action, not just hidden in the menu"),
    ("In the real panel they get an email invite to set their own password. Two-step login can be required for admins.", "After you add them you get a one-time temporary password to give them privately. They choose their own password when they first sign in."),
]:
    js_admin = rep(js_admin, old, new)

# ---- the shop bundle: everything except the admin panel ----
js_shop = re.sub(r"/\*#admin\*/[\s\S]*?/\*#end\*/", "", js) + "prodBoot();\n})();\n"
assert "#admin*/" not in js_shop and "#end*/" not in js_shop
js_shop = rep(js_shop, '"use strict";', '"use strict";\nvar adminMode = false, A = {logged:false, page:""}, goAdmin = function(){ location.href = "/admin"; };')
m = re.search(r'<div[^>]* id="admin"[\s\S]*', markup)
assert m, "build_prod: admin markup not found"
markup_admin, markup_shop = markup, markup[: m.start()].strip()

# ---- styles ----
def warm(s):
    """The panel's dark greens become the shop's cocoa at the same depth (bright greens stay: they mean "on" and "good")."""
    import colorsys
    def one(m):
        r, g, b = (int(m[1][i:i + 2], 16) / 255 for i in (0, 2, 4)); h, l, sat = colorsys.rgb_to_hls(r, g, b)
        if m[1].upper() == "0F6B4E" or not (.36 < h < .54 and sat > .2 and l < .3): return m[0]
        return "#%02X%02X%02X" % tuple(round(x * 255) for x in colorsys.hls_to_rgb(.045, l * 1.05, min(sat, .28)))
    s = re.sub(r"#([0-9a-fA-F]{6})(?![0-9a-fA-F])", one, s)
    return re.sub(r"rgba\(\s*(?:15\s*,\s*59\s*,\s*51|31\s*,\s*107\s*,\s*90)\s*,", "rgba(110,74,65,", s)
css_admin = warm(css + part("prod.css")) + part("kids_admin.css")
# the shop's fixed colours become the colours chosen in the admin panel
COLOURS = {"F7931E": "var(--kacc)", "FFA640": "var(--kacc)", "E07B00": "var(--kaccd)", "C86A00": "var(--kaccd)", "B45F00": "var(--kaccd)",
           "0D2B26": "var(--kink)", "0F3B33": "var(--kink)", "0B302A": "var(--kink)", "1E2522": "var(--kink)", "082721": "var(--kink)",
           "145044": "var(--ksoft)", "1F6B5A": "var(--ksoft)", "FFB866": "#B77F75", "E9F2EE": "#FBEDE9", "F5F3EF": "#FFF"}
def recolour(s):
    keep = re.split(r"(url\([^)]*\))", s)
    for i in range(0, len(keep), 2):
        keep[i] = re.sub(r"#([0-9a-fA-F]{6})(?![0-9a-fA-F])", lambda m: COLOURS.get(m[1].upper(), m[0]), keep[i])
        keep[i] = re.sub(r"rgba\(\s*247\s*,\s*147\s*,\s*30\s*,", "rgba(150,87,77,", keep[i])
    return "".join(keep)

def blocks(s):
    """Splits a stylesheet into (header, body) pairs; body is None for statements like @import."""
    out, i, n = [], 0, len(s)
    while i < n:
        j = i
        while j < n and s[j] not in "{;":
            j = s.index(s[j], j + 1) + 1 if s[j] in "\"'" else j + 1
        if j >= n: break
        if s[j] == ";": out.append((s[i:j].strip(), None)); i = j + 1; continue
        d, k = 1, j + 1
        while d:
            c = s[k]
            if c in "\"'":
                k += 1
                while s[k] != c: k += 2 if s[k] == "\\" else 1
            d += (c == "{") - (c == "}"); k += 1
        out.append((s[i:j].strip(), s[j + 1: k - 1])); i = k
    return out

def split_top(s):
    out, d, cur = [], 0, ""
    for c in s:
        d += (c in "([") - (c in ")]")
        if c == "," and not d: out.append(cur); cur = ""
        else: cur += c
    return out + [cur]

def purge(s, words, prefixes):
    """Leaves out rules for classes and ids that never occur in the shop's script or markup."""
    def used(sel):
        if re.search(r"#admin\b|#cz\b|(?<!:not\()\.is-admin", sel): return False
        plain = re.sub(r"\[[^\]]*\]", "", re.sub(r":not\([^()]*(\([^()]*\))?[^()]*\)", "", sel))
        return all(w in words or w.startswith(prefixes) for w in re.findall(r"[.#]([A-Za-z_][\w-]*)", plain))
    out = []
    for head, body in blocks(s):
        if body is None: out.append(head + ";"); continue
        if head.startswith(("@media", "@supports", "@container", "@layer")):
            inner = purge(body, words, prefixes)
            if inner: out.append(head + "{" + inner + "}")
        elif head.startswith("@"): out.append(head + "{" + body + "}")
        else:
            sels = [x.strip() for x in split_top(head) if used(x)]
            if sels: out.append(",".join(sels) + "{" + body + "}")
    return "\n".join(out)

seen = js_shop + "\n" + markup_shop
words = set(re.findall(r"[A-Za-z_][\w-]*", seen))
prefixes = tuple(w for w in words if w.endswith("-") and len(w) > 2)
strip = lambda s: re.sub(r"/\*[\s\S]*?\*/", "", s)
css_shop = purge(recolour(strip(css + part("prod.css"))) + strip(part("kids.css")), words, prefixes)
used_anim = set(re.findall(r"[\w-]+", " ".join(re.findall(r"animation(?:-name)?\s*:\s*([^;}]+)", css_shop + js_shop + markup_shop))))
css_shop = re.sub(r"@keyframes ([\w-]+)\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}", lambda m: m[0] if m[1] in used_anim else "", css_shop)

# ---- write ----
assets = os.path.join(APP, "public", "assets")
for d in ["img", "brand"]: os.makedirs(os.path.join(assets, d), exist_ok=True)
def small(text, kind):
    r = subprocess.run(["node", os.path.join(APP, "scripts", "minify.mjs"), kind], input=text.encode(), stdout=subprocess.PIPE, check=True, cwd=APP)
    return r.stdout.decode()
files = {"shop.js": small(js_shop, "js"), "shop.css": small(css_shop, "css"), "admin.js": small(js_admin, "js"), "admin.css": small(css_admin, "css")}
for f, text in files.items(): open(os.path.join(assets, f), "w", encoding="utf-8").write(text)
if os.environ.get("KEEP_BUILD"):  # readable copies, for checking
    for f, text in {"shop.js": js_shop, "admin.js": js_admin, "shop.css": css_shop}.items(): open(os.path.join(os.environ["KEEP_BUILD"], f), "w", encoding="utf-8").write(text)
for f in sorted(os.listdir(CUT)):
    if f.endswith(".webp"): shutil.copy(os.path.join(CUT, f), os.path.join(assets, "img", f))
for f in BRAND: shutil.copy(os.path.join(ROOT, "brand", f), os.path.join(assets, "brand", f))

ver = lambda a, b: hashlib.sha256((files[a] + files[b]).encode()).hexdigest()[:10]
os.makedirs(os.path.join(APP, "server", "generated"), exist_ok=True)
open(os.path.join(APP, "server", "generated", "shell.ts"), "w", encoding="utf-8").write(
    "// Generated by client-src/gen/build_prod.py. Do not edit by hand.\n"
    f"export const SHOP_VER = {json.dumps(ver('shop.js', 'shop.css'))};\n"
    f"export const ADMIN_VER = {json.dumps(ver('admin.js', 'admin.css'))};\n"
    f"export const SHOP_BODY = {json.dumps(markup_shop, ensure_ascii=False)};\n"
    f"export const ADMIN_BODY = {json.dumps(markup_admin, ensure_ascii=False)};\n")
print("front-end built: " + ", ".join(f"{f} {len(t.encode()) // 1024} KB" for f, t in files.items()))
