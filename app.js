(function () {
  'use strict';

  /* ---------------------------------------------------------------
     Configuración
     --------------------------------------------------------------- */
  var ROOM = 'ppyg-2026-cierre-4k7q';
  var TOPIC = 'ppyg/' + ROOM;
  var DURATION = 10000;
  var BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  var ME = 'c' + Math.random().toString(36).slice(2, 10);
  var isHost = location.hash.replace('#', '').toLowerCase() === 'host';

  var BANCO = [
    {
      s: 'Pozos nuevos',
      q: '¿Cuántos pozos nuevos se perforaron en 2026?',
      o: ['12', '51', '140', '320'],
      k: 1,
      j: [
        'Doce. Eso es lo que se siente en enero.',
        'Cincuenta y uno. Y ninguno se abrió solo.',
        'Ciento cuarenta. Ojalá el año hubiera sido tan generoso.',
        'Trescientos veinte. Ese es el total de pozos activos, no los nuevos.',
      ],
    },
    {
      s: 'Producción diferida',
      q: 'La producción diferida cerró el año en…',
      o: ['5,8 MBD', '18,4 MBD', '34,2 MBD', '54,7 MBD'],
      k: 0,
      j: [
        '5,8 MBD. Venía de 54,7. Una caída de 89%.',
        'Dieciocho. Ni cerca, pero se agradece el optimismo.',
        'Treinta y cuatro. Todavía con margen para bajar.',
        '54,7 es el punto de partida, no el de llegada.',
      ],
    },
    {
      s: 'Crecimiento de producción',
      q: '¿Cuánto creció la producción de crudo?',
      o: ['5 veces', '2 veces', '40%', 'No creció'],
      k: 0,
      j: [
        'Cinco veces: de 8,4 a 42,7 MBD.',
        'Dos veces. Se queda corto, pero se entiende el pesimismo.',
        'Cuarenta por ciento. Falta un poquito.',
        'No creció. Con el año que tuvimos, la duda se justifica.',
      ],
    },
    {
      s: 'Pozos activos',
      q: '¿Cuántos pozos activos hay en el campo?',
      o: ['120', '210', '323', 'Ninguno, están diferidos'],
      k: 2,
      j: [
        'Ciento veinte. Ojalá fuera tan fácil de contar.',
        'Doscientos diez. Cerca, en el sentido amplio de cerca.',
        'Trescientos veintitrés pozos activos. Y 650 en total.',
        'Ninguno. Esa respuesta explica por qué hacemos este quiz.',
      ],
    },
    {
      s: 'Cumplimiento del POA',
      q: '¿Cuál fue el cumplimiento del POA?',
      o: ['62%', '71%', '84%', '100%'],
      k: 2,
      j: [
        'Sesenta y dos. Pesimismo con estilo.',
        'Setenta y uno. Ese número existe, pero no es este.',
        'Ochenta y cuatro por ciento, con 32,8 MBD de promedio.',
        'Cien. El POA no es una meta ideal, es un compromiso.',
      ],
    },
    {
      s: 'Vacaciones',
      q: 'Los períodos de vacaciones del equipo bajaron de 6 a…',
      o: ['1', '3', '5', 'Siguen en 6'],
      k: 1,
      j: [
        'Uno. Eso no son vacaciones, es una tarde.',
        'Tres períodos. Y con cobertura del 100%.',
        'Cinco. Casi, pero el equipo sí se organizó.',
        'Siguen en seis. Esa respuesta explica por qué la pregunta existe.',
      ],
    },
    {
      s: 'ECOR',
      q: '¿Cuál fue el cumplimiento en ECOR?',
      o: ['45%', '68%', '91%', 'No se midió'],
      k: 2,
      j: [
        'Cuarenta y cinco. Eso es una mañana de lunes.',
        'Sesenta y ocho. Respetable, pero no es el número.',
        'Noventa y uno por ciento. Sin correo, sin SAP y sin VPN.',
        'Se midió. Todos los meses.',
      ],
    },
    {
      s: 'Tamaño del equipo',
      q: '¿Cuántas personas sostienen la gerencia?',
      o: ['8', '12', '19', 'Las que aguanten'],
      k: 1,
      j: [
        'Ocho. Se siente así en semana de cierre.',
        'Doce. Diez mujeres, un hombre y un gerente.',
        'Diecinueve es la estructura aprobada. Somos doce.',
        'Esa también sirve, pero el número es doce.',
      ],
    },
    {
      s: 'Meses sin sistemas',
      q: '¿Cuántos meses estuvimos sin SAP, sin correo y sin VPN?',
      o: ['1', '3', '6', 'Seguimos así'],
      k: 2,
      j: [
        'Uno. Un mes de eso se recuerda; seis se sobreviven.',
        'Tres. Se queda corto, aunque suene razonable.',
        'Seis meses. Medio año resolviendo por teléfono.',
        'No. Pero la respuesta tiene mérito.',
      ],
    },
    {
      s: 'Macollas',
      q: '¿Cuántas macollas se incorporaron?',
      o: ['3', '13', '30', 'Ninguna'],
      k: 1,
      j: [
        'Tres. El conteo se quedó corto.',
        'Trece macollas. Nadie las menciona en las reuniones, pero ahí están.',
        'Treinta. Ojalá, pero no.',
        'Ninguna. Y aun así hay 650 pozos en el campo.',
      ],
    },
  ];

  var LETRAS = ['A', 'B', 'C', 'D'];

  /* ---------------------------------------------------------------
     Utilidades
     --------------------------------------------------------------- */
  function $(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function verdictFor(aciertos, total) {
    if (total === 0) return 'Nadie respondió. Eso también es una respuesta.';
    var pct = aciertos / total;
    if (pct === 1) return 'Nadie falló. Voy a fingir que no me sorprende.';
    if (pct >= 0.8) return 'Muy bien. El informe se leyó de verdad.';
    if (pct >= 0.6) return 'Bien. Con algún despiste decorativo.';
    if (pct >= 0.4) return 'Mitad y mitad. Como cualquier cierre de mes.';
    if (pct >= 0.2) return 'Esto explica varias cosas del año.';
    if (pct > 0) return 'Casi nadie. Pero se agradece la intención.';
    return 'Nadie acertó. Qué equipo tan consistente.';
  }

  function setConn(el, state, label) {
    if (!el) return;
    el.setAttribute('data-state', state);
    el.querySelector('.conn__label').textContent = label;
  }

  /* ---------------------------------------------------------------
     Canal en vivo
     --------------------------------------------------------------- */
  function createLink(onMessage, onStatus) {
    var client = null;
    var brokerIndex = 0;
    var everConnected = false;
    var connecting = false;
    var retryTimer = null;

    function schedule(delay) {
      clearTimeout(retryTimer);
      retryTimer = setTimeout(attempt, delay);
    }

    function attempt() {
      if (connecting) return;
      connecting = true;
      var url = BROKERS[brokerIndex % BROKERS.length];
      onStatus(everConnected ? 'reconnecting' : 'connecting');

      var c = mqtt.connect(url, {
        clientId: 'ppyg_' + Math.random().toString(36).slice(2, 10),
        connectTimeout: 7000,
        reconnectPeriod: 0,
        clean: true,
        keepalive: 30,
        protocolVersion: 4,
      });

      var settled = false;
      var guard = setTimeout(function () {
        fail();
      }, 8500);

      function fail() {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        connecting = false;
        try {
          c.end(true);
        } catch (e) {}
        brokerIndex++;
        onStatus('offline');
        schedule(1600);
      }

      c.on('connect', function () {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        connecting = false;
        client = c;
        everConnected = true;
        c.subscribe(TOPIC, { qos: 0 }, function () {});
        onStatus('online');
      });

      c.on('message', function (topic, payload) {
        var msg;
        try {
          msg = JSON.parse(payload.toString());
        } catch (e) {
          return;
        }
        if (!msg || msg.f === ME) return;
        onMessage(msg);
      });

      c.on('error', function () {
        if (!settled) fail();
      });

      c.on('close', function () {
        if (client === c) {
          client = null;
          everConnected = true;
          onStatus('reconnecting');
          brokerIndex++;
          schedule(600);
        }
      });
    }

    attempt();

    return {
      send: function (obj) {
        obj.f = ME;
        if (client && client.connected) client.publish(TOPIC, JSON.stringify(obj), { qos: 0 });
      },
      isOnline: function () {
        return !!(client && client.connected);
      },
    };
  }

  function statusText(state) {
    if (state === 'online') return 'En vivo';
    if (state === 'connecting') return 'Conectando';
    if (state === 'reconnecting') return 'Reconectando';
    return 'Sin conexión';
  }

  /* ---------------------------------------------------------------
     HOST
     --------------------------------------------------------------- */
  function initHost() {
    $('hostView').hidden = false;

    var H = {
      phase: 'lobby',
      order: [],
      pos: -1,
      q: null,
      qid: null,
      qStart: 0,
      qEnd: 0,
      answers: new Map(),
      seen: new Map(),
      results: [],
      maxConnected: 0,
      revealed: false,
      tickGen: 0,
    };

    var link = null;

    function connectedNow() {
      return H.seen.size;
    }

    function send(obj) {
      if (link) link.send(obj);
    }

    function snapshotFor(pid) {
      var base = { t: 's', to: pid };
      if (H.phase === 'q') {
        base.ph = 'q';
        base.qid = H.qid;
        base.i = H.pos + 1;
        base.n = H.order.length;
        base.q = H.q.q;
        base.o = H.q.o;
        base.rem = Math.max(0, H.qEnd - Date.now());
        base.a = H.answers.size;
        base.cn = connectedNow();
      } else if (H.phase === 'r') {
        base.ph = 'r';
        base.qid = H.qid;
        base.r = H.lastReveal;
      } else if (H.phase === 'e') {
        base.ph = 'e';
        base.st = H.summary;
      } else {
        base.ph = 'l';
        base.cn = connectedNow();
      }
      send(base);
    }

    function refreshCounts() {
      var n = connectedNow();
      $('hostCount').textContent = n;
      $('lobbyCount').textContent = n;
      $('connCount').textContent = n;
      var dots = '';
      for (var i = 0; i < n; i++) dots += '<span></span>';
      $('dots').innerHTML = dots;
      if (n > H.maxConnected) H.maxConnected = n;
    }

    function publishPresence() {
      send({ t: 'n', n: connectedNow() });
    }

    link = createLink(
      function (m) {
        if (m.t === 'j' || m.t === 'hb') {
          H.seen.set(m.f, Date.now());
          refreshCounts();
          if (m.t === 'j') {
            snapshotFor(m.f);
            publishPresence();
          }
          return;
        }
        if (m.t === 'a' && H.phase === 'q' && m.qid === H.qid) {
          if (Date.now() > H.qEnd + 1500) return;
          if (!H.answers.has(m.f)) {
            H.answers.set(m.f, m.c);
            updateProgress();
          }
        }
      },
      function (state) {
        setConn($('hostConn'), state, statusText(state));
      }
    );

    function updateProgress() {
      var n = connectedNow();
      var a = H.answers.size;
      $('ansCount').textContent = a;
      $('connCount').textContent = n;
      $('ansBar').style.width = n > 0 ? Math.min(100, (a / n) * 100) + '%' : '0%';
    }

    function showStage(id) {
      ['hostLobby', 'hostQuestion', 'hostReveal', 'hostEnd'].forEach(function (stageId) {
        $(stageId).hidden = stageId !== id;
      });
    }

    function renderQuestion() {
      var q = H.q;
      $('qKicker').textContent = 'Pregunta ' + (H.pos + 1) + ' de ' + H.order.length;
      $('qText').textContent = q.q;
      var html = '';
      for (var i = 0; i < 4; i++) {
        html +=
          '<li class="opt"><span class="opt__letter">' +
          LETRAS[i] +
          '</span><span class="opt__label">' +
          esc(q.o[i]) +
          '</span></li>';
      }
      $('optsList').innerHTML = html;
      updateProgress();
      showStage('hostQuestion');
      startTicker();
    }

    function startTicker() {
      var gen = ++H.tickGen;
      var timerEl = $('timer');
      var barEl = $('timerBar');
      var numEl = $('timerNum');
      var LEN = 326.7;

      function frame() {
        if (gen !== H.tickGen) return;
        if (H.phase !== 'q') {
          timerEl.classList.remove('is-urgent');
          return;
        }
        var rem = Math.max(0, H.qEnd - Date.now());
        var frac = rem / DURATION;
        barEl.style.strokeDashoffset = String(LEN * (1 - frac));
        numEl.textContent = String(Math.ceil(rem / 1000));
        timerEl.classList.toggle('is-urgent', rem <= 3000);

        var all = connectedNow() > 0 && H.answers.size >= connectedNow() && Date.now() - H.qStart > 1400;
        if (rem <= 0 || all) {
          reveal();
          return;
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    var progressTimer = null;

    function startProgressFeed() {
      clearInterval(progressTimer);
      progressTimer = setInterval(function () {
        if (H.phase !== 'q') {
          clearInterval(progressTimer);
          return;
        }
        var rem = Math.max(0, H.qEnd - Date.now());
        send({
          t: 'g',
          qid: H.qid,
          a: H.answers.size,
          n: connectedNow(),
          rem: rem,
        });
        updateProgress();
      }, 900);
    }

    function reveal() {
      if (H.phase !== 'q' || H.revealed) return;
      H.revealed = true;
      clearInterval(progressTimer);
      H.phase = 'r';

      var counts = [0, 0, 0, 0];
      H.answers.forEach(function (c) {
        if (counts[c] !== undefined) counts[c]++;
      });
      var answered = H.answers.size;
      var aciertos = counts[H.q.k];
      var payload = {
        t: 'r',
        qid: H.qid,
        i: H.pos + 1,
        n: H.order.length,
        c: counts,
        k: H.q.k,
        j: H.q.j,
        o: H.q.o,
        q: H.q.q,
        a: answered,
        cn: connectedNow(),
        v: verdictFor(aciertos, answered),
      };
      H.lastReveal = payload;
      send(payload);
      H.results.push({
        s: H.q.s,
        q: H.q.q,
        answered: answered,
        accuracy: answered ? aciertos / answered : 0,
      });
      renderReveal(payload);
    }

    function renderReveal(p) {
      $('verdict').textContent = p.v;
      var html = '';
      for (var i = 0; i < 4; i++) {
        var pct = p.a ? Math.round((p.c[i] / p.a) * 100) : 0;
        var cls = 'opt opt--result' + (i === p.k ? ' opt--correct' : '');
        html +=
          '<li class="' +
          cls +
          '" style="--pct:' +
          pct +
          '%;--i:' +
          i +
          '">' +
          '<span class="opt__fill"></span>' +
          '<span class="opt__letter">' +
          LETRAS[i] +
          '</span>' +
          '<span class="opt__body">' +
          '<span class="opt__label">' +
          esc(p.o[i]) +
          (i === p.k ? '<span class="sr-only"> (respuesta correcta)</span>' : '') +
          '</span>' +
          '<span class="opt__joke">' +
          esc(p.j[i]) +
          '</span>' +
          '</span>' +
          '<span class="opt__count">' +
          p.c[i] +
          '</span>' +
          '</li>';
      }
      $('revealList').innerHTML = html;

      var meta =
        p.a === 0
          ? 'Nadie respondió esta vez'
          : p.a +
            ' de ' +
            p.cn +
            ' respondieron · ' +
            Math.round((p.c[p.k] / p.a) * 100) +
            '% acertó';
      $('revealMeta').textContent = meta;
      $('nextBtn').textContent =
        H.pos + 1 >= H.order.length ? 'Ver el resumen' : 'Siguiente pregunta';
      showStage('hostReveal');
    }

    function nextQuestion() {
      H.pos++;
      if (H.pos >= H.order.length) {
        endQuiz();
        return;
      }
      H.q = BANCO[H.order[H.pos]];
      H.qid = 'q' + H.pos + '-' + Date.now().toString(36);
      H.answers = new Map();
      H.revealed = false;
      H.phase = 'q';
      H.qStart = Date.now();
      H.qEnd = H.qStart + DURATION;
      send({
        t: 'q',
        qid: H.qid,
        i: H.pos + 1,
        n: H.order.length,
        q: H.q.q,
        o: H.q.o,
        d: DURATION,
      });
      renderQuestion();
      startProgressFeed();
    }

    function endQuiz() {
      H.phase = 'e';
      var answered = H.results.filter(function (r) {
        return r.answered > 0;
      });
      var avg = answered.length
        ? Math.round(
            (answered.reduce(function (acc, r) {
              return acc + r.accuracy;
            }, 0) /
              answered.length) *
              100
          )
        : 0;
      var easiest = answered.slice().sort(function (a, b) {
        return b.accuracy - a.accuracy;
      })[0];
      var hardest = answered.slice().sort(function (a, b) {
        return a.accuracy - b.accuracy;
      })[0];

      H.summary = {
        avg: avg,
        easy: easiest ? easiest.s : '—',
        hard: hardest ? hardest.s : '—',
        max: H.maxConnected,
        rounds: H.results.length,
      };
      send({ t: 'e', st: H.summary });

      $('endTitle').textContent =
        avg >= 70
          ? 'El equipo lee el informe. Literalmente.'
          : avg >= 45
            ? 'Se defendieron. Con dignidad.'
            : 'Digamos que el informe está disponible.';
      $('endLede').textContent =
        'Diez preguntas, cuatro opciones y un promedio que no voy a comentar en la reunión de presupuesto.';

      var stats = [
        { v: avg + '%', l: 'Aciertos promedio' },
        { v: easiest ? easiest.s : '—', l: 'La más fácil' },
        { v: hardest ? hardest.s : '—', l: 'La más difícil' },
        { v: String(H.maxConnected), l: 'Conectados en la sala' },
      ];
      $('endStats').innerHTML = stats
        .map(function (s) {
          return (
            '<li class="stat"><p class="stat__value' +
            (s.v.length > 8 ? ' stat__value--text' : '') +
            '">' +
            esc(s.v) +
            '</p><p class="stat__label">' +
            esc(s.l) +
            '</p></li>'
          );
        })
        .join('');
      showStage('hostEnd');
    }

    // Presencia: depurar desconectados y avisar a la sala
    setInterval(function () {
      var now = Date.now();
      var changed = false;
      H.seen.forEach(function (ts, pid) {
        if (now - ts > 9000) {
          H.seen.delete(pid);
          changed = true;
        }
      });
      if (changed) refreshCounts();
      if (H.phase === 'q') updateProgress();
      publishPresence();
    }, 3000);

    // QR y enlace
    var joinUrl = location.origin + location.pathname;
    $('joinUrl').textContent = joinUrl.replace(/^https?:\/\//, '');
    try {
      var qr = qrcode(0, 'M');
      qr.addData(joinUrl);
      qr.make();
      $('qrBox').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    } catch (e) {
      $('qrBox').textContent = '';
    }

    $('copyBtn').addEventListener('click', function () {
      var btn = $('copyBtn');
      function done() {
        btn.textContent = 'Enlace copiado';
        setTimeout(function () {
          btn.textContent = 'Copiar enlace';
        }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(joinUrl).then(done, function () {
          btn.textContent = 'Copia el enlace de la barra';
        });
        return;
      }
      btn.textContent = 'Copia el enlace de la barra';
    });

    $('startBtn').addEventListener('click', function () {
      H.order = shuffle(
        BANCO.map(function (_, i) {
          return i;
        })
      );
      H.pos = -1;
      H.results = [];
      H.maxConnected = 0;
      nextQuestion();
    });

    $('nextBtn').addEventListener('click', function () {
      nextQuestion();
    });

    $('againBtn').addEventListener('click', function () {
      H.phase = 'lobby';
      H.results = [];
      H.answers = new Map();
      send({ t: 'l' });
      showStage('hostLobby');
      refreshCounts();
    });

    refreshCounts();
  }

  /* ---------------------------------------------------------------
     JUGADOR
     --------------------------------------------------------------- */
  function initPlayer() {
    $('playView').hidden = false;

    var P = {
      phase: 'lobby',
      qid: null,
      q: null,
      opts: null,
      correct: null,
      jokes: null,
      choice: null,
      answered: false,
      revealed: false,
      score: 0,
      total: 0,
      endAt: 0,
      tickGen: 0,
    };

    var link = null;

    function send(obj) {
      if (link) link.send(obj);
    }

    function showCard(id) {
      ['pLobby', 'pQuestion', 'pReveal', 'pEnd'].forEach(function (cardId) {
        $(cardId).hidden = cardId !== id;
      });
    }

    function renderQuestion(i, n, q, opts) {
      $('pKicker').textContent = 'Pregunta ' + i + ' de ' + n;
      $('pText').textContent = q;
      var html = '';
      for (var k = 0; k < 4; k++) {
        html +=
          '<button class="poption" type="button" data-choice="' +
          k +
          '" data-testid="button-option-' +
          k +
          '"><span class="opt__letter">' +
          LETRAS[k] +
          '</span><span>' +
          esc(opts[k]) +
          '</span></button>';
      }
      $('pOptions').innerHTML = html;
      $('pState').textContent = 'Toca una opción';
      showCard('pQuestion');

      Array.prototype.forEach.call($('pOptions').querySelectorAll('button'), function (btn) {
        btn.addEventListener('click', function () {
          choose(parseInt(btn.getAttribute('data-choice'), 10));
        });
      });
    }

    function choose(c) {
      if (P.answered || P.phase !== 'q') return;
      P.answered = true;
      P.choice = c;
      var buttons = $('pOptions').querySelectorAll('button');
      Array.prototype.forEach.call(buttons, function (btn) {
        var val = parseInt(btn.getAttribute('data-choice'), 10);
        btn.disabled = true;
        btn.setAttribute('data-state', val === c ? 'selected' : 'muted');
      });
      $('pState').textContent = 'Respuesta guardada. Espera al resto.';
      send({ t: 'a', qid: P.qid, c: c });
    }

    function renderReveal(p) {
      P.revealed = true;
      var correct = p.k;
      var mine = P.choice;
      $('pRevealKicker').textContent = 'Pregunta ' + p.i + ' de ' + p.n;

      if (mine === null || mine === undefined) {
        $('pVerdict').textContent = 'Se te fue el tiempo';
        $('pJoke').textContent =
          'La correcta era «' + p.o[correct] + '». ' + p.j[correct];
      } else if (mine === correct) {
        $('pVerdict').textContent = 'Correcta';
        $('pJoke').textContent = p.j[correct];
        P.score++;
      } else {
        $('pVerdict').textContent = 'No era esa';
        $('pJoke').textContent = p.j[mine];
      }
      if (mine !== null && mine !== undefined) P.total++;

      var totalVotes = 0;
      p.c.forEach(function (v) {
        totalVotes += v;
      });
      $('pDist').innerHTML = p.c
        .map(function (v, idx) {
          var pct = totalVotes ? Math.round((v / totalVotes) * 100) : 0;
          return (
            '<li><span class="pdist__label" style="--pct:' +
            pct +
            '%">' +
            (idx === correct ? '<strong>' : '') +
            esc(p.o[idx]) +
            (idx === correct ? '</strong>' : '') +
            '</span>' +
            '<span class="pdist__num">' +
            v +
            '</span></li>'
          );
        })
        .join('');
      showCard('pReveal');
    }

    link = createLink(
      function (m) {
        if (m.to && m.to !== ME) return;

        if (m.t === 'q') {
          P.phase = 'q';
          P.qid = m.qid;
          P.q = m.q;
          P.opts = m.o;
          P.choice = null;
          P.answered = false;
          P.revealed = false;
          P.endAt = Date.now() + (m.d || DURATION);
          renderQuestion(m.i, m.n, m.q, m.o);
          tickPlayer();
          return;
        }

        if (m.t === 'g' && P.phase === 'q') {
          if (typeof m.rem === 'number' && m.rem > 0) {
            P.endAt = Date.now() + m.rem;
          }
          return;
        }

        if (m.t === 'r') {
          if (P.qid && m.qid && P.qid !== m.qid) return;
          P.phase = 'r';
          P.qid = m.qid;
          renderReveal(m);
          return;
        }

        if (m.t === 'n') {
          $('pLobbyCount').textContent = m.n;
          return;
        }

        if (m.t === 'e') {
          P.phase = 'e';
          var answered = P.total;
          $('pEndTitle').textContent =
            answered === 0
              ? 'No respondiste ninguna'
              : P.score >= Math.ceil(answered * 0.7)
                ? 'Leíste el informe'
                : P.score >= Math.ceil(answered * 0.4)
                  ? 'Aprobaste por poco'
                  : 'El informe te debe una';
          $('pEndScore').textContent = P.score + '/' + answered;
          $('pEndText').textContent =
            answered === 0
              ? 'No pasa nada. En la próxima ronda el tiempo corre igual.'
              : 'Nadie sabe cuántas acertaste. Eso queda entre tú y esta pantalla.';
          showCard('pEnd');
          return;
        }

        if (m.t === 'l') {
          P.phase = 'lobby';
          P.score = 0;
          P.total = 0;
          P.choice = null;
          showCard('pLobby');
          return;
        }

        if (m.t === 's') {
          if (m.ph === 'q') {
            P.phase = 'q';
            P.qid = m.qid;
            P.q = m.q;
            P.opts = m.o;
            P.choice = null;
            P.answered = false;
            P.revealed = false;
            P.endAt = Date.now() + m.rem;
            renderQuestion(m.i, m.n, m.q, m.o);
            tickPlayer();
          } else if (m.ph === 'r' && m.r) {
            P.phase = 'r';
            P.qid = m.r.qid;
            renderReveal(m.r);
          } else if (m.ph === 'e' && m.st) {
            P.phase = 'e';
            $('pEndTitle').textContent = 'Terminamos';
            $('pEndScore').textContent = P.score + '/' + P.total;
            $('pEndText').textContent = 'Gracias por jugar. La próxima vez el informe pesa menos.';
            showCard('pEnd');
          } else if (m.ph === 'l') {
            $('pLobbyCount').textContent = m.cn || 0;
          }
          return;
        }
      },
      function (state) {
        setConn($('playConn'), state, statusText(state));
        if (state === 'online') {
          send({ t: 'j' });
          $('pError').hidden = true;
        }
        if (state === 'offline') {
          $('pError').hidden = false;
          $('pError').textContent =
            'No logramos conectar. Revisa la señal y recarga la página.';
        }
      }
    );

    function tickPlayer() {
      var bar = $('pTimerBar');
      var gen = ++P.tickGen;
      function frame() {
        if (gen !== P.tickGen) return;
        if (P.phase !== 'q') {
          bar.style.transform = 'scaleX(0)';
          return;
        }
        var rem = Math.max(0, P.endAt - Date.now());
        bar.style.transform = 'scaleX(' + rem / DURATION + ')';
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    setInterval(function () {
      send({ t: 'hb' });
    }, 3000);
  }

  if (isHost) {
    initHost();
  } else {
    initPlayer();
  }
})();
