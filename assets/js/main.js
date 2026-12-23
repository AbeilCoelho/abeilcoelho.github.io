/* ==========================================================================
   AuroraScrape — Shared Vanilla JavaScript
   Zero dependencies, zero CDNs, respects prefers-reduced-motion.
   Features: mobile menu, FAQ accordion, tabs, interactive data-flow diagram
   with SVG pulses, sample fare dashboard + canvas chart, time-saved calc,
   and lead form validation.
   ========================================================================== */

(function () {
  "use strict";

  var lang = (document.documentElement.lang || "en").toLowerCase().indexOf("pt") === 0 ? "pt" : "en";
  var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Mobile Menu Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var drawer = document.querySelector("[data-mobile-drawer]");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.style.overflow = open ? "hidden" : "";
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    drawer.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1020 && drawer.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. FAQ Accordions
     ------------------------------------------------------------------------ */
  function initAccordions() {
    var triggers = document.querySelectorAll(".faq-trigger");
    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var panelId = btn.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (panel) {
          panel.hidden = expanded;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Reusable Tabs (Delivery format tabs & inner-page tabs)
     ------------------------------------------------------------------------ */
  function initTabs() {
    var tabGroups = document.querySelectorAll("[data-tabs]");
    tabGroups.forEach(function (group) {
      var buttons = group.querySelectorAll('[role="tab"]');
      var panels = group.querySelectorAll('[role="tabpanel"]');

      function activate(tabId) {
        buttons.forEach(function (btn) {
          var isActive = btn.getAttribute("data-tab") === tabId;
          btn.classList.toggle("is-active", isActive);
          btn.setAttribute("aria-selected", isActive ? "true" : "false");
          btn.setAttribute("tabindex", isActive ? "0" : "-1");
        });
        panels.forEach(function (panel) {
          var match = panel.getAttribute("data-tab-panel") === tabId;
          panel.hidden = !match;
        });
      }

      buttons.forEach(function (btn, idx) {
        btn.addEventListener("click", function () {
          activate(btn.getAttribute("data-tab"));
        });
        btn.addEventListener("keydown", function (e) {
          var nextIdx = idx;
          if (e.key === "ArrowRight") nextIdx = (idx + 1) % buttons.length;
          else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + buttons.length) % buttons.length;
          else return;
          e.preventDefault();
          buttons[nextIdx].focus();
          activate(buttons[nextIdx].getAttribute("data-tab"));
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Homepage Interactive Data-Flow Diagram
     ------------------------------------------------------------------------ */
  var DIAGRAM_COPY = {
    en: {
      auroraSummary: [
        { title: "Continuous coverage", text: "Scheduled captures across routes, departure times, service classes, and D-30 to D-0 windows." },
        { title: "Structured history", text: "Normalized route/operator matching builds reliable time series instead of one-off snapshots." },
        { title: "Immediate delivery", text: "Change alerts, dashboards, API feeds, spreadsheets, and Power BI-ready datasets." }
      ],
      manualSummary: [
        { title: "Scattered spreadsheets", text: "Analysts copy fares manually into disconnected files across websites and OTAs." },
        { title: "Stale prices", text: "Checks happen once or twice a week, missing intraday and weekend shifts." },
        { title: "Missed changes", text: "Competitor drops, sold-out signals, and new departures go unnoticed until load factor lags." }
      ],
      defaultTitle: "Select any node to inspect how data flows",
      defaultRole: "Architecture overview",
      defaultDesc: "AuroraScrape sits between external market sources and the ticketing, pricing, and BI systems your team already uses.",
      manualDefaultRole: "Manual workflow overview",
      manualDefaultTitle: "Every market check falls on analysts — with no history or alerts",
      manualHint: "Without AuroraScrape, analysts open competitor websites and OTAs by hand, copy fares into spreadsheets, and leave pricing systems without live market feeds.",
      coreRoleAurora: "Data layer",
      coreRoleManual: "Bypassed",
      destSubAurora: "Your existing stack",
      destSubManual: "No automated feeds",
      nodes: {
        "src-sites": { role: "Market source", title: "Competitor bus-company websites", desc: "Direct operator fares, departure times, service classes, and promotional conditions across public booking pages.", manualDesc: "Analysts open each competitor website manually in browser tabs, copying fares one departure at a time." },
        "src-otas": { role: "Market source", title: "OTAs & ticket marketplaces", desc: "Channel listings, parity gaps, fees, and third-party availability across intercity bus marketplaces.", manualDesc: "Third-party channel checks are done ad hoc, making parity gaps and fee changes easy to miss." },
        "src-sched": { role: "Market source", title: "Schedules & service classes", desc: "Added or removed departures, travel durations, and class mix (Conventional, Executive, Semi-sleeper, Sleeper).", manualDesc: "New departures, extra buses, and class swaps go unnoticed until someone checks the corridor again." },
        "src-fares": { role: "Market source", title: "Fares by advance-purchase window", desc: "Snapshots tracked across D-30, D-14, D-7, D-3, D-1, and D-0 to reveal dynamic pricing curves.", manualDesc: "Only spot checks get saved — there is no repeatable D-30 to D-0 curve to compare weeks." },
        "src-avail": { role: "Market source", title: "Availability, promos & sold-out signals", desc: "Low-seat indicators, sold-out departures, discount banners, and route suspension signals.", manualDesc: "Short-lived promos and early sell-outs happen between manual checks and are missed entirely." },
        "core-crawl": { role: "AuroraScrape · Step 01", title: "Crawlers & Data Collection", desc: "Responsible, rate-limited public data collection scheduled by route priority and departure horizon.", manualDesc: "Not used in manual monitoring — replaced by slow, repetitive browser lookups." },
        "core-clean": { role: "AuroraScrape · Step 02", title: "Cleaning & Normalization", desc: "Standardizes currencies (BRL / CAD), timezones, taxes, class names, and stops across heterogeneous sites.", manualDesc: "Not used in manual monitoring — analysts reconcile different fees and class names by hand." },
        "core-match": { role: "AuroraScrape · Step 03", title: "Route & Operator Matching", desc: "Aligns origin/destination terminals, departure blocks, and comparable service classes across operators.", manualDesc: "Not used in manual monitoring — matching departures across sites happens inconsistently in spreadsheets." },
        "core-hist": { role: "AuroraScrape · Step 04", title: "Price History", desc: "Stores longitudinal time series so pricing teams compare today's market against prior weeks and purchase windows.", manualDesc: "Not used in manual monitoring — ad-hoc snapshots overwrite old numbers and lose historical trends." },
        "core-diff": { role: "AuroraScrape · Step 05", title: "Change Detection", desc: "Flags price drops, hikes, new schedules, class changes, channel mismatches, and sold-out events.", manualDesc: "Not used in manual monitoring — price drops go undetected until someone re-checks the page." },
        "core-alert": { role: "AuroraScrape · Step 06", title: "Alerts", desc: "Sends daily or intraday notifications by email, webhook, or operational digest when thresholds trigger.", manualDesc: "Not used in manual monitoring — teams react days late instead of receiving intraday alerts." },
        "core-deliv": { role: "AuroraScrape · Step 07", title: "Dashboard & API Delivery", desc: "Delivers clean datasets through REST API, database sync, spreadsheets, web dashboard, or Power BI.", manualDesc: "Not used in manual monitoring — no structured feed reaches BI or pricing platforms." },
        "dst-praxio": { role: "Workflow compatibility", title: "Praxio Luna", sub: "External benchmarks for pricing rules*", manualSub: "No automated feed · Manual entry", desc: "Pricing and commercial teams keep Praxio Luna for service management and apply pricing rules informed by AuroraScrape market data.", manualDesc: "Without an external data layer, teams manually type or import spot-checked competitor prices into pricing reviews." },
        "dst-totalbus": { role: "Workflow compatibility", title: "totalBUS", sub: "Workflow-compatible market feed*", manualSub: "No automated feed · Manual entry", desc: "External competitor benchmarks feed teams operating totalBUS without replacing their ticketing or sales platform.", manualDesc: "No live market feed reaches totalBUS workflows — analysts rely on stale weekly spreadsheets." },
        "dst-rj": { role: "Workflow compatibility", title: "RJ Consultores Pricing", sub: "Competitive reference tables*", manualSub: "No automated feed · Manual entry", desc: "Structured competitor fares support analysts configuring pricing strategies inside RJ Consultores workflows.", manualDesc: "Reference tables stay incomplete because every competitor update must be gathered manually." },
        "dst-rm": { role: "Decision system", title: "Revenue-management tools", sub: "Curves, price index, demand signals", manualSub: "Incomplete history · Blind spots", desc: "Feed demand curves, price-index benchmarks, and advance-purchase snapshots into internal RM models.", manualDesc: "RM models lack consistent competitor time series across D-30 to D-0 windows." },
        "dst-bi": { role: "Decision system", title: "Power BI / BI dashboards", sub: "Clean modeled corridor datasets", manualSub: "Broken CSVs & manual refresh", desc: "Clean star-schema exports power executive route tracking, price-gap matrices, and weekly commercial reviews.", manualDesc: "Dashboards rely on manually pasted CSVs with missing dates and inconsistent class labels." },
        "dst-teams": { role: "Decision system", title: "Pricing & commercial teams", sub: "Faster decisions, less manual lookup", manualSub: "Slow manual lookups, spreadsheets & gaps", desc: "Analysts stop copying fares from browser tabs and focus on tariff decisions, promos, and corridor positioning.", manualDesc: "Analysts spend hours copying fares from browser tabs into spreadsheets, reacting slowly and missing intraday competitor moves." }
      }
    },
    pt: {
      auroraSummary: [
        { title: "Cobertura contínua", text: "Coletas agendadas por linha, horário, categoria de poltrona e antecedência de compra (D-30 a D-0)." },
        { title: "Histórico estruturado", text: "Padronização e pareamento de linhas e viações criam séries confiáveis em vez de consultas soltas." },
        { title: "Entrega imediata", text: "Alertas de variação, painel web, API, planilhas e bases prontas para Power BI." }
      ],
      manualSummary: [
        { title: "Planilhas espalhadas", text: "Analistas copiam tarifas na mão em arquivos separados de sites e OTAs." },
        { title: "Preços desatualizados", text: "Consultas esporádicas deixam escapar mudanças no mesmo dia e no fim de semana." },
        { title: "Mudanças perdidas", text: "Quedas de preço, carros esgotados e saídas extras só aparecem quando a ocupação cai." }
      ],
      defaultTitle: "Selecione qualquer etapa para ver o fluxo de dados",
      defaultRole: "Visão da arquitetura",
      defaultDesc: "A AuroraScrape fica entre os sites externos de mercado e as plataformas de venda, precificação e BI que sua viação já utiliza.",
      manualDefaultRole: "Visão do fluxo manual",
      manualDefaultTitle: "Toda conferência recai sobre os analistas — sem histórico nem alertas",
      manualHint: "Sem a AuroraScrape, analistas abrem sites de concorrentes e OTAs na mão, copiam tarifas em planilhas e deixam os sistemas de preço sem dados atualizados.",
      coreRoleAurora: "Camada de dados",
      coreRoleManual: "Ignorada",
      destSubAurora: "Seus sistemas atuais",
      destSubManual: "Sem feed automático",
      nodes: {
        "src-sites": { role: "Fonte de mercado", title: "Sites de viações concorrentes", desc: "Tarifas diretas, horários de partida, categorias de serviço e promoções publicadas nas páginas de venda.", manualDesc: "Analistas abrem cada site concorrente no navegador e copiam uma saída de cada vez." },
        "src-otas": { role: "Fonte de mercado", title: "OTAs e marketplaces de passagens", desc: "Preços exibidos, diferenças de paridade, taxas de conveniência e disponibilidade nos canais de terceiros.", manualDesc: "A checagem em OTAs é esporádica, facilitando erros de paridade e taxas escondidas." },
        "src-sched": { role: "Fonte de mercado", title: "Grade de horários e categorias", desc: "Saídas criadas ou retiradas, tempo de viagem e mix de categorias (Convencional, Executivo, Semileito, Leito).", manualDesc: "Carros extras e trocas de categoria só são notados na próxima consulta manual." },
        "src-fares": { role: "Fonte de mercado", title: "Tarifas por antecedência de compra", desc: "Leituras acompanhadas de D-30, D-14, D-7, D-3, D-1 até D-0 para enxergar a curva dinâmica de preços.", manualDesc: "Apenas leituras pontuais ficam salvas — não existe curva D-30 a D-0 comparável." },
        "src-avail": { role: "Fonte de mercado", title: "Poltronas, promoções e lotação", desc: "Sinais de últimas poltronas, carros esgotados, campanhas promocionais e mudanças de oferta.", manualDesc: "Promoções relâmpago e esgotamentos acontecem entre uma checagem e outra e passam despercebidos." },
        "core-crawl": { role: "AuroraScrape · Etapa 01", title: "Crawlers e Coleta de Dados", desc: "Coleta pública responsável, com limite de requisições e frequência ajustada pela prioridade da linha.", manualDesc: "Não existe no modelo manual — substituído por consultas lentas e repetitivas no navegador." },
        "core-clean": { role: "AuroraScrape · Etapa 02", title: "Limpeza e Padronização", desc: "Padroniza moedas (BRL / CAD), fusos, taxas, nomes de categorias e terminais rodoviários entre diferentes sites.", manualDesc: "Não existe no modelo manual — cada analista concilia taxas e categorias por conta própria." },
        "core-match": { role: "AuroraScrape · Etapa 03", title: "Pareamento de Linhas e Viações", desc: "Alinha origem e destino, faixas horárias e categorias equivalentes entre concorrentes no mesmo corredor.", manualDesc: "Não existe no modelo manual — o pareamento entre horários fica sujeito a erros na planilha." },
        "core-hist": { role: "AuroraScrape · Etapa 04", title: "Histórico de Preços", desc: "Guarda séries temporais para comparar o mercado de hoje com semanas anteriores e outras janelas de compra.", manualDesc: "Não existe no modelo manual — prints e planilhas sobrescrevem preços antigos e perdem histórico." },
        "core-diff": { role: "AuroraScrape · Etapa 05", title: "Detecção de Mudanças", desc: "Aponta quedas, altas, carros extras, trocas de categoria, diferenças entre canais e esgotamento.", manualDesc: "Não existe no modelo manual — quedas de preço só aparecem quando alguém revisita a página." },
        "core-alert": { role: "AuroraScrape · Etapa 06", title: "Alertas", desc: "Envia avisos diários ou ao longo do dia por e-mail, webhook ou resumo operacional conforme os limites definidos.", manualDesc: "Não existe no modelo manual — a equipe reage atrasada em vez de receber avisos no mesmo dia." },
        "core-deliv": { role: "AuroraScrape · Etapa 07", title: "Painel e Entrega via API", desc: "Entrega dados limpos via API REST, banco de dados, planilhas, painel web ou Power BI.", manualDesc: "Não existe no modelo manual — nenhum feed estruturado chega ao BI ou às ferramentas de preço." },
        "dst-praxio": { role: "Compatibilidade de rotina", title: "Praxio Luna", sub: "Referências para regras de preço*", manualSub: "Sem feed automático · Digitação manual", desc: "A equipe mantém o Praxio Luna na gestão de serviços e aplica regras de preço apoiadas pelos dados de mercado da AuroraScrape.", manualDesc: "Sem camada externa de dados, a equipe digita ou importa preços pontuais na mão durante revisões tarifárias." },
        "dst-totalbus": { role: "Compatibilidade de rotina", title: "totalBUS", sub: "Apoio ao fluxo que você já usa*", manualSub: "Sem feed automático · Digitação manual", desc: "Referências externas da concorrência apoiam equipes que operam o totalBUS sem trocar de plataforma.", manualDesc: "Nenhum dado atualizado chega ao fluxo do totalBUS — o time depende de planilhas semanais." },
        "dst-rj": { role: "Compatibilidade de rotina", title: "RJ Consultores Pricing", sub: "Bases comparativas de mercado*", manualSub: "Sem feed automático · Digitação manual", desc: "Tarifas estruturadas da concorrência ajudam analistas que configuram estratégias no ecossistema RJ Consultores.", manualDesc: "As tabelas de referência ficam incompletas porque cada variação precisa ser coletada manualmente." },
        "dst-rm": { role: "Sistema de decisão", title: "Ferramentas de Revenue Management", sub: "Curvas, índice de preço e demanda", manualSub: "Histórico incompleto · Pontos cegos", desc: "Alimentam curvas de demanda, índices de preço e leituras de antecedência em modelos internos de RM.", manualDesc: "Os modelos de RM ficam sem séries consistentes de concorrentes entre D-30 e D-0." },
        "dst-bi": { role: "Sistema de decisão", title: "Power BI e painéis internos", sub: "Tabelas modeladas por corredor", manualSub: "CSVs soltos e atualização manual", desc: "Bases modeladas alimentam painéis executivos de linhas, comparativos de tarifa e reuniões semanais.", manualDesc: "Os painéis dependem de arquivos colados manualmente, com datas faltando e categorias desalinhadas." },
        "dst-teams": { role: "Sistema de decisão", title: "Equipes de precificação e comercial", sub: "Decisão rápida, menos planilha manual", manualSub: "Consultas manuais lentas, planilhas e lacunas", desc: "Analistas deixam de copiar preço no navegador e ganham tempo para decidir tarifa, promoção e posicionamento.", manualDesc: "Analistas perdem horas copiando tarifas do navegador para planilhas, reagindo devagar e perdendo mudanças no mesmo dia." }
      }
    }
  };

  function initDiagram() {
    var shell = document.querySelector("[data-diagram]");
    if (!shell) return;

    var copy = DIAGRAM_COPY[lang];
    var canvas = shell.querySelector("[data-diagram-canvas]");
    var svg = shell.querySelector("[data-diagram-svg]");
    var coreHub = shell.querySelector("[data-core-hub]");
    var coreRoleEl = shell.querySelector("[data-core-role]");
    var destColSubEl = shell.querySelector("[data-dest-col-sub]");
    var modeButtons = shell.querySelectorAll("[data-mode]");
    var summaryEl = shell.querySelector("[data-mode-summary]");
    var inspRole = shell.querySelector("[data-inspector-role]");
    var inspTitle = shell.querySelector("[data-inspector-title]");
    var inspDesc = shell.querySelector("[data-inspector-desc]");
    var resetBtn = shell.querySelector("[data-inspector-reset]");
    var allNodes = Array.prototype.slice.call(shell.querySelectorAll("[data-node]"));

    var edges = [];
    var pulseDots = [];
    var rafId = null;
    var selectedNodeId = null;
    var isManual = false;

    // Attach inline explanation slots inside every node for mobile tap UX
    allNodes.forEach(function (node) {
      var id = node.getAttribute("data-node");
      var info = copy.nodes[id];
      if (!info) return;
      node.setAttribute("aria-pressed", "false");
      if (!node.querySelector(".node-inline-detail")) {
        var detail = document.createElement("span");
        detail.className = "node-inline-detail";
        detail.textContent = info.desc;
        node.appendChild(detail);
      }
    });

    function syncModeCopy() {
      if (coreRoleEl) {
        coreRoleEl.textContent = isManual ? copy.coreRoleManual : copy.coreRoleAurora;
      }
      if (destColSubEl) {
        destColSubEl.textContent = isManual ? copy.destSubManual : copy.destSubAurora;
      }
      allNodes.forEach(function (node) {
        var id = node.getAttribute("data-node");
        var info = copy.nodes[id];
        if (!info) return;
        var subEl = node.querySelector(".diag-node-sub");
        if (subEl && (info.sub || info.manualSub)) {
          subEl.textContent = isManual && info.manualSub ? info.manualSub : info.sub;
        }
        var detailEl = node.querySelector(".node-inline-detail");
        if (detailEl) {
          detailEl.textContent = isManual && info.manualDesc ? info.manualDesc : info.desc;
        }
      });
    }

    function buildMarkerDefs(svgEl, ns) {
      var defs = document.createElementNS(ns, "defs");

      function makeArrow(id, fill) {
        var m = document.createElementNS(ns, "marker");
        m.setAttribute("id", id);
        m.setAttribute("viewBox", "0 0 10 10");
        m.setAttribute("refX", "8");
        m.setAttribute("refY", "5");
        m.setAttribute("markerWidth", "5.5");
        m.setAttribute("markerHeight", "5.5");
        m.setAttribute("orient", "auto");
        var p = document.createElementNS(ns, "path");
        p.setAttribute("d", "M 0 1.5 L 8.5 5 L 0 8.5 z");
        p.setAttribute("fill", fill);
        m.appendChild(p);
        defs.appendChild(m);
      }

      makeArrow("arrow-default", "rgba(114, 156, 200, 0.55)");
      makeArrow("arrow-active", "#3ddc97");
      makeArrow("arrow-manual", "#f59e0b");
      svgEl.appendChild(defs);
    }

    function createEdge(ns, x1, y1, x2, y2, fromId, toId, idx, opts) {
      var dx = Math.max(28, Math.abs(x2 - x1) * 0.52);
      var arch = opts.arch || 0;
      var d = "M " + x1.toFixed(1) + " " + y1.toFixed(1) +
        " C " + (x1 + dx).toFixed(1) + " " + (y1 + arch).toFixed(1) + ", " +
        (x2 - dx).toFixed(1) + " " + (y2 + arch).toFixed(1) + ", " +
        x2.toFixed(1) + " " + y2.toFixed(1);

      var path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "diag-edge" + (opts.manual ? " is-manual-edge" : ""));
      path.setAttribute("data-from", fromId);
      path.setAttribute("data-to", toId);
      path.setAttribute("marker-end", opts.manual ? "url(#arrow-manual)" : "url(#arrow-default)");
      svg.appendChild(path);

      var halo = document.createElementNS(ns, "circle");
      halo.setAttribute("r", opts.manual ? "5" : "6.5");
      halo.setAttribute("class", "diag-pulse-halo" + (opts.manual ? " is-manual-pulse" : " diag-pulse-aurora"));

      var dot = document.createElementNS(ns, "circle");
      dot.setAttribute("r", opts.manual ? "2.2" : "3");
      dot.setAttribute("class", "diag-pulse" + (opts.manual ? " is-manual-pulse" : " diag-pulse-aurora"));

      var startOffset = (idx * 0.19) % 1;
      try {
        var initLen = path.getTotalLength();
        var initPt = path.getPointAtLength(initLen * startOffset);
        halo.setAttribute("cx", initPt.x.toFixed(1));
        halo.setAttribute("cy", initPt.y.toFixed(1));
        dot.setAttribute("cx", initPt.x.toFixed(1));
        dot.setAttribute("cy", initPt.y.toFixed(1));
      } catch (err) {
        /* ignore */
      }

      svg.appendChild(halo);
      svg.appendChild(dot);

      edges.push({ from: fromId, to: toId, el: path, manual: !!opts.manual });
      pulseDots.push({
        halo: halo,
        dot: dot,
        path: path,
        offset: startOffset,
        speed: opts.manual ? 0.00014 : 0.00024 + (idx % 3) * 0.00004
      });
    }

    function buildEdges() {
      if (!svg || !canvas) return;
      var canvasRect = canvas.getBoundingClientRect();
      if (canvasRect.width < 120 || window.innerWidth <= 960) {
        svg.innerHTML = "";
        edges = [];
        pulseDots = [];
        return;
      }

      svg.setAttribute("viewBox", "0 0 " + canvasRect.width + " " + canvasRect.height);
      svg.setAttribute("width", String(canvasRect.width));
      svg.setAttribute("height", String(canvasRect.height));
      svg.innerHTML = "";
      edges = [];
      pulseDots = [];

      var ns = "http://www.w3.org/2000/svg";
      buildMarkerDefs(svg, ns);

      if (isManual) {
        // Manual mode: fragmented dashed amber paths bypass AuroraScrape directly to pricing teams
        var teamsEl = canvas.querySelector('[data-node="dst-teams"]');
        if (teamsEl) {
          var tRect = teamsEl.getBoundingClientRect();
          var sources = ["src-sites", "src-otas", "src-sched", "src-fares", "src-avail"];
          sources.forEach(function (srcId, idx) {
            var srcEl = canvas.querySelector('[data-node="' + srcId + '"]');
            if (!srcEl) return;
            var r1 = srcEl.getBoundingClientRect();
            createEdge(
              ns,
              r1.right - canvasRect.left,
              r1.top + r1.height / 2 - canvasRect.top,
              tRect.left - canvasRect.left - 3,
              tRect.top + (tRect.height * (idx + 1)) / 6 - canvasRect.top,
              srcId,
              "dst-teams",
              idx,
              { manual: true, arch: (idx - 2) * -18 }
            );
          });
        }
      } else {
        // AuroraScrape mode: ALL market sources flow INTO the AuroraScrape hub, then OUT to all pricing/decision systems
        var hubRect = coreHub ? coreHub.getBoundingClientRect() : null;
        var inboundPairs = [
          ["src-sites", "core-crawl"],
          ["src-otas", "core-crawl"],
          ["src-sched", "core-clean"],
          ["src-fares", "core-match"],
          ["src-avail", "core-diff"]
        ];
        var outboundPairs = [
          ["core-deliv", "dst-praxio"],
          ["core-deliv", "dst-totalbus"],
          ["core-deliv", "dst-rj"],
          ["core-hist", "dst-rm"],
          ["core-hist", "dst-bi"],
          ["core-alert", "dst-teams"]
        ];

        inboundPairs.forEach(function (pair, idx) {
          var fromEl = canvas.querySelector('[data-node="' + pair[0] + '"]');
          var toEl = canvas.querySelector('[data-node="' + pair[1] + '"]');
          if (!fromEl || !toEl) return;
          var r1 = fromEl.getBoundingClientRect();
          var r2 = toEl.getBoundingClientRect();
          var targetX = (hubRect ? hubRect.left : r2.left) - canvasRect.left - 2;
          createEdge(
            ns,
            r1.right - canvasRect.left,
            r1.top + r1.height / 2 - canvasRect.top,
            targetX,
            r2.top + r2.height / 2 - canvasRect.top,
            pair[0],
            pair[1],
            idx,
            { manual: false }
          );
        });

        outboundPairs.forEach(function (pair, idx) {
          var fromEl = canvas.querySelector('[data-node="' + pair[0] + '"]');
          var toEl = canvas.querySelector('[data-node="' + pair[1] + '"]');
          if (!fromEl || !toEl) return;
          var r1 = fromEl.getBoundingClientRect();
          var r2 = toEl.getBoundingClientRect();
          var startX = (hubRect ? hubRect.right : r1.right) - canvasRect.left + 2;
          createEdge(
            ns,
            startX,
            r1.top + r1.height / 2 - canvasRect.top,
            r2.left - canvasRect.left - 3,
            r2.top + r2.height / 2 - canvasRect.top,
            pair[0],
            pair[1],
            idx + inboundPairs.length,
            { manual: false }
          );
        });
      }

      applyHighlight(selectedNodeId);
    }

    function applyHighlight(nodeId) {
      if (!nodeId) {
        allNodes.forEach(function (n) {
          n.classList.remove("is-selected", "is-connected", "is-dimmed");
          n.setAttribute("aria-pressed", "false");
        });
        edges.forEach(function (e) {
          e.el.classList.remove("is-highlight", "is-dimmed");
          e.el.setAttribute("marker-end", e.manual ? "url(#arrow-manual)" : "url(#arrow-default)");
        });
        if (resetBtn) resetBtn.hidden = true;
        return;
      }

      var connected = {};
      connected[nodeId] = true;
      edges.forEach(function (e) {
        if (e.from === nodeId || e.to === nodeId) {
          connected[e.from] = true;
          connected[e.to] = true;
          e.el.classList.add("is-highlight");
          e.el.classList.remove("is-dimmed");
          e.el.setAttribute("marker-end", e.manual ? "url(#arrow-manual)" : "url(#arrow-active)");
        } else {
          e.el.classList.remove("is-highlight");
          e.el.classList.add("is-dimmed");
          e.el.setAttribute("marker-end", e.manual ? "url(#arrow-manual)" : "url(#arrow-default)");
        }
      });

      allNodes.forEach(function (n) {
        var id = n.getAttribute("data-node");
        var isSel = id === nodeId;
        n.classList.toggle("is-selected", isSel);
        n.classList.toggle("is-connected", !isSel && !!connected[id]);
        n.classList.toggle("is-dimmed", !connected[id]);
        n.setAttribute("aria-pressed", isSel ? "true" : "false");
      });

      if (resetBtn) resetBtn.hidden = !selectedNodeId;
    }

    function updateInspector(nodeId) {
      if (!inspTitle || !inspDesc || !inspRole) return;
      if (!nodeId || !copy.nodes[nodeId]) {
        inspRole.textContent = isManual ? copy.manualDefaultRole : copy.defaultRole;
        inspTitle.textContent = isManual ? copy.manualDefaultTitle : copy.defaultTitle;
        inspDesc.textContent = isManual ? copy.manualHint : copy.defaultDesc;
        return;
      }
      var info = copy.nodes[nodeId];
      inspRole.textContent = info.role;
      inspTitle.textContent = info.title;
      inspDesc.textContent = isManual && info.manualDesc ? info.manualDesc : info.desc;
    }

    function renderSummary() {
      if (!summaryEl) return;
      var items = isManual ? copy.manualSummary : copy.auroraSummary;
      summaryEl.innerHTML = items.map(function (item) {
        return '<div class="mode-summary-item"><strong>' + item.title + "</strong><span>" + item.text + "</span></div>";
      }).join("");
    }

    function startPulses() {
      if (prefersReducedMotion || rafId !== null) return;
      var lastTs = performance.now();
      function tick(ts) {
        var dt = Math.min(60, ts - lastTs);
        lastTs = ts;
        if (pulseDots.length) {
          for (var i = 0; i < pulseDots.length; i++) {
            var p = pulseDots[i];
            p.offset = (p.offset + dt * p.speed) % 1;
            try {
              var len = p.path.getTotalLength();
              var pt = p.path.getPointAtLength(len * p.offset);
              var px = pt.x.toFixed(1);
              var py = pt.y.toFixed(1);
              p.halo.setAttribute("cx", px);
              p.halo.setAttribute("cy", py);
              p.dot.setAttribute("cx", px);
              p.dot.setAttribute("cy", py);
            } catch (err) {
              /* ignore detached path */
            }
          }
        }
        rafId = window.requestAnimationFrame(tick);
      }
      rafId = window.requestAnimationFrame(tick);
    }

    function updateMobileConnectors() {
      var labels = shell.querySelectorAll("[data-mobile-label-aurora]");
      labels.forEach(function (el) {
        var next = isManual
          ? el.getAttribute("data-mobile-label-manual")
          : el.getAttribute("data-mobile-label-aurora");
        if (next) el.textContent = next;
      });
    }

    allNodes.forEach(function (node) {
      var id = node.getAttribute("data-node");
      node.addEventListener("mouseenter", function () {
        if (window.innerWidth > 960 && !selectedNodeId) {
          applyHighlight(id);
          updateInspector(id);
        }
      });
      node.addEventListener("mouseleave", function () {
        if (window.innerWidth > 960 && !selectedNodeId) {
          applyHighlight(null);
          updateInspector(null);
        }
      });
      node.addEventListener("click", function () {
        selectedNodeId = selectedNodeId === id ? null : id;
        applyHighlight(selectedNodeId);
        updateInspector(selectedNodeId);
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        selectedNodeId = null;
        applyHighlight(null);
        updateInspector(null);
      });
    }

    modeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        isManual = btn.getAttribute("data-mode") === "manual";
        shell.classList.toggle("is-manual", isManual);
        modeButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        syncModeCopy();
        updateMobileConnectors();
        renderSummary();
        updateInspector(selectedNodeId);
        buildEdges();
      });
    });

    syncModeCopy();
    updateMobileConnectors();
    renderSummary();
    updateInspector(null);
    buildEdges();
    startPulses();

    window.addEventListener("load", buildEdges);
    var lastW = 0;
    var lastH = 0;
    var resizeTimer = null;
    function rebuildIfChanged() {
      if (!canvas) return;
      var rect = canvas.getBoundingClientRect();
      var w = Math.round(rect.width);
      var h = Math.round(rect.height);
      if (Math.abs(w - lastW) > 1 || Math.abs(h - lastH) > 1) {
        lastW = w;
        lastH = h;
        buildEdges();
      }
    }
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(rebuildIfChanged, 100);
    });
    if (window.ResizeObserver && canvas) {
      var ro = new ResizeObserver(function () {
        rebuildIfChanged();
      });
      ro.observe(canvas);
    }
  }

  /* ------------------------------------------------------------------------
     5. Homepage Sample Dashboard Demo (Fare Table + Hand-Drawn Canvas Chart)
     ------------------------------------------------------------------------ */
  var SAMPLE_ROUTES = {
    "sp-rj": {
      label: "São Paulo → Rio de Janeiro",
      code: "SAO → RIO",
      currency: "BRL",
      travelDate: { en: "Fri, Jan 15, 2027", pt: "Sex, 15 jan 2027" },
      windowLabel: "D-7",
      windowDays: ["D-30", "D-21", "D-14", "D-7", "D-3", "D-1", "D-0"],
      series: [
        { name: "Operator A", color: "#0a744d", dash: [], data: [109, 119, 129, 149, 169, 179, 189] },
        { name: "Operator B", color: "#1d4f8a", dash: [], data: [115, 118, 124, 132, 148, 162, 174] },
        { name: "Operator C", color: "#b45309", dash: [5, 3], data: [99, 109, 119, 114, 129, 149, 159] }
      ],
      fares: [
        { op: "Operator A", dep: "08:00", cls: { en: "Executive", pt: "Executivo" }, channel: "site", prev: 169.00, price: 149.00, avail: { en: "Open (18 seats)", pt: "Disponível (18 polt.)" }, updated: { en: "14 min ago", pt: "há 14 min" } },
        { op: "Operator B", dep: "08:30", cls: { en: "Semi-sleeper", pt: "Semileito" }, channel: "site", prev: 164.00, price: 174.00, avail: { en: "Low (4 seats)", pt: "Últimas (4 polt.)" }, updated: { en: "19 min ago", pt: "há 19 min" } },
        { op: "Operator C", dep: "09:15", cls: { en: "Executive", pt: "Executivo" }, channel: "ota", prev: 140.00, price: 129.00, avail: { en: "Open (22 seats)", pt: "Disponível (22 polt.)" }, updated: { en: "28 min ago", pt: "há 28 min" } },
        { op: "Operator C", dep: "09:15", cls: { en: "Executive", pt: "Executivo" }, channel: "site", prev: 131.00, price: 120.00, avail: { en: "Open (22 seats)", pt: "Disponível (22 polt.)" }, updated: { en: "28 min ago", pt: "há 28 min" } },
        { op: "Operator A", dep: "18:00", cls: { en: "Sleeper", pt: "Leito" }, channel: "ota", prev: 249.00, price: 249.00, avail: { en: "Sold out", pt: "Esgotado" }, updated: { en: "32 min ago", pt: "há 32 min" } },
        { op: "Operator D", dep: "23:00", cls: { en: "Semi-sleeper", pt: "Semileito" }, channel: "site", prev: 156.00, price: 162.50, avail: { en: "Open (11 seats)", pt: "Disponível (11 polt.)" }, updated: { en: "41 min ago", pt: "há 41 min" } }
      ],
      alerts: {
        en: [
          { sev: "high", tag: "Price drop · High", time: "14 min ago", title: "Friday 08:00 Executive cut 12%", desc: "Operator A moved direct-site fare from R$ 169,00 to R$ 149,00 inside D-7 window." },
          { sev: "medium", tag: "Sell-out · Medium", time: "32 min ago", title: "Evening Sleeper sold out 72h ahead", desc: "Operator A 18:00 Sleeper no longer shows open seats on direct site or OTA." },
          { sev: "info", tag: "Parity · Info", time: "1 h ago", title: "OTA listing R$ 9,00 above direct site", desc: "Operator C 09:15 Executive is R$ 129,00 on OTA vs R$ 120,00 direct." }
        ],
        pt: [
          { sev: "high", tag: "Queda de tarifa · Alta", time: "há 14 min", title: "Executivo das 08:00 caiu 12% na sexta", desc: "A Viação A reduziu a tarifa no site direto de R$ 169,00 para R$ 149,00 na janela D-7." },
          { sev: "medium", tag: "Lotação · Média", time: "há 32 min", title: "Leito das 18:00 esgotou 72h antes", desc: "Saída da Viação A não exibe mais poltronas livres no site direto nem em OTA." },
          { sev: "info", tag: "Paridade · Info", time: "há 1 h", title: "OTA R$ 9,00 acima do site direto", desc: "Executivo das 09:15 da Viação C aparece a R$ 129,00 na OTA contra R$ 120,00 direto." }
        ]
      },
      departures: 64
    },
    "vit-bh": {
      label: "Vitória → Belo Horizonte",
      code: "VIX → BHZ",
      currency: "BRL",
      travelDate: { en: "Fri, Jan 15, 2027", pt: "Sex, 15 jan 2027" },
      windowLabel: "D-7",
      windowDays: ["D-30", "D-21", "D-14", "D-7", "D-3", "D-1", "D-0"],
      series: [
        { name: "Operator A", color: "#0a744d", dash: [], data: [139, 145, 159, 179, 199, 215, 229] },
        { name: "Operator B", color: "#1d4f8a", dash: [], data: [129, 134, 149, 165, 179, 192, 205] },
        { name: "Operator C", color: "#b45309", dash: [5, 3], data: [149, 149, 162, 169, 185, 199, 218] }
      ],
      fares: [
        { op: "Operator A", dep: "07:30", cls: { en: "Semi-sleeper", pt: "Semileito" }, channel: "site", prev: 170.00, price: 179.00, avail: { en: "Open (14 seats)", pt: "Disponível (14 polt.)" }, updated: { en: "18 min ago", pt: "há 18 min" } },
        { op: "Operator B", dep: "10:00", cls: { en: "Executive", pt: "Executivo" }, channel: "site", prev: 164.00, price: 149.00, avail: { en: "Open (19 seats)", pt: "Disponível (19 polt.)" }, updated: { en: "22 min ago", pt: "há 22 min" } },
        { op: "Operator B", dep: "10:00", cls: { en: "Executive", pt: "Executivo" }, channel: "ota", prev: 172.00, price: 158.00, avail: { en: "Open (19 seats)", pt: "Disponível (19 polt.)" }, updated: { en: "23 min ago", pt: "há 23 min" } },
        { op: "Operator A", dep: "21:30", cls: { en: "Sleeper", pt: "Leito" }, channel: "site", prev: 260.00, price: 289.00, avail: { en: "Low (3 seats)", pt: "Últimas (3 polt.)" }, updated: { en: "26 min ago", pt: "há 26 min" } },
        { op: "Operator C", dep: "22:00", cls: { en: "Semi-sleeper", pt: "Semileito" }, channel: "ota", prev: 199.00, price: 199.00, avail: { en: "Open (9 seats)", pt: "Disponível (9 polt.)" }, updated: { en: "37 min ago", pt: "há 37 min" } },
        { op: "Operator D", dep: "22:30", cls: { en: "Semi-sleeper", pt: "Semileito" }, channel: "site", prev: 185.00, price: 189.00, avail: { en: "Open (26 seats)", pt: "Disponível (26 polt.)" }, updated: { en: "52 min ago", pt: "há 52 min" } }
      ],
      alerts: {
        en: [
          { sev: "high", tag: "Price hike · High", time: "26 min ago", title: "Overnight Sleeper rose 11% before holiday", desc: "Operator A lifted 21:30 Sleeper from R$ 260,00 to R$ 289,00 with 3 seats left." },
          { sev: "medium", tag: "Price drop · Medium", time: "22 min ago", title: "Morning Executive discount on direct site", desc: "Operator B lowered 10:00 fare from R$ 164,00 to R$ 149,00 in D-7 window." },
          { sev: "info", tag: "Schedule · Info", time: "2 h ago", title: "Extra Sunday night departure listed", desc: "Operator D added a 22:30 Semi-sleeper departure to the public schedule." }
        ],
        pt: [
          { sev: "high", tag: "Alta de tarifa · Alta", time: "há 26 min", title: "Leito noturno subiu 11% antes do feriado", desc: "A Viação A elevou a saída das 21:30 de R$ 260,00 para R$ 289,00 com 3 poltronas livres." },
          { sev: "medium", tag: "Queda de tarifa · Média", time: "há 22 min", title: "Desconto no Executivo da manhã", desc: "A Viação B baixou a saída das 10:00 de R$ 164,00 para R$ 149,00 na janela D-7." },
          { sev: "info", tag: "Grade · Info", time: "há 2 h", title: "Carro extra listado no domingo à noite", desc: "A Viação D incluiu uma nova saída Semileito às 22:30 na grade pública." }
        ]
      },
      departures: 28
    },
    "yhz-yqm": {
      label: "Halifax → Moncton",
      code: "YHZ → YQM",
      currency: "CAD",
      travelDate: { en: "Fri, Jan 15, 2027", pt: "Sex, 15 jan 2027" },
      windowLabel: "D-7",
      windowDays: ["D-30", "D-21", "D-14", "D-7", "D-3", "D-1", "D-0"],
      series: [
        { name: "Operator A", color: "#0a744d", dash: [], data: [52, 55, 59, 64, 69, 74, 79] },
        { name: "Operator B", color: "#1d4f8a", dash: [], data: [48, 52, 54, 58, 63, 68, 72] },
        { name: "Operator C", color: "#b45309", dash: [5, 3], data: [56, 56, 61, 61, 66, 70, 75] }
      ],
      fares: [
        { op: "Operator A", dep: "08:15", cls: { en: "Standard", pt: "Padrão" }, channel: "site", prev: 64.00, price: 64.00, avail: { en: "Open (16 seats)", pt: "Disponível (16 polt.)" }, updated: { en: "11 min ago", pt: "há 11 min" } },
        { op: "Operator B", dep: "11:30", cls: { en: "Standard", pt: "Padrão" }, channel: "site", prev: 60.00, price: 54.00, avail: { en: "Open (21 seats)", pt: "Disponível (21 polt.)" }, updated: { en: "16 min ago", pt: "há 16 min" } },
        { op: "Operator B", dep: "11:30", cls: { en: "Standard", pt: "Padrão" }, channel: "ota", prev: 62.00, price: 58.00, avail: { en: "Open (21 seats)", pt: "Disponível (21 polt.)" }, updated: { en: "18 min ago", pt: "há 18 min" } },
        { op: "Operator C", dep: "14:45", cls: { en: "Express", pt: "Expresso" }, channel: "ota", prev: 65.00, price: 70.00, avail: { en: "Low (5 seats)", pt: "Últimas (5 polt.)" }, updated: { en: "24 min ago", pt: "há 24 min" } },
        { op: "Operator A", dep: "17:00", cls: { en: "Standard", pt: "Padrão" }, channel: "site", prev: 66.00, price: 69.00, avail: { en: "Open (9 seats)", pt: "Disponível (9 polt.)" }, updated: { en: "29 min ago", pt: "há 29 min" } },
        { op: "Operator D", dep: "19:30", cls: { en: "Express", pt: "Expresso" }, channel: "site", prev: 68.00, price: 68.00, avail: { en: "Open (13 seats)", pt: "Disponível (13 polt.)" }, updated: { en: "44 min ago", pt: "há 44 min" } }
      ],
      alerts: {
        en: [
          { sev: "high", tag: "Price drop · High", time: "16 min ago", title: "Midday fare reduced 10% for D-7 window", desc: "Operator B dropped 11:30 Halifax–Moncton from CA$ 60.00 to CA$ 54.00 direct." },
          { sev: "medium", tag: "Sell-out · Medium", time: "24 min ago", title: "Afternoon Express nearing sell-out", desc: "Only 5 seats reported left on Operator C 14:45 Friday Express service." },
          { sev: "info", tag: "Parity · Info", time: "1 h ago", title: "OTA fee CA$ 4.00 above direct site", desc: "Operator B 11:30 lists at CA$ 58.00 on third-party marketplace vs CA$ 54.00 direct." }
        ],
        pt: [
          { sev: "high", tag: "Queda de tarifa · Alta", time: "há 16 min", title: "Saída do meio-dia caiu 10% em D-7", desc: "A Viação B baixou Halifax–Moncton (11:30) de CA$ 60.00 para CA$ 54.00 no site direto." },
          { sev: "medium", tag: "Lotação · Média", time: "há 24 min", title: "Expresso da tarde perto de esgotar", desc: "Apenas 5 poltronas livres na saída de sexta às 14:45 da Viação C." },
          { sev: "info", tag: "Paridade · Info", time: "há 1 h", title: "OTA CA$ 4.00 acima do site direto", desc: "Saída das 11:30 da Viação B está a CA$ 58.00 na OTA contra CA$ 54.00 direto." }
        ]
      },
      departures: 18
    },
    "yyz-yul": {
      label: "Toronto → Montreal",
      code: "YYZ → YUL",
      currency: "CAD",
      travelDate: { en: "Fri, Jan 15, 2027", pt: "Sex, 15 jan 2027" },
      windowLabel: "D-7",
      windowDays: ["D-30", "D-21", "D-14", "D-7", "D-3", "D-1", "D-0"],
      series: [
        { name: "Operator A", color: "#0a744d", dash: [], data: [44, 49, 58, 69, 82, 92, 99] },
        { name: "Operator B", color: "#1d4f8a", dash: [], data: [39, 44, 52, 62, 74, 86, 94] },
        { name: "Operator C", color: "#b45309", dash: [5, 3], data: [49, 54, 60, 72, 79, 88, 96] }
      ],
      fares: [
        { op: "Operator B", dep: "07:00", cls: { en: "Standard", pt: "Padrão" }, channel: "site", prev: 59.00, price: 52.00, avail: { en: "Open (24 seats)", pt: "Disponível (24 polt.)" }, updated: { en: "9 min ago", pt: "há 9 min" } },
        { op: "Operator B", dep: "07:00", cls: { en: "Standard", pt: "Padrão" }, channel: "ota", prev: 62.00, price: 56.00, avail: { en: "Open (24 seats)", pt: "Disponível (24 polt.)" }, updated: { en: "10 min ago", pt: "há 10 min" } },
        { op: "Operator A", dep: "09:30", cls: { en: "Express", pt: "Expresso" }, channel: "site", prev: 66.00, price: 69.00, avail: { en: "Open (12 seats)", pt: "Disponível (12 polt.)" }, updated: { en: "13 min ago", pt: "há 13 min" } },
        { op: "Operator C", dep: "13:00", cls: { en: "Comfort", pt: "Conforto" }, channel: "ota", prev: 72.50, price: 79.00, avail: { en: "Low (4 seats)", pt: "Últimas (4 polt.)" }, updated: { en: "21 min ago", pt: "há 21 min" } },
        { op: "Operator A", dep: "18:30", cls: { en: "Express", pt: "Expresso" }, channel: "ota", prev: 81.00, price: 92.00, avail: { en: "Sold out", pt: "Esgotado" }, updated: { en: "25 min ago", pt: "há 25 min" } },
        { op: "Operator B", dep: "23:45", cls: { en: "Overnight", pt: "Noturno" }, channel: "site", prev: 65.00, price: 62.00, avail: { en: "Open (15 seats)", pt: "Disponível (15 polt.)" }, updated: { en: "34 min ago", pt: "há 34 min" } }
      ],
      alerts: {
        en: [
          { sev: "high", tag: "Price drop · High", time: "9 min ago", title: "Early-morning fare undercut by 12%", desc: "Operator B lowered 07:00 Toronto–Montreal from CA$ 59.00 to CA$ 52.00 direct." },
          { sev: "medium", tag: "Sell-out · Medium", time: "25 min ago", title: "Peak 18:30 Express sold out at D-1", desc: "Competitor evening departure removed from OTA inventory after 14% fare hike." },
          { sev: "info", tag: "Channel · Info", time: "45 min ago", title: "New east-end pickup stop listed", desc: "Operator C added a Toronto east-end stop on afternoon OTA departures." }
        ],
        pt: [
          { sev: "high", tag: "Queda de tarifa · Alta", time: "há 9 min", title: "Saída da manhã 12% mais barata", desc: "A Viação B baixou Toronto–Montreal (07:00) de CA$ 59.00 para CA$ 52.00 no site direto." },
          { sev: "medium", tag: "Lotação · Média", time: "há 25 min", title: "Expresso das 18:30 esgotou em D-1", desc: "Saída de pico saiu da OTA após alta de 14% na tarifa (CA$ 92.00)." },
          { sev: "info", tag: "Canal · Info", time: "há 45 min", title: "Novo ponto de embarque em OTA", desc: "A Viação C passou a listar parada extra na zona leste de Toronto." }
        ]
      },
      departures: 52
    }
  };

  function localizeOperator(name) {
    if (lang !== "pt") return name;
    return name.replace(/^Operator /, "Viação ");
  }

  function localizeChannel(ch) {
    if (ch === "ota") return "OTA";
    return lang === "pt" ? "Site direto" : "Direct site";
  }

  function formatMoney(val, currency) {
    if (currency === "BRL") {
      return "R$ " + val.toFixed(2).replace(".", ",");
    }
    return "CA$ " + val.toFixed(2);
  }

  function initDashboardDemo() {
    var demo = document.querySelector("[data-demo]");
    if (!demo) return;

    var routeBtns = demo.querySelectorAll("[data-route]");
    var channelBtns = demo.querySelectorAll("[data-channel-filter]");
    var tbody = demo.querySelector("[data-fare-tbody]");
    var fareCountEl = demo.querySelector("[data-fare-count]");
    var alertsEl = demo.querySelector("[data-alerts-list]");
    var legendEl = demo.querySelector("[data-chart-legend]");
    var canvas = demo.querySelector("[data-price-canvas]");
    var kpiMin = demo.querySelector("[data-kpi-min]");
    var kpiMed = demo.querySelector("[data-kpi-med]");
    var kpiDep = demo.querySelector("[data-kpi-dep]");
    var kpiAlt = demo.querySelector("[data-kpi-alt]");
    var metaCorridor = demo.querySelector("[data-meta-corridor]");
    var metaDate = demo.querySelector("[data-meta-date]");
    var metaCurrency = demo.querySelector("[data-meta-currency]");
    var metaWindow = demo.querySelector("[data-meta-window]");

    var activeRouteKey = "sp-rj";
    var activeChannel = "all";
    var hoverIndex = null;
    var hiddenSeries = {};
    var chartPad = { top: 24, right: 20, bottom: 52, left: 74 };

    function getVisibleSeries(route) {
      return route.series.filter(function (_, idx) {
        return !hiddenSeries[idx];
      });
    }

    function drawChart(route) {
      if (!canvas) return;
      var wrap = canvas.parentElement;
      var width = Math.max(280, wrap.clientWidth);
      var height = Math.max(250, wrap.clientHeight || 280);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";

      var ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      var pad = chartPad;
      var plotW = width - pad.left - pad.right;
      var plotH = height - pad.top - pad.bottom;
      if (plotW <= 40 || plotH <= 40) return;

      var activeSeries = getVisibleSeries(route);
      if (!activeSeries.length) activeSeries = route.series;

      var minVal = Infinity;
      var maxVal = -Infinity;
      activeSeries.forEach(function (s) {
        s.data.forEach(function (v) {
          if (v < minVal) minVal = v;
          if (v > maxVal) maxVal = v;
        });
      });
      minVal = Math.floor((minVal * 0.9) / 10) * 10;
      maxVal = Math.ceil((maxVal * 1.06) / 10) * 10;
      if (maxVal <= minVal) maxVal = minVal + 20;

      var prefix = route.currency === "BRL" ? "R$ " : "CA$ ";

      // Subtle horizontal dashed grid lines & Y tick labels
      var yTicks = 4;
      ctx.font = "11px ui-monospace, Menlo, Consolas, monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (var t = 0; t <= yTicks; t++) {
        var frac = t / yTicks;
        var val = minVal + (maxVal - minVal) * (1 - frac);
        var y = Math.round(pad.top + plotH * frac) + 0.5;
        ctx.strokeStyle = t === yTicks ? "#cbd5e1" : "#e5ebf2";
        ctx.lineWidth = 1;
        ctx.setLineDash(t === yTicks ? [] : [3, 3]);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(pad.left + plotW, y);
        ctx.stroke();

        ctx.fillStyle = "#4b5e76";
        ctx.fillText(prefix + Math.round(val), pad.left - 8, y);
      }
      ctx.setLineDash([]);

      // Y axis vertical hairline
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left + 0.5, pad.top);
      ctx.lineTo(pad.left + 0.5, pad.top + plotH);
      ctx.stroke();

      // X tick labels & tick marks
      var steps = route.windowDays.length;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "11px ui-monospace, Menlo, Consolas, monospace";
      for (var i = 0; i < steps; i++) {
        var x = Math.round(pad.left + (plotW * i) / (steps - 1)) + 0.5;
        ctx.strokeStyle = "#cbd5e1";
        ctx.beginPath();
        ctx.moveTo(x, pad.top + plotH);
        ctx.lineTo(x, pad.top + plotH + 4);
        ctx.stroke();

        ctx.fillStyle = "#4b5e76";
        ctx.fillText(route.windowDays[i], x, pad.top + plotH + 8);
      }

      // Explicit Y-axis label (rotated)
      ctx.save();
      ctx.translate(14, pad.top + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "600 10.5px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillStyle = "#586c85";
      var yLabel = (lang === "pt" ? "Tarifa exibida (" : "Listed fare (") + route.currency + ")";
      ctx.fillText(yLabel, 0, 0);
      ctx.restore();

      // Explicit X-axis label
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.font = "600 10.5px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillStyle = "#586c85";
      var xLabel = lang === "pt"
        ? "Antecedência da compra (dias antes do embarque)"
        : "Advance-purchase window (days before departure)";
      ctx.fillText(xLabel, pad.left + plotW / 2, height - 6);

      // Subtle in-plot "SAMPLE DATA" marker (top-right inside frame)
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.font = "600 9.5px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillStyle = "#7b8fa8";
      ctx.fillText(lang === "pt" ? "DADOS DE EXEMPLO" : "SAMPLE DATA", pad.left + plotW - 2, pad.top - 15);

      // Hover guide line
      if (hoverIndex !== null && hoverIndex >= 0 && hoverIndex < steps) {
        var hx = pad.left + (plotW * hoverIndex) / (steps - 1);
        ctx.strokeStyle = "#64748b";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(hx, pad.top);
        ctx.lineTo(hx, pad.top + plotH);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Series lines + markers
      route.series.forEach(function (s, sIdx) {
        if (hiddenSeries[sIdx]) return;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.setLineDash(s.dash || []);
        ctx.beginPath();
        s.data.forEach(function (v, idx) {
          var sx = pad.left + (plotW * idx) / (steps - 1);
          var sy = pad.top + plotH * (1 - (v - minVal) / (maxVal - minVal));
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        s.data.forEach(function (v, idx) {
          var px = pad.left + (plotW * idx) / (steps - 1);
          var py = pad.top + plotH * (1 - (v - minVal) / (maxVal - minVal));
          ctx.fillStyle = hoverIndex === idx ? s.color : "#ffffff";
          ctx.beginPath();
          ctx.arc(px, py, hoverIndex === idx ? 4.4 : 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 1.75;
          ctx.stroke();
        });
      });

      // Tooltip box inside canvas on hover/tap (clamped to bounds)
      if (hoverIndex !== null && hoverIndex >= 0 && hoverIndex < steps) {
        var tx = pad.left + (plotW * hoverIndex) / (steps - 1);
        var boxW = Math.min(168, width - 20);
        var rows = activeSeries.length;
        var boxH = 26 + rows * 17 + 6;
        var bx = tx + 12 + boxW > width - 8 ? tx - boxW - 12 : tx + 12;
        bx = Math.max(pad.left + 4, Math.min(bx, width - boxW - 4));
        var by = pad.top + 6;

        ctx.fillStyle = "#07111f";
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = "rgba(160, 190, 224, 0.28)";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, boxH - 1);

        ctx.fillStyle = "#3ddc97";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.font = "600 10.5px ui-monospace, Menlo, Consolas, monospace";
        ctx.fillText(route.code + " · " + route.windowDays[hoverIndex], bx + 10, by + 7);

        ctx.font = "11px ui-monospace, Menlo, Consolas, monospace";
        activeSeries.forEach(function (s, idx) {
          var rowY = by + 26 + idx * 17;
          ctx.fillStyle = s.color;
          ctx.fillRect(bx + 10, rowY + 3, 7, 7);
          ctx.fillStyle = "#f0f5fa";
          ctx.fillText(
            localizeOperator(s.name) + ": " + formatMoney(s.data[hoverIndex], route.currency),
            bx + 22,
            rowY
          );
        });
      }
    }

    function renderFareTable(route) {
      if (!tbody) return;
      var filtered = route.fares.filter(function (row) {
        return activeChannel === "all" || row.channel === activeChannel;
      });

      if (fareCountEl) {
        if (lang === "pt") {
          fareCountEl.textContent = filtered.length + " de " + route.fares.length + " saídas · Dados de exemplo";
        } else {
          fareCountEl.textContent = filtered.length + " of " + route.fares.length + " departures · Sample data";
        }
      }

      if (!filtered.length) {
        var emptyText = lang === "pt"
          ? "Nenhuma saída encontrada para este filtro de canal."
          : "No sample departures match this channel filter.";
        tbody.innerHTML = '<tr><td colspan="9" class="table-empty">' + emptyText + "</td></tr>";
        return;
      }

      tbody.innerHTML = filtered.map(function (row) {
        var delta = row.prev > 0 ? Math.round(((row.price - row.prev) / row.prev) * 100) : 0;
        var cls = delta < 0 ? "change-down" : (delta > 0 ? "change-up" : "change-flat");
        var arrow = delta < 0 ? "▼ " : (delta > 0 ? "▲ +" : "— ");
        var deltaTxt = delta === 0 ? "— 0%" : (arrow + (delta < 0 ? delta : delta) + "%");
        var chCls = row.channel === "ota" ? "channel-tag is-ota" : "channel-tag";
        return "<tr>" +
          "<td><strong>" + localizeOperator(row.op) + "</strong></td>" +
          '<td class="mono">' + row.dep + "</td>" +
          "<td>" + row.cls[lang] + "</td>" +
          '<td><span class="' + chCls + '">' + localizeChannel(row.channel) + "</span></td>" +
          '<td class="num muted-num">' + formatMoney(row.prev, route.currency) + "</td>" +
          '<td class="num strong-num">' + formatMoney(row.price, route.currency) + "</td>" +
          '<td class="num ' + cls + '">' + deltaTxt + "</td>" +
          "<td>" + row.avail[lang] + "</td>" +
          '<td class="muted-cell">' + row.updated[lang] + "</td>" +
          "</tr>";
      }).join("");
    }

    function renderLegend(route) {
      if (!legendEl) return;
      legendEl.innerHTML = route.series.map(function (s, idx) {
        var isHidden = !!hiddenSeries[idx];
        var dashStyle = s.dash && s.dash.length
          ? "border-top:2px dashed " + s.color + ";background:transparent;height:0;"
          : "background:" + s.color + ";";
        return '<button type="button" class="legend-item legend-toggle' + (isHidden ? " is-muted" : "") + '" data-series-toggle="' + idx + '" aria-pressed="' + (isHidden ? "false" : "true") + '">' +
          '<span class="legend-swatch" style="' + dashStyle + '"></span>' +
          localizeOperator(s.name) +
          "</button>";
      }).join("");

      legendEl.querySelectorAll("[data-series-toggle]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = Number(btn.getAttribute("data-series-toggle"));
          var visibleCount = route.series.filter(function (_, i) { return !hiddenSeries[i]; }).length;
          if (!hiddenSeries[idx] && visibleCount <= 1) return;
          hiddenSeries[idx] = !hiddenSeries[idx];
          renderLegend(route);
          drawChart(route);
        });
      });
    }

    function renderRoute(key) {
      activeRouteKey = key;
      var route = SAMPLE_ROUTES[key];
      if (!route) return;

      routeBtns.forEach(function (b) {
        var active = b.getAttribute("data-route") === key;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });

      channelBtns.forEach(function (b) {
        var active = b.getAttribute("data-channel-filter") === activeChannel;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });

      // Metadata bar
      if (metaCorridor) metaCorridor.textContent = route.code;
      if (metaDate) metaDate.textContent = route.travelDate[lang];
      if (metaCurrency) metaCurrency.textContent = route.currency;
      if (metaWindow) metaWindow.textContent = route.windowLabel;

      // KPIs
      var prices = route.fares.map(function (f) { return f.price; }).sort(function (a, b) { return a - b; });
      var minPrice = prices[0];
      var medPrice = prices[Math.floor(prices.length / 2)];
      if (kpiMin) kpiMin.textContent = formatMoney(minPrice, route.currency);
      if (kpiMed) kpiMed.textContent = formatMoney(medPrice, route.currency);
      if (kpiDep) kpiDep.textContent = String(route.departures);
      if (kpiAlt) kpiAlt.textContent = String(route.alerts[lang].length);

      // Table
      renderFareTable(route);

      // Alerts
      if (alertsEl) {
        alertsEl.innerHTML = route.alerts[lang].map(function (a) {
          var sevClass = a.sev === "medium" ? " is-medium" : (a.sev === "info" ? " is-info" : "");
          return '<article class="alert-card">' +
            '<div class="alert-card-meta"><span class="alert-severity' + sevClass + '">' + a.tag + '</span><span class="mono">' + a.time + "</span></div>" +
            "<strong>" + a.title + "</strong>" +
            "<p>" + a.desc + "</p>" +
            "</article>";
        }).join("");
      }

      // Legend & chart
      hoverIndex = null;
      renderLegend(route);
      drawChart(route);
    }

    routeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        hiddenSeries = {};
        renderRoute(btn.getAttribute("data-route"));
      });
    });

    channelBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeChannel = btn.getAttribute("data-channel-filter") || "all";
        channelBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderFareTable(SAMPLE_ROUTES[activeRouteKey]);
      });
    });

    function updateHoverFromClientX(clientX) {
      var rect = canvas.getBoundingClientRect();
      var relX = clientX - rect.left;
      var plotW = rect.width - chartPad.left - chartPad.right;
      var route = SAMPLE_ROUTES[activeRouteKey];
      if (!route || plotW <= 0) return;
      var frac = (relX - chartPad.left) / plotW;
      if (frac < -0.05 || frac > 1.05) {
        if (hoverIndex !== null) {
          hoverIndex = null;
          drawChart(route);
        }
        return;
      }
      var idx = Math.max(0, Math.min(route.windowDays.length - 1, Math.round(frac * (route.windowDays.length - 1))));
      if (idx !== hoverIndex) {
        hoverIndex = idx;
        drawChart(route);
      }
    }

    if (canvas) {
      canvas.addEventListener("mousemove", function (e) {
        updateHoverFromClientX(e.clientX);
      });
      canvas.addEventListener("click", function (e) {
        updateHoverFromClientX(e.clientX);
      });
      canvas.addEventListener("mouseleave", function () {
        if (hoverIndex !== null) {
          hoverIndex = null;
          drawChart(SAMPLE_ROUTES[activeRouteKey]);
        }
      });
    }

    renderRoute(activeRouteKey);

    var rTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(rTimer);
      rTimer = window.setTimeout(function () {
        drawChart(SAMPLE_ROUTES[activeRouteKey]);
      }, 120);
    });
  }

  /* ------------------------------------------------------------------------
     6. Time-Saved Calculator (Illustrative Estimate)
     ------------------------------------------------------------------------ */
  function initCalculator() {
    var box = document.querySelector("[data-calc]");
    if (!box) return;

    var routesInput = box.querySelector("[data-calc-routes]");
    var checksInput = box.querySelector("[data-calc-checks]");
    var routesOut = box.querySelector("[data-calc-routes-out]");
    var checksOut = box.querySelector("[data-calc-checks-out]");
    var hoursOut = box.querySelector("[data-calc-hours]");
    var checksMonthOut = box.querySelector("[data-calc-month]");

    function update() {
      var routes = Number(routesInput.value) || 0;
      var checks = Number(checksInput.value) || 0;
      var monthlyChecks = Math.round(routes * checks * 4.33);
      // Illustrative assumption: ~4 min per manual route check across competitors/classes
      var hours = Math.round((monthlyChecks * 4) / 60);
      if (routesOut) routesOut.textContent = String(routes);
      if (checksOut) checksOut.textContent = String(checks);
      if (hoursOut) hoursOut.textContent = hours + (lang === "pt" ? " h/mês" : " hrs/mo");
      if (checksMonthOut) checksMonthOut.textContent = monthlyChecks.toLocaleString(lang === "pt" ? "pt-BR" : "en-CA");
    }

    if (routesInput && checksInput) {
      routesInput.addEventListener("input", update);
      checksInput.addEventListener("input", update);
      update();
    }
  }

  /* ------------------------------------------------------------------------
     7. Contact Form Validation & Submission (Formspree placeholder safe)
     ------------------------------------------------------------------------ */
  function initForms() {
    var forms = document.querySelectorAll("[data-lead-form]");
    var msg = lang === "pt" ? {
      req: "Preencha este campo.",
      email: "Informe um e-mail corporativo válido.",
      summaryErr: "Confira os campos destacados antes de enviar.",
      sending: "Enviando sua solicitação...",
      success: "Recebemos sua solicitação. Retornamos em até 1 dia útil.",
      placeholderNote: "Formulário validado localmente. Para ativar o envio real, troque YOUR_FORM_ID pela sua ID do Formspree no HTML — ou use o e-mail direto abaixo."
    } : {
      req: "This field is required.",
      email: "Enter a valid work email address.",
      summaryErr: "Please review the highlighted fields before submitting.",
      sending: "Sending your request...",
      success: "Request received. Our team will respond within 1 business day.",
      placeholderNote: "Form validated successfully. To enable live delivery, replace YOUR_FORM_ID with your real Formspree ID in the HTML — or use the direct email link below."
    };

    forms.forEach(function (form) {
      var status = form.querySelector("[data-form-status]");
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      function clearFieldError(input) {
        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        var err = form.querySelector('[data-error-for="' + input.id + '"]');
        if (err) err.textContent = "";
      }

      function setFieldError(input, text) {
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");
        var err = form.querySelector('[data-error-for="' + input.id + '"]');
        if (err) err.textContent = text;
      }

      form.querySelectorAll("input, select, textarea").forEach(function (el) {
        el.addEventListener("input", function () { clearFieldError(el); });
        el.addEventListener("change", function () { clearFieldError(el); });
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var valid = true;
        var firstInvalid = null;

        form.querySelectorAll("[required]").forEach(function (el) {
          clearFieldError(el);
          var val = (el.value || "").trim();
          if (!val) {
            setFieldError(el, msg.req);
            valid = false;
            if (!firstInvalid) firstInvalid = el;
          } else if (el.type === "email" && !emailRegex.test(val)) {
            setFieldError(el, msg.email);
            valid = false;
            if (!firstInvalid) firstInvalid = el;
          }
        });

        if (!valid) {
          if (status) {
            status.hidden = false;
            status.className = "form-status is-error";
            status.textContent = msg.summaryErr;
          }
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        var action = form.getAttribute("action") || "";
        if (action.indexOf("YOUR_FORM_ID") !== -1) {
          if (status) {
            status.hidden = false;
            status.className = "form-status is-success";
            status.textContent = msg.placeholderNote;
          }
          return;
        }

        if (status) {
          status.hidden = false;
          status.className = "form-status";
          status.textContent = msg.sending;
        }

        fetch(action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        })
          .then(function (res) {
            if (res.ok) {
              form.reset();
              if (status) {
                status.className = "form-status is-success";
                status.textContent = msg.success;
              }
            } else {
              throw new Error("Submit error");
            }
          })
          .catch(function () {
            if (status) {
              status.className = "form-status is-error";
              status.textContent = msg.summaryErr;
            }
          });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Language Switcher Preference Persistence
     ------------------------------------------------------------------------ */
  function initLanguageSwitcher() {
    var KEY = "aurorascrape-lang";
    var links = document.querySelectorAll(".lang-switch a");
    links.forEach(function (link) {
      link.addEventListener("click", function () {
        var hreflang = (link.getAttribute("hreflang") || "").toLowerCase();
        var href = (link.getAttribute("href") || "").toLowerCase();
        var label = (link.textContent || "").trim().toLowerCase();
        var choice = "";

        if (/^pt(?:-|_|$)/.test(hreflang) || /^pt(?:-|_|$)/.test(label) || href.indexOf("/pt/") !== -1) {
          choice = "pt";
        } else if (/^en(?:-|_|$)/.test(hreflang) || /^en(?:-|_|$)/.test(label) || href.indexOf("/en/") !== -1) {
          choice = "en";
        }

        if (choice) {
          try {
            window.localStorage.setItem(KEY, choice);
          } catch (e) {
            // Ignore storage errors (private mode / restricted context)
          }
        }
      });
    });
  }

  /* Init */
  document.addEventListener("DOMContentLoaded", function () {
    initLanguageSwitcher();
    initMobileMenu();
    initAccordions();
    initTabs();
    initDiagram();
    initDashboardDemo();
    initCalculator();
    initForms();
  });
})();
