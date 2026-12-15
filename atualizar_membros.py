import json, os, re, sys, unicodedata, urllib.request, urllib.error

TOKEN = os.environ["DISCORD_BOT_TOKEN"]
GUILD = os.environ.get("DISCORD_GUILD_ID", "1505887484041625640")

def _legivel(s):
    return all(ord(c) < 0x250 for c in s if c.isalpha())

def _limpa_parte(p):
    # tira emojis e símbolos; deixa letras, números, espaço e . _ - [ ] /
    p = "".join(c for c in p if unicodedata.category(c) != "Nl")
    p = re.sub(r"[^\w\s.\-\[\]/]", " ", p)
    return re.sub(r"\s+", " ", p).strip(" .-")

def limpar(n):
    n = unicodedata.normalize("NFKC", n or "")
    n = "".join(c for c in n if unicodedata.category(c) != "Nl")
    # tira etiqueta de clã no começo: "NVD│Nome", "NEMS・Nome"
    n = re.sub(r"^[^\w]*[A-Z]{2,5}\s*[│・|•:]\s*(?=\S)", "", n)
    # corta cargo/rank depois da barra: "Nome | 💎 GV • RANK = ?"
    for parte in re.split(r"[|│]", n):
        p = _limpa_parte(parte)
        if len(p) >= 2:
            return p
    return ""

def escolher_nome(candidatos):
    for c in candidatos:
        n = limpar(c)
        if n and _legivel(n):
            return n
    return limpar(candidatos[-1]) if candidatos else ""


# ---- ajustes manuais (opcional): apelidos.json ----
# {"apelidos": {"ID_DO_DISCORD": "Nome certo"}, "ocultar": ["ID_DO_DISCORD"]}
try:
    with open("apelidos.json", encoding="utf8") as f:
        AJUSTES = json.load(f)
except (FileNotFoundError, ValueError):
    AJUSTES = {}
APELIDOS = AJUSTES.get("apelidos", {})
OCULTAR = set(str(x) for x in AJUSTES.get("ocultar", []))


def api(caminho):
    req = urllib.request.Request(
        "https://discord.com/api/v10" + caminho,
        headers={
            "Authorization": "Bot " + TOKEN,
            "User-Agent": "EGC-Site (https://github.com/UNawarx/EGC, 1.0)",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        print("Erro do Discord:", e.code, e.read().decode("utf8", "ignore"))
        sys.exit(1)


# cargos do servidor: o de maior posição (hierarquia) é o "cargo mais alto"
CARGOS = {}
for r in api(f"/guilds/{GUILD}/roles"):
    CARGOS[r["id"]] = (r.get("position", 0), r.get("name", ""))

def cargo_mais_alto(ids):
    melhor = None
    for rid in ids or []:
        if rid == GUILD:  # @everyone
            continue
        c = CARGOS.get(rid)
        if c and (melhor is None or c[0] > melhor[0]):
            melhor = c
    return melhor[1] if melhor else None

membros = []
depois = "0"
while True:
    lote = api(f"/guilds/{GUILD}/members?limit=1000&after={depois}")
    if not lote:
        break
    for m in lote:
        u = m["user"]
        if u.get("bot"):
            continue
        uid = u["id"]
        if uid in OCULTAR:
            continue
        if m.get("avatar"):
            foto = f"https://cdn.discordapp.com/guilds/{GUILD}/users/{uid}/avatars/{m['avatar']}.png?size=128"
        elif u.get("avatar"):
            foto = f"https://cdn.discordapp.com/avatars/{uid}/{u['avatar']}.png?size=128"
        else:
            foto = None
        nomes = []
        for n in (m.get("nick"), u.get("global_name"), u.get("username")):
            if n and n not in nomes:
                nomes.append(n)
        nome = APELIDOS.get(uid) or escolher_nome(nomes)
        membros.append({"id": uid, "nome": nome, "nomes": nomes, "foto": foto, "cargo": cargo_mais_alto(m.get("roles"))})
    depois = lote[-1]["user"]["id"]
    if len(lote) < 1000:
        break

with open("membros.json", "w", encoding="utf8") as f:
    json.dump({"membros": membros}, f, ensure_ascii=False, indent=1)
print(len(membros), "membros salvos")
