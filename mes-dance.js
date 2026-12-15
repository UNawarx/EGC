/* EGC: skin do membro do mes dancando ao lado da foto.
   Independente do resto: observa #pub-mes e, quando o card do membro do mes aparece,
   abre ao lado da foto a skin 3D (a mesma funcao skin3d da aba Membros) com uma danca
   feita no codigo. O modelo do Roblox vem de uma peca so, entao a danca mexe o corpo todo
   (balanco, pulo, giro, inclinacao). Para trocar o jeito de dancar, mude so o objeto DANCA. */
(function () {
  "use strict";
  var API = "https://mjrwdpbsjyweroarnfuf.supabase.co/functions/v1/skin3d";
  var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
  var OBJ_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/OBJLoader.js";
  var MTL_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/MTLLoader.js";

  /* ---- A DANCA: tudo aqui pode ser ajustado ---- */
  var DANCA = {
    bpm: 128,          /* batidas por minuto (funk fica entre 120 e 135) */
    pulo: 0.055,       /* altura do pulo, em fracao da altura do boneco */
    balanco: 0.20,     /* quanto o corpo balanca de um lado pro outro (radianos) */
    inclina: 0.12,     /* inclinacao pra frente e pra tras */
    gira: 0.55,        /* quanto vira o corpo pros lados (radianos) */
    ombro: 0.05        /* deslocamento lateral, em fracao da largura */
  };

  var key = function (s) {
    return String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");
  };

  /* mapa de importacao do three.js (o skins3d.js cria o mesmo; aqui so se ainda nao existir) */
  (function () {
    if (document.querySelector('script[type="importmap"]')) return;
    var im = document.createElement("script");
    im.type = "importmap";
    im.setAttribute("data-egc-dance", "1");
    im.textContent = JSON.stringify({ imports: { "three": THREE_URL } });
    document.head.appendChild(im);
  })();

  var libs = null, cache = {}, atual = null, ultimaChave = null;

  function css() {
    var s = document.createElement("style");
    s.textContent =
      "#pub-mes .mm-row.mm-dance{align-items:center;gap:22px}" +
      ".mm-skin{position:relative;width:200px;height:300px;border-radius:22px;overflow:hidden;" +
        "border:1px solid var(--gold);background:linear-gradient(180deg,#1a0a0c,#0b1f16);" +
        "box-shadow:0 0 22px rgba(240,74,82,.2)}" +
      ".mm-skin canvas{width:100%;height:100%;display:block}" +
      ".mm-skin .sk-msg{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:12px;" +
        "font:600 13px Barlow,system-ui,sans-serif;color:#AEC4B8}" +
      ".mm-skin .sk-msg i{display:block;width:30px;height:30px;margin:0 auto 8px;border:3px solid rgba(240,74,82,.25);" +
        "border-top-color:#F04A52;border-radius:50%;animation:mmsk .8s linear infinite}" +
      "@keyframes mmsk{to{transform:rotate(360deg)}}" +
      "@media(max-width:560px){.mm-skin{width:170px;height:260px}}";
    document.head.appendChild(s);
  }

  function carregarLibs() {
    if (!libs) {
      libs = Promise.all([import(THREE_URL), import(OBJ_URL), import(MTL_URL)]).then(function (m) {
        return { THREE: m[0], OBJLoader: m[1].OBJLoader, MTLLoader: m[2].MTLLoader };
      });
    }
    return libs;
  }

  function buscarSkin(chave) {
    if (!cache[chave]) {
      cache[chave] = fetch(API + "?nome=" + encodeURIComponent(chave)).then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok || !j.obj) throw new Error(j.erro || "falha");
          return j;
        });
      });
      cache[chave].catch(function () { delete cache[chave]; });
    }
    return cache[chave];
  }

  function fechar() {
    if (!atual) return;
    var a = atual; atual = null;
    a.dispose();
    if (a.box.parentNode) a.box.parentNode.removeChild(a.box);
  }

  function montar(row, nome) {
    var chave = key(nome);
    var box = document.createElement("div");
    box.className = "mm-skin";
    var msg = document.createElement("div");
    msg.className = "sk-msg";
    msg.innerHTML = "<div><i></i>Carregando skin...</div>";
    box.appendChild(msg);
    row.classList.add("mm-dance");
    row.appendChild(box);

    var vivo = true, raf = 0, renderer = null, cena = null, ro = null;
    var inst = {
      box: box,
      dispose: function () {
        vivo = false;
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        if (cena) cena.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
        });
        if (renderer) { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); }
        row.classList.remove("mm-dance");
      }
    };
    atual = inst;

    /* tenta o nome como esta; se o banco so tiver a versao sem "staff", a funcao ja trata isso */
    Promise.all([carregarLibs(), buscarSkin(chave)]).then(function (r) {
      if (!vivo) return;
      var L = r[0], d = r[1], T = L.THREE;

      var mtl = new L.MTLLoader();
      mtl.manager.setURLModifier(function (u) {
        var h = u.split("/").pop().split("?")[0];
        for (var i = 0; i < d.textures.length; i++) if (d.textures[i].hash === h) return d.textures[i].url;
        return u;
      });
      var mats = mtl.parse(d.mtl, "");
      mats.preload();
      Object.keys(mats.materials).forEach(function (k) {
        var m = mats.materials[k];
        m.transparent = false; m.alphaMap = null; m.alphaTest = 0; m.side = T.DoubleSide;
      });
      var ol = new L.OBJLoader();
      ol.setMaterials(mats);
      var obj = ol.parse(d.obj);

      var w = box.clientWidth || 200, h = box.clientHeight || 300;
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      if (T.SRGBColorSpace) renderer.outputColorSpace = T.SRGBColorSpace;
      cena = new T.Scene();
      cena.add(new T.AmbientLight(0xffffff, 1.6));
      var luz = new T.DirectionalLight(0xffffff, 2.4); luz.position.set(40, 80, 60); cena.add(luz);
      var luz2 = new T.DirectionalLight(0xffffff, 1.2); luz2.position.set(-40, 30, -60); cena.add(luz2);

      /* hierarquia: base (pulo e deslocamento) > corpo (giro, balanco, inclinacao) > obj centralizado.
         o ponto de giro fica nos pes, entao o boneco inclina como quem danca de verdade */
      var caixa = new T.Box3().setFromObject(obj);
      var c = caixa.getCenter(new T.Vector3()), sz = caixa.getSize(new T.Vector3());
      obj.position.set(-c.x, -caixa.min.y, -c.z);
      var corpo = new T.Group(); corpo.add(obj);
      var base = new T.Group(); base.add(corpo);
      base.position.y = -sz.y / 2;
      cena.add(base);

      var cam = new T.PerspectiveCamera(28, w / h, 0.1, 1000);
      var dist = (Math.max(sz.y, sz.x * 1.6) / 2) / Math.tan((28 * Math.PI) / 360) * 1.25;
      cam.position.set(0, sz.y * 0.02, dist);
      cam.lookAt(0, 0, 0);

      box.removeChild(msg);
      box.appendChild(renderer.domElement);

      /* acompanha mudanca de tamanho (girar o celular, por exemplo) */
      if (window.ResizeObserver) {
        ro = new ResizeObserver(function () {
          var nw = box.clientWidth, nh = box.clientHeight;
          if (!nw || !nh || !renderer) return;
          renderer.setSize(nw, nh);
          cam.aspect = nw / nh; cam.updateProjectionMatrix();
        });
        ro.observe(box);
      }

      var reduz = matchMedia("(prefers-reduced-motion:reduce)").matches;
      var t0 = performance.now();
      var PI = Math.PI;
      (function loop() {
        if (!vivo) return;
        var t = (performance.now() - t0) / 1000;
        var batida = (DANCA.bpm / 60) * t;         /* batidas ja tocadas */
        var fase = batida * PI;                    /* meia batida por lado */
        if (reduz) {
          corpo.rotation.set(0, 0.35, 0); base.position.x = 0;
        } else {
          /* pulo: agacha e sobe a cada batida */
          var pulo = Math.abs(Math.sin(fase));
          base.position.y = -sz.y / 2 + pulo * sz.y * DANCA.pulo;
          /* balanco lateral: inclina o corpo pra um lado e pro outro, a cada duas batidas */
          corpo.rotation.z = Math.sin(fase * 0.5) * DANCA.balanco;
          /* inclina pra frente na descida do pulo */
          corpo.rotation.x = (1 - pulo) * DANCA.inclina - DANCA.inclina * 0.4;
          /* vira o corpo pros lados em contratempo, com uma volta completa a cada 16 batidas */
          var volta = (batida % 16) / 16;
          corpo.rotation.y = volta > 0.875 ? (volta - 0.875) / 0.125 * 2 * PI
                                           : Math.sin(fase * 0.5 + 1) * DANCA.gira;
          /* desliza de um lado pro outro acompanhando o balanco */
          base.position.x = Math.sin(fase * 0.5) * sz.x * DANCA.ombro;
        }
        renderer.render(cena, cam);
        raf = requestAnimationFrame(loop);
      })();
    }).catch(function (e) {
      if (!vivo) return;
      /* sem skin cadastrada ou erro de rede: some em silencio, a foto continua la */
      fechar();
    });
  }

  /* le o nome exibido no card do membro do mes */
  function nomeDoCard(card) {
    var b = card.querySelector("b");
    return b ? b.textContent.trim() : "";
  }

  function verificar() {
    var box = document.getElementById("pub-mes");
    if (!box) return;
    var row = box.querySelector(".mm-row");
    if (!row) { fechar(); ultimaChave = null; return; }
    var card = row.querySelector(".mm-c");
    if (!card) return;
    var nome = nomeDoCard(card);
    if (!nome) return;
    /* ja esta mostrando essa skin neste card: nao refaz */
    if (atual && atual.box.parentNode === row && ultimaChave === key(nome)) return;
    fechar();
    ultimaChave = key(nome);
    montar(row, nome);
  }

  function iniciar() {
    css();
    var box = document.getElementById("pub-mes");
    if (!box) return;
    verificar();
    /* o site refaz o card quando troca de idioma ou chega o dado do banco: observa e reaplica */
    var pend = 0;
    new MutationObserver(function () {
      clearTimeout(pend);
      pend = setTimeout(verificar, 60);
    }).observe(box, { childList: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
