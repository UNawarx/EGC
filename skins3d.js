/* EGC: skins 3D do Roblox na aba Membros.
   Passa o mouse (ou toca) num membro: o card sobe e abre embaixo a skin girando em 3D.
   Independente do resto do site: carrega o three.js so na primeira vez. */
(function () {
  "use strict";
  var API = "https://mjrwdpbsjyweroarnfuf.supabase.co/functions/v1/skin3d";
  var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
  var OBJ_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/OBJLoader.js";
  var MTL_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/MTLLoader.js";

  /* chaves (nome so com letras/numeros, minusculo) dos membros com skin cadastrada no Supabase.
     Os IDs do Roblox ficam so no banco; o site pede a skin pelo nome. */
  var CHAVES = null;
  var key = function (s) {
    return String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");
  };
  var chaveDe = function (nome) {
    if (!CHAVES) return null;
    var k = key(nome);
    if (CHAVES[k]) return k;
    var s = k.replace(/^staff/, "");
    return CHAVES[s] ? s : null;
  };

  /* nome do membro SEM o titulo do card (ex.: <small>Imperador</small>WOLFZZ -> "WOLFZZ").
     Antes o titulo entrava junto e a chave virava "imperadorwolfzz", que nao existe no banco. */
  var nomeDe = function (el) {
    var s = el.querySelector("span:last-child") || el;
    var c = s.cloneNode(true);
    var sm = c.querySelectorAll("small");
    for (var i = 0; i < sm.length; i++) sm[i].parentNode.removeChild(sm[i]);
    return c.textContent.trim();
  };

  /* mapa de importacao: os loaders do three.js importam "three" pelo nome */
  (function () {
    if (document.querySelector('script[type="importmap"][data-egc-skin]')) return;
    var im = document.createElement("script");
    im.type = "importmap";
    im.setAttribute("data-egc-skin", "1");
    im.textContent = JSON.stringify({ imports: { "three": THREE_URL } });
    document.head.appendChild(im);
  })();

  var libs = null, cache = {}, atual = null, closeT = null, openT = null;

  function css() {
    var s = document.createElement("style");
    s.textContent =
      "#membros .m.sk{cursor:pointer}" +
      "#membros .m.sk-open{z-index:60;overflow:visible!important;border-radius:22px 22px 0 0!important;border-color:#F04A52!important;transform:translateY(-4px) scale(1.04);box-shadow:0 8px 30px rgba(240,74,82,.35)}" +
      ".sk-box{position:absolute;left:-1px;right:-1px;top:100%;height:290px;z-index:61;background:linear-gradient(180deg,#1a0a0c,#0b1f16);border:1px solid #F04A52;border-top:0;border-radius:0 0 22px 22px;box-shadow:0 18px 40px rgba(0,0,0,.55);overflow:hidden;animation:skin .28s ease-out}" +
      "@keyframes skin{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}" +
      ".sk-box canvas{width:100%;height:100%;display:block;touch-action:pan-y}" +
      ".sk-msg{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:16px;font:600 14px Barlow,system-ui,sans-serif;color:#AEC4B8}" +
      ".sk-msg i{display:block;width:34px;height:34px;margin:0 auto 10px;border:3px solid rgba(240,74,82,.25);border-top-color:#F04A52;border-radius:50%;animation:skr .8s linear infinite}" +
      "@keyframes skr{to{transform:rotate(360deg)}}" +
      "@media(prefers-reduced-motion:reduce){.sk-box,.sk-msg i{animation:none}}";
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

  function buscarSkin(id) {
    if (!cache[id]) {
      cache[id] = fetch(API + "?nome=" + encodeURIComponent(id)).then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok || !j.obj) throw new Error(j.erro || "falha");
          return j;
        });
      });
      cache[id].catch(function () { delete cache[id]; });
    }
    return cache[id];
  }

  function fechar(rapido) {
    clearTimeout(openT);
    if (!atual) return;
    var a = atual; atual = null;
    a.dispose();
    a.el.classList.remove("sk-open");
    if (a.box.parentNode) a.box.parentNode.removeChild(a.box);
  }

  function montar(el, nome, id) {
    var box = document.createElement("div");
    box.className = "sk-box";
    var msg = document.createElement("div");
    msg.className = "sk-msg";
    msg.innerHTML = "<div><i></i>Carregando skin 3D...</div>";
    box.appendChild(msg);
    el.appendChild(box);
    el.classList.add("sk-open");

    var vivo = true, raf = 0, renderer = null, cena = null;
    var inst = {
      el: el, box: box,
      dispose: function () {
        vivo = false;
        cancelAnimationFrame(raf);
        if (cena) cena.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
        });
        if (renderer) { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); }
      }
    };
    atual = inst;

    Promise.all([carregarLibs(), buscarSkin(id)]).then(function (r) {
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

      var w = box.clientWidth || 240, h = box.clientHeight || 290;
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      if (T.SRGBColorSpace) renderer.outputColorSpace = T.SRGBColorSpace;
      cena = new T.Scene();
      cena.add(new T.AmbientLight(0xffffff, 1.6));
      var luz = new T.DirectionalLight(0xffffff, 2.4); luz.position.set(40, 80, 60); cena.add(luz);
      var luz2 = new T.DirectionalLight(0xffffff, 1.2); luz2.position.set(-40, 30, -60); cena.add(luz2);

      var pivo = new T.Group();
      var caixa = new T.Box3().setFromObject(obj);
      var c = caixa.getCenter(new T.Vector3()), sz = caixa.getSize(new T.Vector3());
      obj.position.sub(c);
      pivo.add(obj); cena.add(pivo);

      var cam = new T.PerspectiveCamera(28, w / h, 0.1, 1000);
      var dist = (Math.max(sz.y, sz.x * 1.1) / 2) / Math.tan((28 * Math.PI) / 360) * 1.18;
      cam.position.set(0, sz.y * 0.04, dist);
      cam.lookAt(0, 0, 0);

      box.removeChild(msg);
      box.appendChild(renderer.domElement);

      var arrastando = false, ax = 0, rot = 0.5;
      var cv = renderer.domElement;
      cv.addEventListener("pointerdown", function (e) { arrastando = true; ax = e.clientX; });
      addEventListener("pointerup", function () { arrastando = false; });
      cv.addEventListener("pointermove", function (e) {
        if (!arrastando) return;
        rot += (e.clientX - ax) * 0.012; ax = e.clientX;
      });
      var rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
      (function loop() {
        if (!vivo) return;
        if (!arrastando && !rm) rot += 0.012;
        pivo.rotation.y = rot;
        renderer.render(cena, cam);
        raf = requestAnimationFrame(loop);
      })();
    }).catch(function (e) {
      if (!vivo) return;
      msg.innerHTML = "<div>Nao consegui carregar a skin agora.<br><small>" + String((e && e.message) || "").slice(0, 60) + "</small></div>";
    });
  }

  function abrir(el) {
    if (atual && atual.el === el) return;
    var nome = nomeDe(el);
    var id = chaveDe(nome);
    if (!id) return;
    fechar();
    montar(el, nome, id);
  }

  function iniciar() {
    css();
    var sec = document.getElementById("membros");
    if (!sec) return;
    fetch(API + "?lista=1").then(function (r) { return r.json(); }).then(function (j) {
      CHAVES = {};
      (j.chaves || []).forEach(function (c) { CHAVES[c] = 1; });
      marcar();
    }).catch(function () {});

    /* marca os cards que tem skin cadastrada */
    function marcar() {
      sec.querySelectorAll(".m").forEach(function (el) {
        if (el.classList.contains("sk")) return;
        var n = nomeDe(el);
        if (chaveDe(n)) el.classList.add("sk");
      });
    }
    marcar();
    new MutationObserver(marcar).observe(sec, { childList: true, subtree: true });

    var pode = matchMedia("(hover:hover)").matches;
    sec.addEventListener("mouseover", function (e) {
      if (!pode) return;
      var el = e.target.closest && e.target.closest(".m.sk");
      if (!el) return;
      clearTimeout(closeT); clearTimeout(openT);
      openT = setTimeout(function () { abrir(el); }, 180);
    });
    sec.addEventListener("mouseout", function (e) {
      if (!pode) return;
      var el = e.target.closest && e.target.closest(".m.sk");
      if (!el || el.contains(e.relatedTarget)) return;
      clearTimeout(openT);
      closeT = setTimeout(fechar, 250);
    });
    sec.addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest(".m.sk");
      if (!el) return;
      if (atual && atual.el === el) { if (!pode) fechar(); return; }
      abrir(el);
    });
    document.addEventListener("click", function (e) {
      if (atual && !(e.target.closest && e.target.closest(".m.sk-open"))) fechar();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
