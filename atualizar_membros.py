import json, os, sys, urllib.request, urllib.error

TOKEN = os.environ["DISCORD_BOT_TOKEN"]
GUILD = os.environ.get("DISCORD_GUILD_ID", "1505887484041625640")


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
        membros.append({"nomes": nomes, "foto": foto})
    depois = lote[-1]["user"]["id"]
    if len(lote) < 1000:
        break

with open("membros.json", "w", encoding="utf8") as f:
    json.dump({"membros": membros}, f, ensure_ascii=False, indent=1)
print(len(membros), "membros salvos")
