(function () {
  "use strict";
  var ROOT = document.body.getAttribute("data-root") || "";
  var CHAVE = "pi_links_v1";

  // ---------- menu do celular
  var btn = document.querySelector(".menu-btn"), menu = document.querySelector(".menu");
  if (btn && menu) btn.addEventListener("click", function () {
    var a = menu.classList.toggle("aberto");
    btn.setAttribute("aria-expanded", a ? "true" : "false");
  });

  // ---------- links de afiliado
  function lerLocal() {
    try { return JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { return null; }
  }
  function juntar(base, extra) {
    var r = { amazon_tag: (base && base.amazon_tag) || "", modelos: {} };
    var ms = (base && base.modelos) || {};
    Object.keys(ms).forEach(function (k) { r.modelos[k] = { ml: ms[k].ml || "", amazon: ms[k].amazon || "" }; });
    if (extra) {
      if (extra.amazon_tag !== undefined) r.amazon_tag = extra.amazon_tag;
      Object.keys(extra.modelos || {}).forEach(function (k) {
        r.modelos[k] = r.modelos[k] || { ml: "", amazon: "" };
        if (extra.modelos[k].ml !== undefined) r.modelos[k].ml = extra.modelos[k].ml;
        if (extra.modelos[k].amazon !== undefined) r.modelos[k].amazon = extra.modelos[k].amazon;
      });
    }
    return r;
  }
  function urlSegura(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
  function amazonBusca(busca, tag) {
    var u = "https://www.amazon.com.br/s?k=" + encodeURIComponent(busca).replace(/%20/g, "+");
    return tag ? u + "&tag=" + encodeURIComponent(tag) : u;
  }
  function aplicarLinks(cfg) {
    document.querySelectorAll(".btn-loja").forEach(function (a) {
      var id = a.getAttribute("data-id"), loja = a.getAttribute("data-loja"), busca = a.getAttribute("data-busca");
      var m = cfg.modelos[id] || {};
      if (loja === "ml") {
        var u = urlSegura(m.ml);
        if (u) a.href = u;
      } else {
        var ua = urlSegura(m.amazon);
        a.href = ua || amazonBusca(busca, cfg.amazon_tag);
      }
    });
  }
  var LINKS = null;
  function carregarLinks() {
    return fetch(ROOT + "links.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (base) { LINKS = juntar(base, lerLocal()); return LINKS; });
  }
  carregarLinks().then(aplicarLinks);

  // ---------- calculadoras
  var modelosCalc = (function () {
    var el = document.getElementById("modelos-calc");
    if (!el) return [];
    try { return JSON.parse(el.textContent); } catch (e) { return []; }
  })();
  function link(m) { return '<a href="' + ROOT + 'modelos/' + m.id + '.html">' + m.nome + "</a>"; }
  function comTag(t) { return modelosCalc.filter(function (m) { return m.tags.indexOf(t) >= 0; }); }
  function listaModelos(ms) { return ms.length ? "<ul>" + ms.map(function (m) { return "<li>" + link(m) + "</li>"; }).join("") + "</ul>" : ""; }
  function valor(nome) { var r = document.querySelector('input[name="' + nome + '"]:checked'); return r ? r.value : null; }

  var calc = document.querySelector(".calc");
  if (calc) {
    var tipo = calc.getAttribute("data-calc");

    if (tipo === "violino") {
      var faixa = [[58.5, "4/4", "tamanho adulto"], [53, "3/4", ""], [48, "1/2", ""], [44, "1/4", ""], [40, "1/8", ""], [37, "1/10", ""], [0, "1/16", ""]];
      var inp = document.getElementById("vBraco"), out = document.getElementById("vOut"), res = document.getElementById("vRes");
      var linhas = calc.querySelectorAll(".tabela tbody tr");
      var atualizar = function () {
        var v = parseFloat(inp.value);
        out.textContent = String(v).replace(".", ",") + " cm";
        var i = 0; while (v < faixa[i][0]) i++;
        linhas.forEach(function (tr, n) { tr.classList.toggle("ativo", n === i); });
        res.innerHTML = '<p class="grande">Violino ' + faixa[i][1] + "</p><p>" + (faixa[i][2] ? "É o " + faixa[i][2] + ". " : "") +
          "Na hora de comprar, procure o modelo escrito <b>" + faixa[i][1] + "</b> no anúncio.</p>" +
          "<p>Modelos de estudo no site:</p>" + listaModelos(modelosCalc);
      };
      inp.addEventListener("input", atualizar); atualizar();
    }

    if (tipo === "violao") {
      var resG = document.getElementById("gRes");
      calc.addEventListener("change", function () {
        var e = valor("estilo"), s = valor("som"), q = valor("quem");
        if (!e || !s || !q) return;
        var titulo, texto, ms;
        if (s === "sim") {
          titulo = "Violão elétrico (com captador)";
          texto = e === "nylon" ? "Para MPB e bossa ligado no som, procure um violão clássico de nylon com captação." : "Para tocar ligado no som, o mais comum é o folk de aço com captação.";
          ms = comTag("Elétrico");
        } else if (e === "nylon" || e === "tanto") {
          titulo = "Violão de nylon (clássico)";
          texto = e === "tanto" ? "Sem estilo definido, o nylon é o mais gentil com os dedos e serve para quase tudo no começo." : "É o som da MPB, da bossa e do violão clássico.";
          ms = comTag("Nylon");
        } else {
          titulo = "Violão folk de aço";
          texto = "Som forte e brilhante, típico de sertanejo, pop e louvor. Os dedos doem nas primeiras semanas: é normal.";
          ms = comTag("Aço");
        }
        if (q === "crianca") texto += " <b>Para criança, procure um violão de tamanho 3/4 ou 1/2 (infantil):</b> o tamanho adulto fica grande demais.";
        resG.innerHTML = '<p class="grande">' + titulo + "</p><p>" + texto + "</p>" + (ms.length ? "<p>Modelos indicados:</p>" + listaModelos(ms) : "");
      });
    }

    if (tipo === "teclado") {
      var resT = document.getElementById("tRes");
      calc.addEventListener("change", function () {
        var o = valor("obj"), l = valor("leva");
        if (!o || !l) return;
        var titulo, texto, ms;
        if (o === "piano") {
          titulo = "Piano digital de 88 teclas pesadas";
          texto = "Para estudar piano, as teclas pesadas treinam a força certa dos dedos. Teclado arranjador atrapalha a técnica a longo prazo.";
          ms = comTag("88 teclas");
          if (l === "sim") texto += " Como você vai transportar, prefira os modelos mais finos e leves e compre uma capa acolchoada.";
        } else {
          titulo = "Teclado arranjador de 61 teclas sensitivas";
          texto = o === "igreja" ? "Ritmos e acompanhamento automático ajudam muito a tocar e cantar ao mesmo tempo." : "Ritmos e timbres deixam o estudo divertido. Só não abra mão das teclas sensitivas.";
          ms = comTag("Arranjador");
          if (l === "sim") texto += " Para levar de um lado para outro, os modelos mais leves ajudam bastante.";
        }
        resT.innerHTML = '<p class="grande">' + titulo + "</p><p>" + texto + "</p>" + (ms.length ? "<p>Modelos indicados:</p>" + listaModelos(ms) : "");
      });
    }
  }

  if (calc && calc.getAttribute("data-calc") === "bateria") {
    var resB = document.getElementById("bRes");
    calc.addEventListener("change", function () {
      var c = valor("casa"), h = valor("hora"), p = valor("peso");
      if (!c || !h || !p) return;
      var pontosEletr = (c === "ap" ? 3 : c === "casa-perto" ? 2 : 0) + (h === "noite" ? 2 : 0) + (p === "pratico" ? 2 : 0);
      var titulo, texto, ms;
      if (pontosEletr >= 3) {
        titulo = "Bateria eletrônica";
        texto = "Com fone, você estuda a qualquer hora sem incomodar ninguém. Prefira pads de mesh, que são mais silenciosos, e coloque um tapete grosso por baixo: o pedal do bumbo ainda faz barulho no chão.";
        ms = comTag("Eletrônica");
      } else {
        titulo = "Bateria acústica";
        texto = "Você tem espaço e liberdade para o volume, e nada substitui o som e a pegada de uma acústica. Confira se o kit vem com pratos e ferragens.";
        ms = comTag("Acústica");
        if (p === "pratico") texto += " Como você também quer praticidade, abafadores de pele e pratos de baixo volume ajudam a controlar o barulho.";
      }
      resB.innerHTML = '<p class="grande">' + titulo + "</p><p>" + texto + "</p>" + (ms.length ? "<p>Modelos indicados:</p>" + listaModelos(ms) : "");
    });
  }

  // ---------- painel
  var elP = document.getElementById("modelos-painel");
  if (elP) {
    var lista = JSON.parse(elP.textContent);
    var tag = document.getElementById("pTag"), box = document.getElementById("pLista");
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    carregarLinks().then(function (cfg) {
      tag.value = cfg.amazon_tag || "";
      var grupo = "";
      box.innerHTML = lista.map(function (m) {
        var v = cfg.modelos[m.id] || { ml: "", amazon: "" };
        var h = m.inst !== grupo ? "<h2>" + esc(m.inst) + "</h2>" : "";
        grupo = m.inst;
        return h + '<div class="painel-item" data-id="' + m.id + '"><b>' + esc(m.nome) + "</b><div class=\"duas-col\">" +
          '<input data-campo="ml" type="url" placeholder="Link de afiliado do Mercado Livre" value="' + esc(v.ml) + '">' +
          '<input data-campo="amazon" type="url" placeholder="Link de afiliado da Amazon (opcional)" value="' + esc(v.amazon) + '">' +
          "</div><small>Vazio: o botão abre a busca do modelo na loja.</small></div>";
      }).join("");
    });
    var coletar = function () {
      var r = { amazon_tag: tag.value.trim(), modelos: {} };
      box.querySelectorAll(".painel-item").forEach(function (it) {
        var id = it.getAttribute("data-id");
        r.modelos[id] = {
          ml: it.querySelector('[data-campo="ml"]').value.trim(),
          amazon: it.querySelector('[data-campo="amazon"]').value.trim()
        };
      });
      return r;
    };
    var salvar = function () { try { localStorage.setItem(CHAVE, JSON.stringify(coletar())); } catch (e) {} };
    document.addEventListener("input", function (ev) { if (ev.target.closest(".painel")) salvar(); });
    document.getElementById("pBaixar").addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(coletar(), null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "links.json";
      document.body.appendChild(a); a.click(); a.remove();
    });
    document.getElementById("pLimpar").addEventListener("click", function () {
      try { localStorage.removeItem(CHAVE); } catch (e) {}
      location.reload();
    });
  }
})();
