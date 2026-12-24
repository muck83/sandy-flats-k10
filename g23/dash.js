/* Teacher dashboard shell for the Grade 2-3 prototype (g23-teach.html). Hash routes:
     #today                          command centre: classes, students to review, assignments due, recommended actions
     #classes, #class/<code>         class list; class understanding matrix (students x claims)
     #library[/<grade>]              all grades: every concept (lesson) and its practice skills, plus planned concepts and NEXT.md's pending work
     #curriculum[/g/<grade>[/<id>]]  the gear map: a grade as a machine, strands as gear assemblies, concepts as gears, practice
                                     skills as teeth, with a class's or a student's progress (G23Gear, g23/gear.js)
     #curriculum/list                search and assign (inline script in g23-teach.html, G23Lib)
     #live[/<asg>]                   activity during an assignment (activity, never mastery)
     #evidence[/<sid>/<mod>[/<claim>]]  review queue; evidence detail for one student and skill, with teacher overrides
     #assessments[/<asg>]            assess-mode results per claim, targeted repair
     #studio[/<mod>[/<cls>]]         Teaching Studio: starter, groups, resources, mark as taught
     #reports                        every assignment, with links to the report and the live view
   Everything reads G23Store and G23Evidence; status is always shown with a word or symbol as well as colour. */
(function () {
  'use strict';
  var S = G23Store, main = document.getElementById('view'), lib = document.getElementById('lib');
  var BUILT = window.G23_BUILT || [], TOPICS = window.G23_TOPICS || [], NOW = function () { return Date.now(); };
  var MODEN = { adaptive: 'Adaptive', introduce: 'Introduce', practice: 'Practice', assess: 'Assess' };
  var CELL = { secure: ['✓', 'Secure'], dev: ['◐', 'Developing'], support: ['!', 'Support'], na: ['–', 'Not assessed'] };
  var ACT = { working: ['●', 'Working'], idle: ['◌', 'Idle'], finished: ['✓', 'Finished'], notstarted: ['○', 'Not started'] };
  var MISS = { possible: 'Possible', likely: 'Likely', improving: 'Improving', unconfirmed: 'Not supported', rejected: 'Rejected by teacher' };

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function plural(n, w, ws) { return n + ' ' + (n === 1 ? w : (ws || w + 's')); }
  function names(list) { var n = list.map(function (s) { return s.name; }); return n.length <= 2 ? n.join(' and ') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }
  function ago(t) { var d = Math.max(0, NOW() - t), m = Math.round(d / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.round(m / 60); if (h < 24) return h + ' h ago'; var dd = Math.round(h / 24); return dd === 1 ? 'yesterday' : dd + ' days ago'; }
  function when(t) { return new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  function cap(s) { return G23.caption ? G23.caption(s) : String(s || '').split('¦')[0].replace(/\s*~+\s*/g, ' ').trim(); }
  function mod(id) { return G23.mods[id]; }
  function binfo(id) { return BUILT.concat(TOPICS).filter(function (b) { return b.id === id; })[0] || { id: id, title: id, icon: '' }; }
  // practice topics (g23/topics.js): Practice to 100 skills whose lesson is not built yet; `plan` is the planned line they belong to
  function planKey(t) { return t.plan || 'p:' + t.grade + ':' + t.standard; }
  function mods() { return BUILT.filter(function (b) { return mod(b.id); }); }
  function asgs(code) { return S.assignments(code).slice().sort(function (a, b) { return b.at - a.at; }); }
  function studsOf(a) { var C = S.cls(a.cls); return C ? C.students.filter(function (st) { return !a.sids || a.sids.indexOf(st.sid) >= 0; }) : []; }
  function clsOf(sid) { var s = S.student(sid); return s && S.cls(s.cls); }
  function initials(n) { return String(n).split(/[\s-]+/).map(function (p) { return p.charAt(0).toUpperCase(); }).join(''); }
  function simTag(st) { return st.sim ? '<span class="td-simtag" title="Invented history for the demo">sim</span>' : ''; }
  function curCls() { var c = S.cls(S.pref('cls')); return c || S.classes()[0]; }

  /* ---------- evidence ---------- */
  function sessionsFor(sid, m, a) { var l = S.sessions(sid, m); return a ? l.filter(function (p) { return p.asg === a.id || p.mode === 'checkback'; }) : l; }
  function evid(sid, m, a) {
    var MOD = mod(m); if (!MOD) return null;
    var ses = sessionsFor(sid, m, a);
    var E = G23Evidence.compute(MOD, ses, S.retain(sid, m), S.overrides(sid, m));
    if (!E.started) E.category = { key: 'none', label: a ? 'Not started' : 'Not yet assessed' };
    E.ses = ses; E.misClaims = misClaims(E); return E;
  }
  // evidence carried forward: likely or teacher-confirmed needs (and foundational gaps) in the skills that come before this one
  function carried(sid, m) {
    var out = [];
    (binfo(m).after || []).forEach(function (p) {
      if (!mod(p)) return; var E = evid(sid, p); if (!E || !E.started) return;
      var needs = E.mis.filter(function (x) { return x.status === 'likely'; });
      if (needs.length || E.category.key === 'gaps') out.push({ mod: p, info: binfo(p), cat: E.category, needs: needs });
    });
    return out;
  }
  function strictRec(e) { return e.ev === 'independent' || e.ev === 'transfer' || e.ev === 'retention'; }
  // which claims each misconception was seen on: tagged records, or records quoted in the inference's evidence
  function misClaims(E) {
    var out = {};
    E.mis.forEach(function (m) {
      var set = out[m.tag] = {};
      E.records.forEach(function (e) {
        if (!e.claim || G23Evidence.right(e)) return;
        var tagged = (e.mis || []).indexOf(m.tag) >= 0, quoted = e.q && m.evidence.some(function (l) { return l.indexOf(e.q.slice(0, 40)) === 0; });
        if (tagged || quoted) set[e.claim] = (set[e.claim] || 0) + 1;
      });
    });
    return out;
  }
  function openMis(E) { return E.mis.filter(function (m) { return m.status === 'likely' || m.status === 'possible'; }); }
  function cellOf(E, claim) {
    if (!E) return 'na';
    var c = E.claims.filter(function (x) { return x.id === claim; })[0];
    if (!c || c.status === 'unassessed') return 'na';
    var flagged = E.mis.some(function (m) { return m.status === 'likely' && E.misClaims[m.tag] && E.misClaims[m.tag][claim]; });
    // secure needs independent evidence on the claim (compute never counts revealed answers) and enough independent work
    // overall (3+ independent, transfer or check-back answers) so one lucky answer is not called secure
    if (c.status === 'demonstrated') return flagged || E.records.filter(strictRec).length < 3 ? 'dev' : 'secure';
    if (c.status === 'notyet' || flagged) return 'support';
    return 'dev';
  }
  function cellHtml(k, extra) { return '<span class="td-cell c-' + k + '"><i aria-hidden="true">' + CELL[k][0] + '</i> ' + CELL[k][1] + (extra || '') + '</span>'; }
  function misBadge(m) {
    var k = m.confirmed ? 'confirmed' : m.status, t = m.confirmed ? 'Confirmed by teacher' : MISS[m.status] || m.status;
    var sym = { likely: '●', possible: '○', improving: '↗', confirmed: '✔', rejected: '✕', unconfirmed: '·' }[k] || '·';
    return '<span class="td-mis m-' + k + '"><i aria-hidden="true">' + sym + '</i> ' + esc(t) + '</span>';
  }
  function catBadge(c) {
    var sym = { secure: '✓', dev: '◐', gaps: '!', none: '–' }[c.key] || '';
    return '<span class="td-cat k-' + c.key + '"><i aria-hidden="true">' + sym + '</i> ' + esc(c.label) + '</span>';
  }
  function loadWarmups() { mods().forEach(function (b) { var W = mod(b.id).warmups || {}; Object.keys(W).forEach(function (k) { if (!G23Warmups[k]) G23Warmups[k] = W[k]; }); }); }

  /* activity in an assignment (from timestamps only) */
  function activity(st, a) {
    var ses = S.sessions(st.sid, a.module).filter(function (p) { return p.asg === a.id; });
    var started = ses.filter(function (p) { return p.started; });
    if (!started.length) return { key: 'notstarted', ses: ses, last: 0, n: 0 };
    var last = 0, n = 0;
    started.forEach(function (p) { last = Math.max(last, p.startedAt || 0); Object.keys(p.ev || {}).forEach(function (k) { n++; last = Math.max(last, p.ev[k].at || 0); }); });
    var key = started.some(function (p) { return p.done; }) ? 'finished' : NOW() - last < 120000 ? 'working' : 'idle';
    return { key: key, ses: started, last: last, n: n, active: started.reduce(function (s, p) { return s + (p.active || 0); }, 0) / 60000, timeUp: started.some(function (p) { return p.timeUp; }) };
  }
  // the same error tag twice or more in this assignment
  function repeated(act, MOD) {
    var cnt = {};
    act.ses.forEach(function (p) {
      Object.keys(p.ev || {}).forEach(function (k) { var e = p.ev[k]; if (G23Evidence.right(e)) return; (e.mis || []).forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); });
      Object.keys(p.mis || {}).forEach(function (t) { var n = (p.mis[t].evidence || []).filter(function (l) { return /→/.test(l) && !/^(Follow-up|Right on)/.test(l); }).length; cnt[t] = Math.max(cnt[t] || 0, n); });
    });
    return Object.keys(cnt).filter(function (t) { return t !== 'slip' && cnt[t] >= 2; }).map(function (t) { var d = (MOD.misconceptions || {})[t] || {}; return { tag: t, n: cnt[t], label: d.label || t }; });
  }

  /* ---------- class summaries ---------- */
  function asgRows(a) {
    return studsOf(a).map(function (st) { return { st: st, E: evid(st.sid, a.module, a), act: activity(st, a) }; });
  }
  function needsSupport(r) { return r.E && r.E.started && (r.E.category.key === 'gaps' || r.E.mis.some(function (m) { return m.status === 'likely'; })); }
  function needList(rows) {
    var needs = {};
    rows.forEach(function (r) { if (!r.E) return; r.E.mis.forEach(function (m) { if (m.status !== 'likely' && m.status !== 'possible') return; (needs[m.tag] = needs[m.tag] || { m: m, who: [] }).who.push({ st: r.st, m: m }); }); });
    return Object.keys(needs).map(function (k) { var n = needs[k]; n.likely = n.who.filter(function (w) { return w.m.status === 'likely'; }); return n; })
      .sort(function (a, b) { return b.likely.length - a.likely.length || b.who.length - a.who.length; });
  }
  function mixText(n) { var l = n.likely.length, p = n.who.length - l; return [l ? l + ' likely' : '', p ? p + ' possible' : ''].filter(Boolean).join(', '); }
  // a short, concrete evidence line for a shared need: "2 students answered 243 for 2 hundreds, 14 tens and 3 ones"
  function evidenceLine(n) {
    var seen = {};
    n.who.forEach(function (w) { (w.m.evidence || []).forEach(function (l) { if (/^(Follow-up|Right on)/.test(l)) return; var k = l.replace(/\s*\(.*\)\s*$/, ''); (seen[k] = seen[k] || []).indexOf(w.st.name) < 0 && seen[k].push(w.st.name); }); });
    var keys = Object.keys(seen).sort(function (a, b) { return seen[b].length - seen[a].length; });
    if (!keys.length) return '';
    var k = keys[0], who = seen[k], mm = k.match(/^(?:Transfer: )?(.*?)\s*→\s*(?:answered|built|chose)?\s*(.*)$/);
    var q = mm ? mm[1].replace(/^What is (.*)\?$/, '$1').replace(/\. What number is it\?$/, '').replace(/\?$/, '') : k, ans = mm ? mm[2] : '';
    if (who.length > 1) return who.length + ' students gave ' + ans + ' for ' + q;
    return who[0] + ' gave ' + ans + ' for ' + q + (keys.length > 1 ? ' (and ' + plural(keys.length - 1, 'more piece') + ' of evidence)' : '');
  }

  /* ---------- recommended actions ---------- */
  function recommendations() {
    var out = [];
    S.classes().forEach(function (C) {
      asgs(C.code).filter(function (a) { return NOW() - a.at < 21 * 864e5 && mod(a.module); }).forEach(function (a, ai) {
        var MOD = mod(a.module), rows = asgRows(a), nl = needList(rows), info = binfo(a.module);
        nl.forEach(function (n, i) {
          var W = n.m.warmup && G23Warmups[n.m.warmup];
          if (W && n.likely.length && i === 0) out.push({ key: 'warm|' + a.id + '|' + n.m.tag, pri: 1, cls: C, kind: 'Warm-up',
            title: 'Run a 5-minute warm-up: “' + W.title + '”',
            reason: plural(n.who.length, 'student') + ' in ' + C.name + ' show this need (' + mixText(n) + '): ' + n.m.label.toLowerCase() + '.',
            ev: evidenceLine(n), who: n.who.map(function (w) { return w.st; }),
            acts: [{ label: '▶ Open the warm-up', href: 'g23-warmup.html?w=' + encodeURIComponent(n.m.warmup) + '&m=' + a.module + '&n=' + n.who.length, primary: true }, { label: 'Open evidence', href: '#evidence/' + n.who[0].st.sid + '/' + a.module }] });
          if (n.likely.length && a.mode !== 'assess') out.push({ key: 'follow|' + a.id + '|' + n.m.tag, pri: 2, cls: C, kind: 'Follow-up',
            title: 'Assign an 8-minute follow-up to ' + names(n.likely.map(function (w) { return w.st; })),
            reason: 'Their follow-up answers point to the same need: ' + n.m.label.toLowerCase() + '.', ev: evidenceLine({ who: n.likely }), who: n.likely.map(function (w) { return w.st; }),
            acts: [{ label: 'Assign follow-up', primary: true, assign: { cls: C.code, module: a.module, mode: 'adaptive', minutes: 8, sids: n.likely.map(function (w) { return w.st.sid; }), title: info.title + ' (follow-up)' } }, { label: 'Adjust first', prefill: { cls: C.code, module: a.module, mode: 'adaptive', minutes: 8, sids: n.likely.map(function (w) { return w.st.sid; }), title: info.title + ' (follow-up)', reason: 'Follow-up for ' + n.m.label.toLowerCase() } }] });
          n.who.filter(function (w) { return w.m.status === 'possible'; }).forEach(function (w) {
            if (a.mode === 'assess') return;
            var probe = (MOD.probes || {})[n.m.tag];
            out.push({ key: 'probe|' + a.id + '|' + w.st.sid + '|' + n.m.tag, pri: 3, cls: C, kind: 'Check thinking',
              title: 'Check ' + w.st.name + '’s thinking before teaching',
              reason: 'One wrong answer suggests “' + n.m.label.toLowerCase() + '”, but it has not been followed up yet.' + (probe ? ' A one-question probe is ready.' : ''),
              ev: (w.m.evidence || [])[0] || '', who: [w.st],
              acts: [{ label: 'Open evidence and probe', href: '#evidence/' + w.st.sid + '/' + a.module, primary: true }] });
          });
        });
        if (a.mode === 'assess') {
          var gaps = rows.filter(function (r) { return r.E && r.E.started && r.E.category.key !== 'secure'; });
          if (gaps.length) out.push({ key: 'repair|' + a.id, pri: 2, cls: C, kind: 'Assessment',
            title: 'Plan targeted repair after “' + (a.title || info.title) + '”', reason: plural(gaps.length, 'student') + ' showed gaps on at least one claim.', ev: nl.length ? evidenceLine(nl[0]) : '', who: gaps.map(function (r) { return r.st; }),
            acts: [{ label: 'Open assessment', href: '#assessments/' + a.id, primary: true }] });
        }
        // a struggle here that may come from an earlier skill
        var back = {};
        rows.forEach(function (r) { if (!r.E || !r.E.started || r.E.category.key === 'secure') return; carried(r.st.sid, a.module).forEach(function (c) { c.needs.forEach(function (x) { var k = c.mod + '|' + x.tag; (back[k] = back[k] || { c: c, x: x, who: [] }).who.push(r.st); }); }); });
        Object.keys(back).forEach(function (k) { var b = back[k];
          out.push({ key: 'back|' + a.id + '|' + k, pri: 3, cls: C, kind: 'Earlier skill',
            title: 'Check “' + b.c.info.title + '” for ' + names(b.who),
            reason: 'They are still developing on ' + info.title.toLowerCase() + ', and their earlier work shows “' + b.x.label.toLowerCase() + '”. That gap may be the real reason.',
            ev: (b.x.evidence || [])[0] || '', who: b.who,
            acts: [{ label: 'Open earlier evidence', href: '#evidence/' + b.who[0].sid + '/' + b.c.mod, primary: true }, { label: 'Assign the earlier skill', prefill: { cls: C.code, module: b.c.mod, mode: 'adaptive', minutes: 8, sids: b.who.map(function (w) { return w.sid; }), title: b.c.info.title + ' (refresh)', reason: 'Earlier gap: ' + b.x.label.toLowerCase() } }] });
        });
        var secure = rows.filter(function (r) { return r.E && r.E.category.key === 'secure'; }), nx = info.next && mod(info.next) && binfo(info.next);
        if (secure.length && nx && a.mode !== 'assess') out.push({ key: 'extend|' + a.id, pri: 4, cls: C, kind: 'Extend',
          title: 'Extend ' + names(secure.map(function (r) { return r.st; })) + ' to “' + nx.title + '”',
          reason: 'Secure on ' + info.title.toLowerCase() + ': shown independently and in new kinds of problems.', ev: '', who: secure.map(function (r) { return r.st; }),
          acts: [{ label: 'Assign ' + nx.title, primary: true, assign: { cls: C.code, module: nx.id, mode: 'adaptive', minutes: 15, sids: secure.map(function (r) { return r.st.sid; }), title: nx.title } }] });
        var notS = rows.filter(function (r) { return r.act.key === 'notstarted'; });
        if (notS.length && ai === 0) out.push({ key: 'start|' + a.id, pri: 5, cls: C, kind: 'Not started',
          title: plural(notS.length, 'student') + ' have not started “' + (a.title || info.title) + '”', reason: 'Assigned ' + ago(a.at) + '.', ev: names(notS.map(function (r) { return r.st; })), who: notS.map(function (r) { return r.st; }),
          acts: [{ label: 'Open live view', href: '#live/' + a.id, primary: true }] });
      });
    });
    var st = S.actionStates();
    out.forEach(function (r) { var x = st[r.key]; r.hidden = x && (x.dismissed || (x.snooze && x.snooze > NOW())); r.state = x; });
    return out.sort(function (a, b) { return a.pri - b.pri; });
  }

  /* ---------- shell ---------- */
  var routes = {};
  function setNav(k) { $$('.td-nav a').forEach(function (a) { if (a.dataset.nav === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  function go() {
    var h = decodeURIComponent(location.hash.replace(/^#/, '')) || 'today', parts = h.split('/'), r = parts[0];
    if (r === 'class') r = 'classes';
    if (r === 'reports') r = 'reports';
    var fn = routes[parts[0]] || routes.today;
    document.body.classList.remove('td-proj');
    var isList = parts[0] === 'curriculum' && parts[1] === 'list';
    lib.hidden = !isList; main.hidden = isList;
    setNav(parts[0] === 'reports' ? 'classes' : parts[0] === 'class' ? 'classes' : routes[parts[0]] ? parts[0] : 'today');
    if (!isList) { main.innerHTML = ''; fn.apply(null, parts.slice(1)); }
    var t = $('h1', isList ? lib : main); document.title = (t ? t.textContent + ' · ' : '') + 'Teacher · Sandy Flats Maths';
  }
  function head(kicker, title, sub, right) {
    return '<header class="td-head"><div><div class="td-kicker">' + kicker + '</div><h1>' + title + '</h1>' + (sub ? '<p class="td-sub">' + sub + '</p>' : '') + '</div>' + (right ? '<div class="td-head-r">' + right + '</div>' : '') + '</header>';
  }
  function classPicker(code, id) { return '<label class="td-pick">Class <select id="' + (id || 'clsSel') + '">' + S.classes().map(function (c) { return '<option value="' + c.code + '"' + (c.code === code ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></label>'; }
  function doAssign(spec, btn) { var a = S.assign(spec); if (btn) { btn.disabled = true; btn.textContent = '✓ Assigned'; } return a; }
  function toCurriculum(pre) { location.hash = '#curriculum/list'; setTimeout(function () { G23Lib.openAssign(pre); }, 0); }

  /* ---------- Today ---------- */
  routes.today = function () {
    var hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    var classes = S.classes(), recs = recommendations(), shown = recs.filter(function (r) { return !r.hidden; }), hidden = recs.length - shown.length;
    var review = {}, due = [];
    classes.forEach(function (C) {
      asgs(C.code).forEach(function (a, i) {
        if (!mod(a.module)) return;
        var rows = asgRows(a);
        if (i < 2) rows.forEach(function (r) { if (r.E && openMis(r.E).length) review[r.st.sid] = r.st; });
        var outN = rows.filter(function (r) { return r.act.key !== 'finished'; }).length;
        if (NOW() - a.at < 7 * 864e5 && outN) due.push({ a: a, C: C, out: outN, n: rows.length });
      });
    });
    var rv = Object.keys(review).map(function (k) { return review[k]; });
    var h = head(new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }), greet + ', Demo Teacher', 'Here is what needs you today. Everything below comes from students’ own work; nothing is marked secure without independent evidence.',
      '<a class="td-btn primary" href="#curriculum">+ Assign a skill</a>');
    h += '<div class="td-stats">' +
      '<a class="td-stat" href="#classes"><span>Classes today</span><b>' + classes.length + '</b><small>' + classes.map(function (c) { return esc(c.name); }).join(' · ') + '</small></a>' +
      '<a class="td-stat" href="#evidence"><span>Students to review</span><b>' + rv.length + '</b><small>' + (rv.length ? esc(names(rv.slice(0, 4))) + (rv.length > 4 ? ' and others' : '') : 'No open inferences') + '</small></a>' +
      '<a class="td-stat" href="#reports"><span>Assignments due</span><b>' + due.length + '</b><small>' + (due.length ? due.slice(0, 2).map(function (d) { return esc(d.a.title || d.a.module) + ': ' + d.out + ' of ' + d.n + ' still open'; }).join('<br>') : 'Nothing outstanding') + '</small></a></div>';
    h += '<div class="td-cols"><section class="td-panel"><div class="td-panel-h"><h2>Recommended actions</h2>' + (hidden ? '<button type="button" class="td-linkbtn" id="showHidden">Show ' + plural(hidden, 'dismissed or snoozed action') + '</button>' : '') + '</div><div id="recs"></div></section>' +
      '<section class="td-panel td-narrow"><div class="td-panel-h"><h2>Your classes</h2></div><div id="mycls"></div></section></div>';
    main.innerHTML = h;
    // classes
    $('#mycls').innerHTML = classes.map(function (C) {
      var a = asgs(C.code).filter(function (x) { return mod(x.module); })[0], rows = a ? asgRows(a) : [], sub = rows.filter(function (r) { return r.act.key === 'finished'; }).length, ns = rows.filter(needsSupport).length;
      return '<div class="td-clscard"><div class="td-clscard-h"><a href="#class/' + C.code + '"><b>' + esc(C.name) + '</b></a><small>' + C.code + ' · ' + plural(C.students.length, 'student') + '</small></div>' +
        (a ? '<p class="td-clsasg">' + esc(binfo(a.module).icon) + ' ' + esc(a.title || a.module) + ' <small>· ' + MODEN[a.mode] + ' · ' + ago(a.at) + '</small></p>' +
          '<div class="td-clsnums"><span><b>' + sub + '/' + rows.length + '</b> submitted</span><span class="' + (ns ? 'td-warn' : '') + '"><b>' + (ns ? '! ' : '') + ns + '</b> need support</span></div>' : '<p class="td-sub">Nothing assigned yet.</p>') +
        '<div class="td-actrow"><a class="td-btn sm" href="#class/' + C.code + '">Understanding</a>' + (a ? '<a class="td-btn sm ghost" href="#live/' + a.id + '">Live</a><a class="td-btn sm ghost" href="g23-report.html?a=' + a.id + '">Report</a>' : '') + '</div></div>';
    }).join('');
    paintRecs(recs, false);
    if ($('#showHidden')) $('#showHidden').onclick = function () { paintRecs(recs, true); this.remove(); };
  };
  function paintRecs(recs, all) {
    var box = $('#recs'), list = recs.filter(function (r) { return all || !r.hidden; });
    if (!list.length) { box.innerHTML = '<p class="td-empty">No actions waiting. New recommendations appear as students work.</p>'; return; }
    box.innerHTML = '';
    list.forEach(function (r) {
      var d = document.createElement('article'); d.className = 'td-rec' + (r.hidden ? ' is-hidden' : '');
      d.innerHTML = '<div class="td-rec-top"><span class="td-tag">' + esc(r.kind) + '</span><span class="td-rec-cls">' + esc(r.cls.name) + '</span>' + (r.hidden ? '<span class="td-rec-cls">' + (r.state.dismissed ? 'Dismissed' : 'Snoozed until ' + when(r.state.snooze)) + '</span>' : '') + '</div>' +
        '<h3>' + esc(r.title) + '</h3><p class="td-rec-why"><b>Why:</b> ' + esc(r.reason) + '</p>' + (r.ev ? '<p class="td-rec-ev"><b>Evidence:</b> ' + esc(r.ev) + '</p>' : '') +
        '<div class="td-actrow"></div>';
      var row = $('.td-actrow', d);
      r.acts.forEach(function (x) {
        var b;
        if (x.href) { b = document.createElement('a'); b.href = x.href; }
        else { b = document.createElement('button'); b.type = 'button'; b.onclick = function () { if (x.assign) { var a = doAssign(x.assign, b); var lk = document.createElement('a'); lk.href = 'g23-report.html?a=' + a.id; lk.className = 'td-linkbtn'; lk.textContent = 'Open the report'; b.after(lk); } else if (x.prefill) toCurriculum(x.prefill); }; }
        b.className = 'td-btn sm' + (x.primary ? ' primary' : ' ghost'); b.textContent = x.label; row.appendChild(b);
      });
      var sp = document.createElement('span'); sp.className = 'td-spacer'; row.appendChild(sp);
      if (r.hidden) { var rs = document.createElement('button'); rs.type = 'button'; rs.className = 'td-linkbtn'; rs.textContent = 'Restore'; rs.onclick = function () { S.setActionState(r.key, null); go(); }; row.appendChild(rs); }
      else {
        var sn = document.createElement('button'); sn.type = 'button'; sn.className = 'td-linkbtn'; sn.textContent = 'Snooze 1 day'; sn.onclick = function () { S.setActionState(r.key, { snooze: NOW() + 864e5, at: NOW() }); go(); };
        var di = document.createElement('button'); di.type = 'button'; di.className = 'td-linkbtn'; di.textContent = 'Dismiss'; di.onclick = function () { S.setActionState(r.key, { dismissed: NOW() }); go(); };
        row.appendChild(sn); row.appendChild(di);
      }
      box.appendChild(d);
    });
  }

  /* ---------- Classes and the understanding matrix ---------- */
  routes.classes = function () {
    var h = head('Classes', 'Your classes', 'Open a class to see what each student understands, claim by claim.');
    h += '<div class="td-grid2">' + S.classes().map(function (C) {
      var as = asgs(C.code);
      return '<a class="td-panel td-clslink" href="#class/' + C.code + '"><h2>' + esc(C.name) + '</h2><p class="td-sub">Code ' + C.code + ' · Grade ' + C.grade + ' · ' + plural(C.students.length, 'student') + ' (' + C.students.filter(function (s) { return s.sim; }).length + ' simulated)</p><p class="td-pics">' + C.students.map(function (s) { return '<span title="' + esc(s.name) + '">' + s.pic + '</span>'; }).join('') + '</p><p class="td-sub">' + plural(as.length, 'assignment') + (as[0] ? ' · latest: ' + esc(as[0].title || as[0].module) : '') + '</p></a>';
    }).join('') + '</div>';
    h += '<p><a class="td-linkbtn" href="#reports">All assignments and reports →</a></p>';
    main.innerHTML = h;
  };
  // Practice to 100 (g23-practice.html): one grid per module, students x skills, each cell the current score (best and
  // counts in its tooltip), then whiteboard views and the most frequent slip across the module's skills.
  // A practice score is practice, not mastery: it never changes the understanding matrix above.
  function practicePanel(C) {
    var all = (window.G23_PRACTICE || []).filter(function (p) { return !p.grade || p.grade === C.grade; }), mods = [];
    all.forEach(function (p) { if (mods.indexOf(p.module) < 0) mods.push(p.module); });
    var idle = 0, html = mods.map(function (m) {
      if (!all.some(function (p) { return p.module === m && C.students.some(function (st) { return S.practice && S.practice(st.sid, p.id); }); })) { idle++; return ''; }
      var MOD = mod(m), info = binfo(m), skills = all.filter(function (p) { return p.module === m; }).sort(function (x, y) { return (x.order || 0) - (y.order || 0); });
      var any = false;
      var body = C.students.map(function (st) {
        var tags = {}, boards = 0, dueN = 0, stuckN = 0, cells = skills.map(function (p) {
          var r = S.practice && S.practice(st.sid, p.id); if (!r) return '<td class="td-prc none" title="' + esc(p.title) + ': not started">–</td>';
          any = true; boards += r.boards || 0; Object.keys(r.tags || {}).forEach(function (t) { if (t !== 'slip') tags[t] = (tags[t] || 0) + r.tags[t]; });
          var k = r.score >= 100 ? 'gold' : r.score >= 70 ? 'hi' : r.score >= 40 ? 'mid' : 'lo', stuck = !!r.stuckAt, due = r.rv && r.rv.due <= NOW();
          if (due) dueN++; if (stuck) stuckN++;
          return '<td class="td-prc ' + k + (stuck ? ' stuck' : '') + '" title="' + esc(p.title + ': score ' + r.score + ', best ' + r.best + ', ' + r.answered + ' questions, ' + (r.answered ? Math.round(100 * r.right / r.answered) : 0) + '% right, ' + Math.max(1, Math.round((r.ms || 0) / 60000)) + ' min' + (stuck ? '. Stuck: 8 answers without a new high; offered an earlier skill' : '') + (due ? '. Review due' : '') + (r.rv && r.rv.misses ? '. Review misses: ' + r.rv.misses : '')) + '">' + (stuck ? '⚠ ' : '') + (r.score >= 100 ? '🏅' : r.score) + (due ? '<sup>🔁</sup>' : '') + '</td>';
        }).join('');
        var top = Object.keys(tags).sort(function (x, y) { return tags[y] - tags[x]; })[0];
        var lab = top ? ((MOD && MOD.misconceptions && MOD.misconceptions[top] && MOD.misconceptions[top].label) || top.replace(/-/g, ' ')) + ' (' + tags[top] + ')' : '';
        return '<tr><th scope="row">' + st.pic + ' ' + esc(st.name) + '</th>' + cells + '<td class="td-prn">' + (boards || '') + '</td><td class="td-prslip">' + esc(lab) + '</td></tr>';
      }).join('');
      return '<section class="td-panel"><div class="td-panel-h"><h2>🎯 Practice to 100: ' + esc(info.title) + '</h2><a class="td-linkbtn" href="g23-practice.html?mod=' + m + '" target="_blank" rel="noopener">See the skills ↗</a></div>' +
        '<p class="td-sub">' + skills.length + ' skills, each with endless questions. A score rises with right answers and drops after mistakes; after two misses in a row a whiteboard example plays. Scores show practice, not mastery, and never change the matrix above. Hover a score for details.' + (any ? '' : ' Nobody has started yet: students find it on their home page.') + '</p>' +
        '<div class="td-matrix-wrap"><table class="td-prgrid"><thead><tr><th scope="col">Student</th>' + skills.map(function (p, i) { return '<th scope="col" title="' + esc(p.title + (p.blurb ? ': ' + p.blurb : '')) + '"><span class="td-prsk">' + (i + 1) + '</span><small>' + esc(p.title) + '</small></th>'; }).join('') + '<th scope="col" title="Whiteboard examples watched">📋</th><th scope="col">Most frequent slip</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
        '<p class="td-sub td-prkey"><span class="td-prc lo">0–39</span> <span class="td-prc mid">40–69</span> <span class="td-prc hi">70–99</span> <span class="td-prc gold">🏅 100</span> · ⚠ stuck (8 answers without a new high; an earlier skill was offered) · 🔁 review due (skills come back after 1, 3, 7, 14 and 30 days)</p></section>';
    }).join('');
    return html + (mods.length ? '<section class="td-panel"><div class="td-panel-h"><h2>🎯 Practice to 100: Grade ' + esc(C.grade) + '</h2><a class="td-linkbtn" href="g23-practice.html?preview=1&grade=' + esc(C.grade) + '" target="_blank" rel="noopener">See every skill ↗</a></div><p class="td-sub">' + plural(all.length, 'skill') + ' in ' + plural(mods.length, 'topic') + '. ' + (idle === mods.length ? 'Nobody has started yet: students find them on their home page.' : idle ? plural(idle, 'topic') + ' not started by anyone ' + (idle === 1 ? 'is' : 'are') + ' not shown.' : '') + '</p></section>' : '');
  }
  routes['class'] = function (code) {
    var C = S.cls(code); if (!C) { location.hash = '#classes'; return; }
    S.pref('cls', C.code);
    var as = asgs(C.code), latest = as.filter(function (a) { return mod(a.module); })[0];
    var mf = S.pref('mf.' + C.code) || (latest ? latest.module : 'all');
    var cols = [];
    mods().forEach(function (b) { if (mf !== 'all' && mf !== b.id) return; Object.keys(mod(b.id).claims || {}).forEach(function (id) { cols.push({ mod: b.id, id: id, text: mod(b.id).claims[id], icon: b.icon }); }); });
    var E = {}; C.students.forEach(function (st) { E[st.sid] = {}; mods().forEach(function (b) { if (mf === 'all' || mf === b.id) E[st.sid][b.id] = evid(st.sid, b.id); }); });
    var grid = C.students.map(function (st) { return cols.map(function (c) { return cellOf(E[st.sid][c.mod], c.id); }); });
    var h = head('Class · ' + esc(C.code), esc(C.name) + ': understanding', 'Each cell is one claim, from all of the student’s work on that skill. Secure needs independent evidence; revealed answers never count. Select a cell to see the evidence.',
      classPicker(C.code));
    h += '<div class="td-toolbar"><label class="td-pick">Skill <select id="mf"><option value="all"' + (mf === 'all' ? ' selected' : '') + '>All built skills</option>' + mods().map(function (b) { return '<option value="' + b.id + '"' + (mf === b.id ? ' selected' : '') + '>' + esc(b.icon + ' ' + b.title) + '</option>'; }).join('') + '</select></label>' +
      '<span class="td-spacer"></span><span id="selN" class="td-sub" aria-live="polite">0 selected</span><button type="button" class="td-btn sm primary" id="asel" disabled>Assign selected</button><button type="button" class="td-btn sm ghost" id="csv">Export CSV</button></div>' +
      '<div class="td-legrow"><span class="td-legend" aria-label="Key">' + ['secure', 'dev', 'support', 'na'].map(function (k) { return cellHtml(k); }).join('') + '</span><span class="td-sub">Tip: select a column heading to tick everyone who needs support on that claim.</span></div>';
    h += '<div class="td-matrix-wrap"><table class="td-matrix"><thead><tr><th class="td-fz td-fz0"><input type="checkbox" id="selAll" aria-label="Select all students"></th><th class="td-fz td-fz1">Student</th>' +
      cols.map(function (c, i) { var n = grid.filter(function (r) { return r[i] === 'support'; }).length; return '<th class="td-colh"><button type="button" data-col="' + i + '" title="' + esc(c.text) + (n ? ' · select the ' + n + ' who need support' : '') + '">' + (mf === 'all' ? '<span class="td-colmod">' + esc(c.icon) + ' ' + esc(binfo(c.mod).title.split(/[:,]/)[0]) + '</span>' : '') + '<span class="td-colt">' + esc(c.text) + '</span><span class="td-colsel">' + (n ? '! ' + n + ' need support · select' : 'none need support') + '</span></button></th>'; }).join('') + '</tr></thead><tbody>' +
      C.students.map(function (st, r) {
        return '<tr><td class="td-fz td-fz0"><input type="checkbox" class="sel" value="' + st.sid + '" aria-label="Select ' + esc(st.name) + '"></td><th class="td-fz td-fz1" scope="row"><span class="td-pic">' + st.pic + '</span> ' + esc(st.name) + simTag(st) + '</th>' +
          cols.map(function (c, i) { var k = grid[r][i]; return '<td><a class="td-cella" href="#evidence/' + st.sid + '/' + c.mod + '/' + c.id + '" aria-label="' + esc(st.name + ', ' + c.text + ': ' + CELL[k][1]) + '">' + cellHtml(k) + '</a></td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
    if (!cols.length) h += '<p class="td-empty">No claims for this skill.</p>';
    // assignments and the teacher audit trail
    h += '<div class="td-cols"><section class="td-panel"><div class="td-panel-h"><h2>Assignments</h2></div>' + (as.length ? as.map(function (a) { return asgRow(a); }).join('') : '<p class="td-empty">Nothing assigned yet.</p>') + '</section>' +
      '<section class="td-panel td-narrow"><div class="td-panel-h"><h2>Teacher decisions</h2></div>' + auditList(S.classOverrides(C.code).slice(0, 8), true) + '</section></div>';
    h += practiceAsgPanel(C) + practicePanel(C);
    main.innerHTML = h;
    $$('[data-unp]').forEach(function (b) { b.onclick = function () { if (b.dataset.sure) { S.unassignPractice(b.dataset.unp); go(); } else { b.dataset.sure = '1'; b.textContent = 'Remove this goal? Click again'; } }; });
    $('#clsSel').onchange = function () { location.hash = '#class/' + this.value; };
    $('#mf').onchange = function () { S.pref('mf.' + C.code, this.value); go(); };
    var lastCol = null;
    function upd() { var n = $$('.sel:checked').length; $('#selN').textContent = n + ' selected'; $('#asel').disabled = !n; }
    $$('.sel').forEach(function (b) { b.onchange = upd; });
    $('#selAll').onchange = function () { var on = this.checked; $$('.sel').forEach(function (b) { b.checked = on; }); upd(); };
    $$('.td-colh button').forEach(function (b) { b.onclick = function () { var i = +b.dataset.col; lastCol = cols[i]; $$('.sel').forEach(function (x, r) { x.checked = grid[r][i] === 'support'; }); upd(); $$('.td-colh').forEach(function (th) { th.classList.toggle('on', th === b.parentNode); }); }; });
    $('#asel').onclick = function () {
      var sids = $$('.sel:checked').map(function (b) { return b.value; }), m = lastCol ? lastCol.mod : mf !== 'all' ? mf : latest ? latest.module : BUILT[0].id;
      toCurriculum({ cls: C.code, module: m, sids: sids, mode: 'adaptive', minutes: 10, reason: 'Pre-filled from the class matrix: ' + plural(sids.length, 'student') + (lastCol ? ' who need support on “' + lastCol.text + '”' : '') + '. Check the settings, then assign.' });
    };
    $('#csv').onclick = function () {
      var rows = [['Student', 'Simulated'].concat(cols.map(function (c) { return binfo(c.mod).title + ': ' + c.text; }))];
      C.students.forEach(function (st, r) { rows.push([st.name, st.sim ? 'yes' : 'no'].concat(grid[r].map(function (k) { return CELL[k][1]; }))); });
      var csv = rows.map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = C.code + '-understanding-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
    };
  };
  function asgRow(a) {
    var rows = studsOf(a), done = rows.filter(function (st) { return activity(st, a).key === 'finished'; }).length;
    return '<div class="td-asg"><div><b>' + esc(binfo(a.module).icon + ' ' + (a.title || a.module)) + '</b><small>' + MODEN[a.mode] + ' · ' + a.minutes + ' min · ' + (a.sids ? plural(rows.length, 'student') : 'whole class') + ' · ' + new Date(a.at).toLocaleDateString() + (a.sim ? ' · includes simulated work' : '') + '</small></div><span class="td-asg-n">' + done + '/' + rows.length + ' finished</span>' +
      '<span class="td-actrow"><a class="td-btn sm ghost" href="g23-report.html?a=' + a.id + '">Report</a><a class="td-btn sm ghost" href="#live/' + a.id + '">Live</a>' + (a.mode === 'assess' ? '<a class="td-btn sm ghost" href="#assessments/' + a.id + '">Results</a>' : '') + '</span></div>';
  }
  function auditList(list, withWho) {
    if (!list.length) return '<p class="td-empty">No teacher decisions yet. Confirming or rejecting an inference on the Evidence page is recorded here, with who and when.</p>';
    return '<ol class="td-audit">' + list.map(function (o) {
      var st = withWho ? S.student(o.sid) : null, MOD = mod(o.mod || ''), lab = o.tag && MOD && MOD.misconceptions && MOD.misconceptions[o.tag] ? MOD.misconceptions[o.tag].label : o.tag;
      var what = o.type === 'confirm' ? '✔ Confirmed after probe' : o.type === 'reject' ? '✕ Rejected the inference' : '✎ Note';
      return '<li><div><b>' + what + '</b>' + (st ? ' · <a href="#evidence/' + o.sid + '/' + o.mod + '">' + esc(st.pic + ' ' + st.name) + '</a>' : '') + '</div>' + (lab ? '<div class="td-sub">' + esc(lab) + (o.inferred ? ' · original inference: ' + esc(MISS[o.inferred.status] || o.inferred.status) + (o.inferred.evidence ? ' (' + plural(o.inferred.evidence.length, 'piece') + ' of evidence)' : '') : '') + '</div>' : '') + (o.note ? '<div class="td-note">“' + esc(o.note) + '”</div>' : '') + '<small>' + esc(o.by) + ' · ' + when(o.at) + '</small></li>';
    }).join('') + '</ol>';
  }
  /* ---------- All grades: every grade, its concepts (lesson modules) and their practice skills ----------
     Built modules come from G23_BUILT, practice skills from G23_PRACTICE, planned concepts from K10_PLANNED
     (curriculum/k10/planned.js), and the pending platform work from the "In progress" and "Backlog" sections of NEXT.md. */
  var LIB = { q: '', planned: true };
  function natCmp(a, b) { return String(a).localeCompare(String(b), undefined, { numeric: true }); }
  function libGrades() {
    var PR = window.G23_PRACTICE || [], PL = window.K10_PLANNED || [], g = {};
    function grade(k) { return g[k] || (g[k] = { grade: k, strands: [], byStrand: {}, built: 0, skills: 0, planned: 0 }); }
    function put(G, item) { var s = item.strand || 'Other'; if (!G.byStrand[s]) { G.byStrand[s] = []; G.strands.push(s); } G.byStrand[s].push(item); }
    BUILT.forEach(function (b) {
      var sk = PR.filter(function (p) { return p.module === b.id; }).sort(function (x, y) { return (x.order || 0) - (y.order || 0); });
      var G = grade(String(b.grade)); G.built++; G.skills += sk.length;
      put(G, { kind: 'built', id: b.id, info: b, title: b.title, strand: b.strand, standard: b.standard || '', skills: sk });
    });
    TOPICS.forEach(function (t) {
      var sk = PR.filter(function (p) { return p.module === t.id; }), G = grade(String(t.grade)); G.skills += sk.length; G.topics = (G.topics || 0) + 1;
      put(G, { kind: 'topic', id: t.id, info: t, title: t.title, strand: t.strand, standard: t.standard, skills: sk });
    });
    PL.forEach(function (p) {
      if (TOPICS.some(function (t) { return planKey(t) === 'p:' + p.grade + ':' + p.standard; })) return;
      var G = grade(String(p.grade)); G.planned++; put(G, { kind: 'planned', title: p.title, strand: p.strand, standard: p.standard, tool: p.tool });
    });
    return Object.keys(g).sort(natCmp).map(function (k) {
      var G = g[k]; G.strands.forEach(function (s) { G.byStrand[s].sort(function (x, y) { return natCmp(x.standard, y.standard); }); }); return G;
    });
  }
  // a small Markdown reader for NEXT.md: bullets (nested by indent), numbered items, **bold**, `code`, ~~done~~ and links
  function mdInline(t) {
    return esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/~~([^~]+)~~/g, '<s>$1</s>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  }
  function mdSection(md, name) {
    var lines = md.split('\n'), out = [], on = false;
    lines.forEach(function (l) { if (/^##\s/.test(l)) { on = l.replace(/^##\s+/, '').toLowerCase().indexOf(name) === 0; return; } if (on) out.push(l); });
    var html = '', depth = [];
    out.forEach(function (l) {
      var m = l.match(/^(\s*)(?:[-*]|\d+\.)\s+(.*)$/);
      if (!m) { if (l.trim()) html += (depth.length ? '' : '<p>') + ' ' + mdInline(l.trim()) + (depth.length ? '' : '</p>'); return; }
      var lvl = Math.floor(m[1].replace(/\t/g, '  ').length / 2);
      while (depth.length > lvl + 1) html += '</li></' + depth.pop() + '>';
      if (depth.length < lvl + 1) { var tag = /^\s*\d+\./.test(l) ? 'ol' : 'ul'; html += '<' + tag + '>'; depth.push(tag); } else html += '</li>';
      html += '<li>' + mdInline(m[2]);
    });
    while (depth.length) html += '</li></' + depth.pop() + '>';
    return html;
  }
  function libConcept(c) {
    if (c.kind === 'planned') {
      return '<div class="lb-mod planned" data-find="' + esc((c.title + ' ' + c.standard + ' ' + c.strand + ' planned').toLowerCase()) + '"><div class="lb-sum"><span class="lb-ic" aria-hidden="true">○</span><span class="lb-t"><b>' + esc(c.title) + '</b><small>' + esc(c.standard) + (c.tool ? ' · tool: ' + esc(c.tool) : '') + '</small></span><span class="lb-chip planned">Planned</span><span class="lb-chip planned">Practice planned</span></div></div>';
    }
    var lessonUrl = function (mode) { return 'g23.html?guest=1&m=' + encodeURIComponent(c.id) + '&mode=' + mode; };
    var find = [c.title, c.standard, c.strand, c.id].concat(c.skills.map(function (p) { return p.title + ' ' + (p.blurb || ''); })).join(' ').toLowerCase();
    return '<details class="lb-mod" data-find="' + esc(find) + '"><summary class="lb-sum"><span class="lb-ic" aria-hidden="true">' + esc(c.info.icon || '•') + '</span><span class="lb-t"><b>' + esc(c.title) + '</b><small>' + esc(c.standard) + ' · <code>' + esc(c.id) + '</code></small></span>' +
      (c.kind === 'topic' ? '<span class="lb-chip planned">Lesson planned</span>' : '<span class="lb-chip built">✓ Lesson</span>') + '<span class="lb-chip' + (c.skills.length ? ' built' : ' planned') + '">' + (c.skills.length ? '🎯 ' + plural(c.skills.length, 'skill') : 'Practice planned') + '</span></summary>' +
      '<div class="lb-body"><div class="td-actrow">' + (c.kind === 'topic' ? '<span class="lb-lab">Practice only: the lesson is not built yet.</span><span class="td-spacer"></span><button type="button" class="td-btn xs primary" data-prac="' + esc(c.id) + '">Assign practice…</button>' : '<span class="lb-lab">Preview the lesson:</span>' +
      ['adaptive', 'introduce', 'practice', 'assess'].map(function (m) { return '<a class="td-btn xs ghost" href="' + lessonUrl(m) + '" target="_blank" rel="noopener">' + MODEN[m] + ' ↗</a>'; }).join('') +
      '<span class="td-spacer"></span><button type="button" class="td-btn xs primary" data-assign="' + esc(c.id) + '">Assign…</button><a class="td-btn xs ghost" href="#studio/' + esc(c.id) + '">Studio</a>') + '</div><div class="lb-pform"></div>' +
      (c.skills.length ? '<ol class="lb-skills">' + c.skills.map(function (p) {
        return '<li data-find="' + esc((p.title + ' ' + (p.blurb || '')).toLowerCase()) + '"><span class="lb-sk-ic" aria-hidden="true">' + esc(p.icon || '🎯') + '</span><span class="lb-t"><b>' + esc(p.title) + '</b>' + (p.blurb ? '<small>' + esc(p.blurb) + '</small>' : '') + '</span><code class="lb-id">' + esc(p.id) + '</code><a class="td-btn xs ghost" href="g23-practice.html?preview=1&s=' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener">Try ↗</a></li>';
      }).join('') + '</ol>' : '<p class="td-empty">Practice to 100 is not built for this lesson yet.</p>') + '</div></details>';
  }
  routes.library = function (gsel) {
    var G = libGrades(), tot = { built: 0, skills: 0, planned: 0, topics: 0 };
    G.forEach(function (g) { tot.built += g.built; tot.skills += g.skills; tot.planned += g.planned; tot.topics += g.topics || 0; });
    gsel = gsel || '';
    var h = head('All grades', 'Everything, grade by grade', tot.skills + ' practice skills: ' + tot.built + ' concepts with a lesson and ' + tot.topics + ' practice topics whose lesson is still planned.' + (tot.planned ? ' ' + tot.planned + ' more concepts are planned (shown greyed out).' : '') + ' Open a concept to preview its lesson or try any practice skill as a teacher.');
    h += '<div class="td-toolbar lb-bar"><div class="lb-grades" role="group" aria-label="Grade">' + [['', 'All']].concat(G.map(function (g) { return [g.grade, 'G' + g.grade]; })).map(function (x) {
      return '<a class="lb-g" href="#library' + (x[0] ? '/' + x[0] : '') + '" aria-current="' + (x[0] === gsel ? 'true' : 'false') + '">' + x[1] + '</a>'; }).join('') + '</div>' +
      '<input class="td-input lb-q" id="lbq" type="search" placeholder="Search concepts, skills or standards" aria-label="Search concepts, skills or standards" value="' + esc(LIB.q) + '">' +
      '<label class="lb-chk"><input type="checkbox" id="lbpl"' + (LIB.planned ? ' checked' : '') + '> Show planned</label>' +
      '<button type="button" class="td-btn sm ghost" id="lbopen">Expand all</button><button type="button" class="td-btn sm ghost" id="lbclose">Collapse all</button></div>';
    h += '<details class="td-panel lb-pending" id="lbpend"' + (gsel ? '' : ' open') + '><summary><h2>Pending work (from NEXT.md)</h2></summary><div id="lbnext"><p class="td-empty">Loading NEXT.md…</p></div></details>';
    h += G.filter(function (g) { return !gsel || g.grade === gsel; }).map(function (g) {
      return '<section class="td-panel lb-grade" data-grade="' + g.grade + '"><div class="td-panel-h"><h2>Grade ' + esc(g.grade) + (g.grade === '9' ? ' · Integrated Math I' : g.grade === '10' ? ' · Integrated Math II' : '') + '</h2>' +
        '<span class="td-sub">' + plural(g.built, 'lesson') + (g.topics ? ' · ' + plural(g.topics, 'practice topic') : '') + ' · ' + plural(g.skills, 'practice skill') + (g.planned ? ' · ' + g.planned + ' planned' : '') + '</span></div>' +
        g.strands.map(function (s) { return '<div class="lb-strand"><h3>' + esc(s) + '</h3>' + g.byStrand[s].map(libConcept).join('') + '</div>'; }).join('') + '</section>';
    }).join('');
    h += '<p class="td-sub" id="lbnone" hidden>Nothing matches that search.</p>';
    main.innerHTML = h;
    function filter() {
      var t = LIB.q.trim().toLowerCase(), any = false;
      document.body.classList.toggle('lb-hide-planned', !LIB.planned);
      $$('.lb-mod', main).forEach(function (m) {
        var hit = (!t || m.dataset.find.indexOf(t) >= 0) && (LIB.planned || !m.classList.contains('planned'));
        m.hidden = !hit; if (hit) any = true;
        if (t && hit && m.tagName === 'DETAILS') m.open = $$('.lb-skills li', m).some(function (li) { return li.dataset.find.indexOf(t) >= 0; });
      });
      $$('.lb-strand', main).forEach(function (s) { s.hidden = !$$('.lb-mod', s).some(function (m) { return !m.hidden; }); });
      $$('.lb-grade', main).forEach(function (s) { s.hidden = !$$('.lb-strand', s).some(function (m) { return !m.hidden; }); });
      $('#lbnone').hidden = any;
    }
    $('#lbq').oninput = function () { LIB.q = this.value; filter(); };
    $('#lbpl').onchange = function () { LIB.planned = this.checked; filter(); };
    $('#lbopen').onclick = function () { $$('details.lb-mod', main).forEach(function (d) { if (!d.hidden) d.open = true; }); };
    $('#lbclose').onclick = function () { $$('details.lb-mod', main).forEach(function (d) { d.open = false; }); };
    $$('[data-prac]', main).forEach(function (b) { b.onclick = function () { var box = $('.lb-pform', b.closest('.lb-body')); if (box.firstChild) { box.innerHTML = ''; return; } box.appendChild(practiceForm({ module: b.dataset.prac })); }; });
    $$('[data-assign]', main).forEach(function (b) { b.onclick = function () { toCurriculum({ module: b.dataset.assign }); }; });
    filter();
    fetch('NEXT.md', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (md) {
      var box = $('#lbnext'); if (!box) return;
      box.innerHTML = '<div class="lb-next"><div><h3>In progress</h3>' + (mdSection(md, 'in progress') || '<p class="td-empty">Nothing in progress.</p>') + '</div><div><h3>Backlog, in order</h3>' + (mdSection(md, 'backlog') || '<p class="td-empty">The backlog is empty.</p>') + '</div></div>' +
        '<p class="td-sub">Edit <code>NEXT.md</code> in the repository to change this list. Planned concepts per grade are in <code>curriculum/k10/planned.js</code>.</p>';
    }).catch(function () { var box = $('#lbnext'); if (box) box.innerHTML = '<p class="td-empty">NEXT.md could not be loaded here (open the dashboard from the website or a local server).</p>'; });
  };

  /* ---------- Assigning practice: Practice to 100 skills on their own, with a target score (70 to 100) ----------
     practiceForm({ module, pick: [skill ids preselected], cls, sids }) -> a form node. Used by the gear map's concept
     panel and by Search and assign (g23-teach.html). Saved with G23Store.assignPractice. */
  function skillsOf(m) { return (window.G23_PRACTICE || []).filter(function (p) { return p.module === m; }).sort(function (x, y) { return (x.order || 0) - (y.order || 0); }); }
  function localDate(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dueText(d) { return d ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) : ''; }
  function practiceForm(o) {
    o = o || {};
    var sk = skillsOf(o.module), pick = o.pick && o.pick.length ? o.pick : sk.map(function (p) { return p.id; });
    var gr = String(binfo(o.module).grade || ''), byGr = gr && S.classes().filter(function (c) { return String(c.grade) === gr; })[0];
    var C = S.cls(o.cls) || (byGr && !(curCls() && String(curCls().grade) === gr) ? byGr : curCls()), tgt = +S.pref('ptarget') || 80, uid = 'pf' + Math.random().toString(36).slice(2, 7);
    var f = document.createElement('form'); f.className = 'pf'; f.setAttribute('aria-label', 'Assign practice');
    f.innerHTML = '<div class="pf-h"><b>Assign practice</b><span class="td-sub">Students practise these skills until each score reaches the target. No lesson is assigned.</span></div>' +
      '<fieldset class="pf-skills"><legend>Skills <button type="button" class="td-linkbtn pf-all">All</button> <button type="button" class="td-linkbtn pf-none">None</button></legend>' +
      sk.map(function (p, i) { return '<label><input type="checkbox" name="sk" value="' + esc(p.id) + '"' + (pick.indexOf(p.id) >= 0 ? ' checked' : '') + '> <span>' + (i + 1) + '. ' + esc(p.title) + '</span></label>'; }).join('') + '</fieldset>' +
      '<div class="pf-row"><label class="pf-tgt" for="' + uid + 't">Target score <output id="' + uid + 'o">' + tgt + '</output></label>' +
      '<input type="range" id="' + uid + 't" min="70" max="100" step="5" value="' + tgt + '" aria-describedby="' + uid + 'd"><span class="td-sub" id="' + uid + 'd">70 to 100. 100 means every skill gets its gold tooth.</span></div>' +
      '<div class="pf-row pf-row2"><label>Class <select class="pf-cls">' + S.classes().map(function (c) { return '<option value="' + c.code + '"' + (c.code === C.code ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      '<label>Due <input type="date" class="pf-due" min="' + localDate(new Date()) + '"></label></div>' +
      '<details class="pf-who"' + (o.sids && o.sids.length ? ' open' : '') + '><summary>Students: <b class="pf-whon">All</b></summary><div class="pf-studs"></div></details>' +
      '<div class="td-actrow"><button type="submit" class="td-btn sm primary pf-go">Assign practice</button><span class="pf-done" aria-live="polite"></span></div>';
    var rng = f.querySelector('input[type=range]'), out = f.querySelector('output'), cls = f.querySelector('.pf-cls'), studs = f.querySelector('.pf-studs'), go = f.querySelector('.pf-go');
    rng.oninput = function () { out.textContent = rng.value; };
    function boxes() { return [].slice.call(f.querySelectorAll('input[name=sk]')); }
    f.querySelector('.pf-all').onclick = function () { boxes().forEach(function (b) { b.checked = true; }); count(); };
    f.querySelector('.pf-none').onclick = function () { boxes().forEach(function (b) { b.checked = false; }); count(); };
    function people(sids) {
      var K = S.cls(cls.value);
      studs.innerHTML = '<label class="pf-everyone"><input type="checkbox"' + (sids ? '' : ' checked') + '> Whole class</label>' + K.students.map(function (st) { return '<label><input type="checkbox" value="' + st.sid + '"' + (!sids || sids.indexOf(st.sid) >= 0 ? ' checked' : '') + (sids ? '' : ' disabled') + '> ' + st.pic + ' ' + esc(st.name) + '</label>'; }).join('');
      var all = studs.querySelector('.pf-everyone input'); all.onchange = function () { [].forEach.call(studs.querySelectorAll('input[value]'), function (b) { b.disabled = all.checked; b.checked = true; }); count(); };
      [].forEach.call(studs.querySelectorAll('input[value]'), function (b) { b.onchange = count; });
      count();
    }
    function chosen() { var all = studs.querySelector('.pf-everyone input'); return all && all.checked ? null : [].slice.call(studs.querySelectorAll('input[value]:checked')).map(function (b) { return b.value; }); }
    function count() {
      var n = boxes().filter(function (b) { return b.checked; }).length, who = chosen();
      f.querySelector('.pf-whon').textContent = who ? plural(who.length, 'student') : 'Whole class';
      go.disabled = !n || (who && !who.length); go.textContent = 'Assign ' + plural(n, 'skill') + (who ? ' to ' + plural(who.length, 'student') : '');
    }
    boxes().forEach(function (b) { b.onchange = count; });
    cls.onchange = function () { people(null); };
    people(o.sids && o.sids.length && (S.cls(o.cls) || {}).code === cls.value ? o.sids : null);
    f.onsubmit = function (e) {
      e.preventDefault();
      var ids = boxes().filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); if (!ids.length) return;
      S.pref('ptarget', +rng.value);
      var info = binfo(o.module), a = S.assignPractice({ cls: cls.value, sids: chosen(), module: o.module, skills: ids, target: +rng.value, due: f.querySelector('.pf-due').value || null, title: ids.length === 1 ? sk.filter(function (p) { return p.id === ids[0]; })[0].title : info.title });
      f.querySelector('.pf-done').innerHTML = '✓ Assigned: ' + plural(ids.length, 'skill') + ', target ' + a.target + (a.due ? ', due ' + esc(dueText(a.due)) : '') + ' to ' + esc(S.cls(a.cls).name) + '. Students see it on their home page. <a href="#class/' + a.cls + '">Track it</a>';
      go.disabled = true; go.textContent = 'Assigned ✓';
    };
    return f;
  }
  // progress on one practice assignment: per student, per skill (reached, current score, stuck)
  function practiceProgress(a) {
    var C = S.cls(a.cls); if (!C) return [];
    return C.students.filter(function (st) { return !a.sids || a.sids.indexOf(st.sid) >= 0; }).map(function (st) {
      var cells = a.skills.map(function (id) { var r = S.practice(st.sid, id); return { id: id, r: r, ok: S.goalReached(a, st.sid, id), stuck: !!(r && r.stuckAt) }; });
      return { st: st, cells: cells, done: cells.filter(function (c) { return c.ok; }).length };
    });
  }
  function practiceAsgPanel(C) {
    var list = S.practiceAssignments(C.code); if (!list.length) return '';
    var names = {}; (window.G23_PRACTICE || []).forEach(function (p) { names[p.id] = p; });
    return '<section class="td-panel" id="pasg"><div class="td-panel-h"><h2>🎯 Assigned practice</h2><span class="td-sub">' + plural(list.length, 'goal') + '</span></div>' + list.map(function (a) {
      var rows = practiceProgress(a), fin = rows.filter(function (r) { return r.done === a.skills.length; }).length, late = a.due && a.due < localDate(new Date());
      return '<div class="pa-one"><div class="pa-h"><b>' + esc(binfo(a.module).icon + ' ' + a.title) + '</b><span class="td-sub">Target ' + a.target + ' · ' + plural(a.skills.length, 'skill') + (a.due ? ' · due ' + esc(dueText(a.due)) + (late ? ' (past)' : '') : '') + ' · set ' + ago(a.at) + ' · <b>' + fin + ' of ' + rows.length + '</b> finished</span><button type="button" class="td-linkbtn" data-unp="' + a.id + '">Remove</button></div>' +
        '<div class="td-matrix-wrap"><table class="td-prgrid"><thead><tr><th scope="col">Student</th>' + a.skills.map(function (id, i) { var p = names[id] || { title: id }; return '<th scope="col" title="' + esc(p.title) + '"><span class="td-prsk">' + (i + 1) + '</span><small>' + esc(p.title) + '</small></th>'; }).join('') + '<th scope="col">Reached</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><th scope="row">' + r.st.pic + ' ' + esc(r.st.name) + '</th>' + r.cells.map(function (c) { var sc = c.r ? c.r.score : null; return '<td class="td-prc ' + (c.ok ? 'gold' : sc == null ? 'none' : sc >= 70 ? 'hi' : sc >= 40 ? 'mid' : 'lo') + (c.stuck ? ' stuck' : '') + '" title="' + esc((names[c.id] || {}).title + ': ' + (c.ok ? 'target reached' : sc == null ? 'not started' : 'score ' + sc + ' of ' + a.target) + (c.stuck ? '. Stuck: 8 answers without a new high' : '')) + '">' + (c.ok ? '✓' : (c.stuck ? '⚠ ' : '') + (sc == null ? '–' : sc)) + '</td>'; }).join('') + '<td class="td-prn">' + r.done + '/' + a.skills.length + '</td></tr>'; }).join('') +
        '</tbody></table></div></div>';
    }).join('') + '<p class="td-sub td-prkey">✓ reached the target · a number is the current score · ⚠ stuck (8 answers without a new high)</p></section>';
  }

  /* ---------- Curriculum: the gear map (the Mastery Engine, curriculum/k10/MASTERY-ENGINE.md) ----------
     A grade is a machine; each strand is an assembly of gears that fit together like real gears, in teaching order; each
     concept (lesson module) is a gear; its Practice to 100 skills are the teeth; the hub is understanding from the lesson
     evidence. Teeth and hub are separate: practice never fills the hub. Order and links come from K10_PROGRESSIONS
     (research, curriculum/k10/progressions.js) when it lists a strand, otherwise from each module's `after` list. */
  var GM = { cls: null, sid: '', q: '' };
  var HUBTXT = { none: 'Understanding not yet shown', emerging: 'Understanding emerging (not enough evidence yet)', developing: 'Understanding developing', secure: 'Understanding secure', transfer: 'Understanding secure and retained' };
  function gmConcepts() {
    var PR = window.G23_PRACTICE || [], out = [];
    BUILT.forEach(function (b) { out.push({ id: b.id, kind: 'built', info: b, title: b.title, grade: String(b.grade), strand: b.strand, standard: b.standard || '', after: b.after || [], skills: PR.filter(function (p) { return p.module === b.id; }).sort(function (x, y) { return (x.order || 0) - (y.order || 0); }) }); });
    // a practice topic takes its planned line's id, so the research links and order still apply
    var had = {}; TOPICS.forEach(function (t) { had[planKey(t)] = 1; out.push({ id: planKey(t), mod: t.id, kind: 'topic', info: t, title: t.title, grade: String(t.grade), strand: t.strand, standard: t.standard, after: (t.after || []).map(function (a) { var o = TOPICS.filter(function (x) { return x.id === a; })[0]; return o ? planKey(o) : a; }), skills: skillsOf(t.id) }); });
    (window.K10_PLANNED || []).forEach(function (p) { if (had['p:' + p.grade + ':' + p.standard]) return; out.push({ id: 'p:' + p.grade + ':' + p.standard, kind: 'planned', info: { icon: '' }, title: p.title, grade: String(p.grade), strand: p.strand, standard: p.standard, tool: p.tool, after: [], skills: [] }); });
    // research links (curriculum/k10/progressions.js) replace the uncited catalog `after` lists for the map
    var PG = window.K10_PROGRESSIONS; if (PG && PG.links) out.forEach(function (c) {
      var pre = PG.links.filter(function (l) { return l.to === c.id && (l.type === 'prerequisite' || l.type === 'cross-grade'); }).map(function (l) { return l.from; });
      if (pre.length || PG.links.some(function (l) { return l.to === c.id || l.from === c.id; })) c.after = pre;
      c.related = PG.links.filter(function (l) { return (l.to === c.id || l.from === c.id) && l.type !== 'prerequisite' && l.type !== 'cross-grade'; }).map(function (l) { return l.from === c.id ? l.to : l.from; });
    });
    return out;
  }
  function gmOrder(list, key) {
    var PG = window.K10_PROGRESSIONS, ord = PG && PG.order && PG.order[key];
    list = list.slice().sort(function (a, b) { return natCmp(a.standard, b.standard); });
    if (ord) { var rank = function (c) { var i = ord.indexOf(c.id); return i < 0 ? 999 : i; }; return list.sort(function (a, b) { return rank(a) - rank(b) || natCmp(a.standard, b.standard); }); }
    var ids = list.map(function (c) { return c.id; }), done = {}, out = [];
    while (out.length < list.length) {
      var next = list.filter(function (c) { return !done[c.id] && c.after.every(function (a) { return ids.indexOf(a) < 0 || done[a]; }); })[0] || list.filter(function (c) { return !done[c.id]; })[0];
      done[next.id] = true; out.push(next);
    }
    return out;
  }
  function gmHubStyle(E) {
    if (!E || !E.started || E.category.key === 'none') return 'none';
    if (E.category.key === 'secure') return /retained/.test(E.category.label) ? 'transfer' : 'secure';
    return /insufficient/.test(E.category.label) ? 'emerging' : 'developing';
  }
  // progress on one concept for the current view: nobody (curriculum only), a whole class, or one student
  function gmProgress(c, C, sid) {
    var r = { teeth: c.skills.map(function () { return 0; }), hub: 0, hubStyle: 'none', secure: 0, started: 0, n: 0, pr: null, avg: null };
    if (c.kind === 'planned' || !C) return r;
    var studs = sid ? C.students.filter(function (s) { return s.sid === sid; }) : C.students; r.n = studs.length;
    r.teeth = c.skills.map(function (p) { var t = 0; studs.forEach(function (st) { var x = S.practice && S.practice(st.sid, p.id); t += x ? x.score : 0; }); return studs.length ? Math.round(t / studs.length) : 0; });
    r.avg = r.teeth.length ? Math.round(r.teeth.reduce(function (a, b) { return a + b; }, 0) / r.teeth.length) : null;
    var styles = studs.map(function (st) { return c.kind === 'built' ? gmHubStyle(evid(st.sid, c.id)) : 'none'; });
    r.secure = styles.filter(function (x) { return x === 'secure' || x === 'transfer'; }).length; r.started = styles.filter(function (x) { return x !== 'none'; }).length;
    if (sid) { r.hubStyle = styles[0]; r.hub = null; }
    else { r.hub = studs.length ? r.secure / studs.length : 0; r.hubStyle = r.secure === studs.length && studs.length ? 'secure' : r.started ? 'developing' : 'none'; }
    return r;
  }
  function gmLabel(c, P, num, who) {
    if (c.kind === 'planned') return num + '. ' + c.title + ', ' + c.standard + '. Planned: lesson and practice not built yet.';
    var done = P.teeth.filter(function (x) { return x >= 100; }).length;
    var t = num + '. ' + c.title + ', ' + c.standard + '. ' + plural(c.skills.length, 'practice skill') + '.';
    if (!who) return t;
    if (who === 'student') return t + ' ' + G23Gear.state(P.teeth, P.hubStyle).label + ': ' + done + ' of ' + c.skills.length + ' skills at 100; ' + HUBTXT[P.hubStyle] + '.';
    return t + ' Class practice average ' + (P.avg == null ? 'none' : P.avg) + '; ' + P.secure + ' of ' + P.n + ' students secure.';
  }
  routes.curriculum = function (g, grade, focus) {
    if (g === 'list') return;
    var all = gmConcepts(), grades = []; all.forEach(function (c) { if (grades.indexOf(c.grade) < 0) grades.push(c.grade); }); grades.sort(natCmp);
    if (GM.cls === null) GM.cls = (curCls() || {}).code || '';
    var C = S.cls(GM.cls), who = !C ? '' : GM.sid ? 'student' : 'class';
    if (GM.sid && (!C || !C.students.some(function (s) { return s.sid === GM.sid; }))) { GM.sid = ''; who = C ? 'class' : ''; }
    grade = grade && grades.indexOf(grade) >= 0 ? grade : C && grades.indexOf(String(C.grade)) >= 0 ? String(C.grade) : grades[0];
    var inG = all.filter(function (c) { return c.grade === grade; }), strands = [];
    inG.slice().sort(function (a, b) { return natCmp(a.standard, b.standard); }).forEach(function (c) { if (strands.indexOf(c.strand) < 0) strands.push(c.strand); });
    var asm = strands.map(function (s) { var list = gmOrder(inG.filter(function (c) { return c.strand === s; }), grade + '|' + s); return { strand: s, list: list, P: list.map(function (c) { return gmProgress(c, C, GM.sid); }) }; });
    var built = inG.filter(function (c) { return c.kind !== 'planned'; }), teethN = 0, teethDone = 0, secN = 0, hubN = 0;
    asm.forEach(function (a) { a.P.forEach(function (P, i) { if (a.list[i].kind === 'planned') return; teethN += P.teeth.length; teethDone += P.teeth.filter(function (x) { return x >= 100; }).length; if (a.list[i].kind === 'built') { secN += P.secure; hubN += P.n; } }); });
    var tabs = '<nav class="gm-tabs" aria-label="Curriculum views"><a href="#curriculum/g/' + grade + '" aria-current="page">⚙ Gear map</a><a href="#curriculum/list">Search and assign</a></nav>';
    var h = head('Curriculum', 'Grade ' + esc(grade) + (grade === '9' ? ' · Integrated Math I' : grade === '10' ? ' · Integrated Math II' : '') + ': the machine',
      'Each concept is a gear. Its teeth are its practice skills; its centre is understanding shown in the lesson. Gears that fit together come one after the other. ' + plural(built.length, 'concept') + ' built' + (inG.length > built.length ? ', ' + (inG.length - built.length) + ' planned' : '') + '.', '');
    h += tabs + '<div class="td-toolbar gm-bar"><div class="lb-grades" role="group" aria-label="Grade">' + grades.map(function (x) { return '<a class="lb-g" href="#curriculum/g/' + x + '" aria-current="' + (x === grade) + '">G' + x + '</a>'; }).join('') + '</div>' +
      '<label class="td-pick">Progress for <select id="gmCls"><option value="">Nobody (curriculum only)</option>' + S.classes().map(function (c) { return '<option value="' + c.code + '"' + (C && c.code === C.code ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      (C ? '<label class="td-pick">Student <select id="gmSid"><option value="">Whole class</option>' + C.students.map(function (st) { return '<option value="' + st.sid + '"' + (st.sid === GM.sid ? ' selected' : '') + '>' + esc(st.name) + '</option>'; }).join('') + '</select></label>' : '') +
      '<input class="td-input lb-q" id="gmQ" type="search" placeholder="Find a concept or skill (any grade)" aria-label="Find a concept or skill in any grade" value="' + esc(GM.q) + '">' +
      (G23Gear.reduced() ? '' : '<button type="button" class="td-btn sm ghost" id="gmTurn" aria-pressed="false">Turn the machine</button>') + '</div><div id="gmFind" class="gm-find" hidden></div>';
    if (C && String(C.grade) !== grade) h += '<p class="gm-note">' + esc(C.name) + ' is a Grade ' + esc(C.grade) + ' class, so it has no work in Grade ' + esc(grade) + ' yet.</p>';
    if (who && String(C.grade) === grade) h += '<div class="gm-sum"><div><span>Practice teeth at 100</span><b>' + teethDone + ' / ' + teethN + '</b><small>' + (who === 'class' ? 'class average per skill' : esc((S.student(GM.sid) || {}).name || '')) + '</small></div>' +
      '<div><span>Understanding secure</span><b>' + (who === 'class' ? (hubN ? Math.round(100 * secN / hubN) : 0) + '%' : secN + ' / ' + built.length) + '</b><small>' + (who === 'class' ? 'of students, across built concepts' : 'concepts') + '</small></div></div>';
    h += '<details class="gm-key"><summary>How to read a gear</summary><div class="gm-keyrow">' +
      '<figure>' + G23Gear.figure({ teeth: [0, 0, 0, 0, 0, 0, 0, 0], size: 64, label: 'not started' }) + '<figcaption>Not started</figcaption></figure>' +
      '<figure>' + G23Gear.figure({ teeth: [30, 60, 90, 0, 30, 60, 90, 0], hubStyle: 'developing', size: 64, label: 'teeth part filled' }) + '<figcaption>Tooth fill = practice score</figcaption></figure>' +
      '<figure>' + G23Gear.figure({ teeth: [100, 100, 100, 100, 100, 100, 100, 100], hubStyle: 'emerging', size: 64, label: 'brass teeth' }) + '<figcaption>Brass tooth = 100</figcaption></figure>' +
      '<figure>' + G23Gear.figure({ teeth: [100, 60, 100, 0, 100, 60, 100, 30], hubStyle: 'secure', size: 64, label: 'teal hub' }) + '<figcaption>Teal centre = understanding secure</figcaption></figure>' +
      '<figure>' + G23Gear.figure({ planned: true, size: 64, label: 'planned' }) + '<figcaption>Dashed = planned</figcaption></figure></div>' +
      '<p class="td-sub">For a class, a tooth shows the class average on that skill and the centre fills with the share of students who are secure. Practice never fills the centre: understanding comes from the lesson evidence.</p></details>';
    h += asm.map(function (a, ai) {
      var nb = a.list.filter(function (c) { return c.kind !== 'planned'; }).length;
      return '<section class="td-panel gm-asm" data-a="' + ai + '"><div class="td-panel-h"><h2>' + esc(a.strand) + '</h2><span class="td-sub">' + plural(nb, 'concept') + ' built' + (a.list.length > nb ? ' · ' + (a.list.length - nb) + ' planned' : '') + '</span></div>' +
        '<div class="gm-svg" data-a="' + ai + '"></div><ol class="gm-list">' + a.list.map(function (c, i) {
          var P = a.P[i], st = c.kind === 'planned' ? 'Planned' : who ? (who === 'student' ? G23Gear.state(P.teeth, P.hubStyle).label : 'Practice ' + P.avg + ' · ' + P.secure + '/' + P.n + ' secure') : plural(c.skills.length, 'skill');
          return '<li><button type="button" class="gm-li' + (c.kind === 'planned' ? ' planned' : '') + '" data-a="' + ai + '" data-i="' + i + '"><span class="gm-n">' + (i + 1) + '</span><span class="gm-t">' + esc(c.title) + '<small>' + esc(c.standard) + '</small></span><span class="gm-st">' + esc(st) + '</span></button></li>';
        }).join('') + '</ol></section>';
    }).join('');
    main.innerHTML = h;
    var lastW = 0;
    function draw() {
      $$('.gm-svg', main).forEach(function (box) {
        var a = asm[+box.dataset.a], w = Math.max(280, box.clientWidth);
        box.innerHTML = G23Gear.assembly(a.list.map(function (c, i) { var P = a.P[i]; return { teeth: c.kind !== 'planned' && c.skills.length ? P.teeth : null, hub: P.hub, hubStyle: P.hubStyle, icon: c.info.icon, num: i + 1, planned: c.kind === 'planned', label: gmLabel(c, P, i + 1, who) }; }), w, { label: a.strand + ' gears' }).svg;
        G23Gear.still(box);
      });
      $$('.gr-gear', main).forEach(function (gEl) {
        var ai = +gEl.closest('.gm-svg').dataset.a, i = +gEl.dataset.i;
        gEl.onclick = function () { openC(ai, i); };
        gEl.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openC(ai, i); } };
      });
      var on = $('#gmTurn') && $('#gmTurn').getAttribute('aria-pressed') === 'true';
      $$('svg.gr-asm', main).forEach(function (sv) { G23Gear.turn(sv, on); });
      lastW = main.clientWidth;
    }
    draw();
    function rel(id) { return all.filter(function (x) { return x.id === id; })[0]; }
    function chip(c) { return c ? '<a class="gm-chip' + (c.kind === 'planned' ? ' planned' : '') + '" href="#curriculum/g/' + c.grade + '/' + encodeURIComponent(c.id) + '">G' + esc(c.grade) + ' · ' + esc(c.title) + '</a>' : ''; }
    function openC(ai, i) {
      var a = asm[ai], c = a.list[i], P = a.P[i], old = $('.gm-detail', main); if (old) old.remove();
      $$('.gr-gear.sel', main).forEach(function (x) { x.classList.remove('sel'); });
      var gEl = $('.gm-svg[data-a="' + ai + '"] .gr-gear[data-i="' + i + '"]', main); if (gEl) gEl.classList.add('sel');
      var d = document.createElement('div'); d.className = 'gm-detail'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', c.title);
      var before = c.after.map(rel).filter(Boolean), after = all.filter(function (x) { return x.after.indexOf(c.id) >= 0; });
      var stl = c.kind === 'planned' ? 'Planned' : G23Gear.state(P.teeth, P.hubStyle).label;
      var x = '<button type="button" class="gm-x td-linkbtn" aria-label="Close">✕ Close</button><div class="gm-dgrid"><div class="gm-big">' +
        G23Gear.figure({ teeth: c.kind !== 'planned' && c.skills.length ? P.teeth : null, hub: P.hub, hubStyle: P.hubStyle, icon: c.info.icon, planned: c.kind === 'planned', size: 200, label: gmLabel(c, P, i + 1, who) }) + '</div><div>' +
        '<div class="td-kicker">' + esc(a.strand) + ' · Grade ' + esc(c.grade) + ' · ' + esc(c.standard) + '</div><h2 class="gm-h">' + (i + 1) + '. ' + esc(c.title) + '</h2>';
      if (c.kind === 'planned') {
        x += '<p class="td-sub">Planned: the lesson and its practice skills are not built yet.' + (c.tool ? ' Likely tool: ' + esc(c.tool) + '.' : '') + ' (Draft list in <code>curriculum/k10/planned.js</code>.)</p>';
      } else {
        x += '<p class="gm-state"><b>' + esc(who ? stl : plural(c.skills.length, 'practice skill')) + '</b>' + (who === 'class' ? ' · class practice average ' + P.avg + ' · ' + P.secure + ' of ' + P.n + ' students secure' : who === 'student' ? ' · ' + esc(HUBTXT[P.hubStyle]) : '') + '</p>';
        if (who === 'class' && P.n) { // brief section 14: practice and understanding side by side, with a suggested action
          var pr = P.avg || 0, un = Math.round(100 * P.secure / P.n), sig = pr >= 70 && un < 50 ? 'Practice is strong but few students have shown understanding. Try the lesson in Introduce or Adaptive mode, or a concept task.' : pr < 50 && un >= 70 ? 'Understanding is secure but practice is low. Assign the practice skills for fluency.' : pr >= 70 && un >= 70 ? 'Both are strong. Offer stretch or transfer problems, or move on.' : P.started || pr ? 'Both are still building. Check the concepts it builds on (below) and gather more evidence.' : '';
          if (sig) x += '<p class="gm-sig">' + esc(sig) + '</p>';
        }
        x += c.kind === 'topic' ? '<p class="td-sub">Practice is ready. The lesson for this concept is planned, so its centre stays empty for now.</p>' : '<div class="td-actrow"><button type="button" class="td-btn sm primary" id="gmAssign">Assign the lesson…</button>' +
          ['introduce', 'practice', 'assess'].map(function (m) { return '<a class="td-btn sm ghost" href="g23.html?guest=1&m=' + encodeURIComponent(c.id) + '&mode=' + m + '" target="_blank" rel="noopener">Preview ' + MODEN[m] + ' ↗</a>'; }).join('') +
          '<a class="td-btn sm ghost" href="#studio/' + esc(c.id) + '">Studio</a>' + (C ? '<a class="td-btn sm ghost" href="#class/' + C.code + '">Class grid</a>' : '') + '</div>';
        var pas = C ? S.practiceAssignments(C.code).filter(function (pa) { return pa.module === (c.mod || c.id); }) : [];
        if (pas.length) x += '<p class="gm-pas">🎯 ' + pas.map(function (pa) { return 'Practice goal: ' + plural(pa.skills.length, 'skill') + ', target ' + pa.target + (pa.due ? ', due ' + esc(dueText(pa.due)) : ''); }).join(' · ') + ' <a href="#class/' + C.code + '">Track</a></p>';
        if (c.skills.length) x += '<div class="td-actrow"><button type="button" class="td-btn sm gm-pbtn" data-pick="">🎯 Assign practice only…</button><span class="td-sub">Skills with a target score (70 to 100), no lesson.</span></div><div class="gm-pform"></div>';
        x += c.skills.length ? '<h3 class="gm-h3">Teeth: ' + plural(c.skills.length, 'practice skill') + (who ? ' <small>(' + (who === 'class' ? 'class average' : 'score') + ')</small>' : '') + '</h3><ol class="gm-skills">' + c.skills.map(function (p, k) {
          var sc = P.teeth[k] || 0, ms = G23Gear.milestone(sc);
          return '<li><span class="gm-sk-t">' + esc(p.title) + (p.blurb ? '<small>' + esc(p.blurb) + '</small>' : '') + '</span>' + (who ? '<span class="gm-bar-o" title="' + esc(ms.label) + '"><span class="gm-bar-i ' + ms.key + '" style="width:' + sc + '%"></span></span><b class="gm-sc">' + (sc >= 100 ? '🏅' : sc) + '</b>' : '') + '<button type="button" class="td-btn xs ghost gm-pbtn" data-pick="' + esc(p.id) + '" aria-label="Assign practice: ' + esc(p.title) + '">Assign</button><a class="td-btn xs ghost" href="g23-practice.html?preview=1&s=' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener">Try ↗</a></li>';
        }).join('') + '</ol>' : '<p class="td-empty">Practice to 100 is not built for this concept yet.</p>';
      }
      var relc = (c.related || []).map(rel).filter(Boolean);
      x += '<div class="gm-rel"><div><h3 class="gm-h3">Builds on</h3>' + (before.length ? before.map(chip).join('') : '<p class="td-empty">' + (c.grade === '2' ? 'Ideas from earlier grades.' : 'Nothing listed.') + '</p>') + '</div><div><h3 class="gm-h3">Leads to</h3>' + (after.length ? after.map(chip).join('') : '<p class="td-empty">Nothing listed yet.</p>') + '</div></div>' + (relc.length ? '<h3 class="gm-h3">Related</h3>' + relc.map(chip).join('') : '');
      var PG = window.K10_PROGRESSIONS, why = PG && PG.links ? PG.links.filter(function (l) { return l.to === c.id || l.from === c.id; }) : [];
      if (why.length) x += '<details class="gm-why"><summary>Why these connections (research)</summary><ul>' + why.map(function (l) { var o = rel(l.from === c.id ? l.to : l.from), src = (PG.sources || []).filter(function (s) { return s.key === l.source; })[0]; return '<li><b>' + esc(l.type) + ':</b> ' + esc(o ? o.title : (l.from === c.id ? l.to : l.from)) + '. ' + esc(l.why || '') + (src ? ' <small>(' + esc(src.title) + (l.where ? ', ' + esc(l.where) : '') + ')</small>' : '') + '</li>'; }).join('') + '</ul></details>';
      x += '</div></div>';
      d.innerHTML = x; $('.gm-asm[data-a="' + ai + '"]', main).appendChild(d);
      $('.gm-x', d).onclick = function () { d.remove(); if (gEl) { gEl.classList.remove('sel'); gEl.focus(); } history.replaceState(null, '', '#curriculum/g/' + grade); };
      $$('.gm-pbtn', d).forEach(function (b) { b.onclick = function () { var box = $('.gm-pform', d); box.innerHTML = ''; box.appendChild(practiceForm({ module: c.mod || c.id, pick: b.dataset.pick ? [b.dataset.pick] : null, cls: C ? C.code : undefined, sids: GM.sid ? [GM.sid] : undefined })); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); var first = box.querySelector('input'); if (first) first.focus(); }; });
      if ($('#gmAssign', d)) $('#gmAssign', d).onclick = function () { toCurriculum({ module: c.id, cls: C ? C.code : undefined, sids: GM.sid ? [GM.sid] : undefined }); };
      history.replaceState(null, '', '#curriculum/g/' + grade + '/' + encodeURIComponent(c.id));
      d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    $$('.gm-li', main).forEach(function (b) { b.onclick = function () { openC(+b.dataset.a, +b.dataset.i); }; });
    $('#gmCls').onchange = function () { GM.cls = this.value; GM.sid = ''; if (this.value) S.pref('cls', this.value); go(); };
    if ($('#gmSid')) $('#gmSid').onchange = function () { GM.sid = this.value; go(); };
    if ($('#gmTurn')) $('#gmTurn').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); this.textContent = on ? 'Stop the machine' : 'Turn the machine'; $$('svg.gr-asm', main).forEach(function (sv) { G23Gear.turn(sv, on); }); };
    function find() {
      var t = GM.q.trim().toLowerCase(), box = $('#gmFind'); if (!t) { box.hidden = true; return; }
      var hits = []; all.forEach(function (c) {
        var sk = c.skills.filter(function (p) { return (p.title + ' ' + (p.blurb || '')).toLowerCase().indexOf(t) >= 0; });
        if ((c.title + ' ' + c.standard + ' ' + c.strand).toLowerCase().indexOf(t) >= 0 || sk.length) hits.push({ c: c, sk: sk });
      });
      box.hidden = false;
      box.innerHTML = hits.length ? '<ul>' + hits.slice(0, 30).map(function (h0) { return '<li><a href="#curriculum/g/' + h0.c.grade + '/' + encodeURIComponent(h0.c.id) + '"><b>G' + esc(h0.c.grade) + ' · ' + esc(h0.c.title) + '</b> <small>' + esc(h0.c.standard) + (h0.c.kind === 'planned' ? ' · planned' : '') + (h0.sk.length ? ' · skills: ' + esc(h0.sk.slice(0, 3).map(function (p) { return p.title; }).join(', ')) + (h0.sk.length > 3 ? '…' : '') : '') + '</small></a></li>'; }).join('') + '</ul>' + (hits.length > 30 ? '<p class="td-sub">' + (hits.length - 30) + ' more: type more of the name.</p>' : '') : '<p class="td-sub">Nothing matches.</p>';
    }
    $('#gmQ').oninput = function () { GM.q = this.value; find(); }; find();
    if (focus) { asm.some(function (a, ai) { var i = a.list.map(function (c) { return c.id; }).indexOf(decodeURIComponent(focus)); if (i >= 0) { openC(ai, i); return true; } return false; }); }
    if (GM.onResize) window.removeEventListener('resize', GM.onResize);
    var tm; GM.onResize = function () { if (!$('.gm-svg', main)) { window.removeEventListener('resize', GM.onResize); return; } clearTimeout(tm); tm = setTimeout(function () { if (Math.abs(main.clientWidth - lastW) > 8) { var sel = $('.gr-gear.sel', main), sa = sel && +sel.closest('.gm-svg').dataset.a, si = sel && +sel.dataset.i; draw(); if (sel) { var n = $('.gm-svg[data-a="' + sa + '"] .gr-gear[data-i="' + si + '"]', main); if (n) n.classList.add('sel'); } } }, 150); };
    window.addEventListener('resize', GM.onResize);
  };

  routes.reports = function () {
    var h = head('Classes', 'All assignments', 'Every assignment in the demo classes, newest first.');
    S.classes().forEach(function (C) { var as = asgs(C.code); h += '<section class="td-panel"><div class="td-panel-h"><h2>' + esc(C.name) + '</h2></div>' + (as.length ? as.map(asgRow).join('') : '<p class="td-empty">Nothing assigned yet.</p>') + '</section>'; });
    main.innerHTML = h;
  };

  /* ---------- Evidence ---------- */
  routes.evidence = function (sid, m, claim) {
    if (!sid || !m || !S.student(sid) || !mod(m)) return evidenceQueue();
    var st = S.student(sid), C = S.cls(st.cls), MOD = mod(m), E = evid(sid, m), info = binfo(m);
    var ovr = S.overrides(sid, m);
    var cl = claim && E.claims.filter(function (c) { return c.id === claim; })[0];
    var h = head('Evidence · ' + esc(C.name), esc(st.pic + ' ' + st.name) + simTag(st) + ' <span class="td-h1sub">· ' + esc(info.title) + '</span>', cl ? 'Claim: ' + esc(cl.text) : 'All claims for this skill',
      '<a class="td-btn sm ghost" href="#class/' + C.code + '">← Class matrix</a>');
    // claims strip
    h += '<div class="td-claims">' + E.claims.map(function (c) { var k = cellOf(E, c.id); return '<a href="#evidence/' + sid + '/' + m + '/' + c.id + '" class="td-claim' + (c.id === claim ? ' on' : '') + '"' + (c.id === claim ? ' aria-current="true"' : '') + '>' + cellHtml(k) + '<span>' + esc(c.text) + '</span><small>' + (c.observed ? c.independent + ' right on their own, of ' + plural(c.observed, 'task') : 'no tasks yet') + '</small></a>'; }).join('') + '</div>';
    h += '<div class="td-cols"><div class="td-colmain">';
    // latest independent response
    var rel = E.records.filter(function (e) { return strictRec(e) && (!claim || e.claim === claim); });
    var last = rel[rel.length - 1];
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Latest independent response</h2>' + catBadge(E.category) + '</div>';
    if (last) {
      var right = G23Evidence.right(last);
      h += '<div class="td-resp"><div class="td-resp-q"><span class="td-ok ' + (right ? 'yes' : 'no') + '">' + (right ? '✓ Right' : '✗ Not right') + '</span> <small>' + esc({ independent: 'On their own', transfer: 'New problem', retention: 'Check-back' }[last.ev]) + ' · ' + when(last.at) + '</small><p>' + esc(last.q) + '</p>' +
        '<p class="td-ans">Answer: <b>' + esc(answerText(last)) + '</b>' + (last.method ? ' · ' + esc(G23Replay.describe(last)) : '') + (last.peeks ? ' · asked for the picture' : '') + '</p></div><div id="respFig"></div></div>';
      if (last.log && last.log.length) h += '<button type="button" class="td-btn sm" id="replayBtn">▶ Replay their work</button>';
    } else h += '<p class="td-empty">No independent response yet' + (claim ? ' on this claim' : '') + '.</p>';
    h += '</section>';
    // misconceptions
    var ml = E.mis.filter(function (x) { return x.status !== 'unconfirmed' || x.teacher; });
    if (claim) { var mc = ml.filter(function (x) { return E.misClaims[x.tag] && E.misClaims[x.tag][claim]; }); if (mc.length) ml = mc.concat(ml.filter(function (x) { return mc.indexOf(x) < 0; })); }
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Possible misconceptions</h2></div>';
    if (!ml.length) h += '<p class="td-empty">No misconception inferred for this skill.</p>';
    ml.forEach(function (x) {
      var pr = (MOD.probes || {})[x.tag], W = x.warmup && G23Warmups[x.warmup];
      h += '<article class="td-misc" data-tag="' + esc(x.tag) + '"><div class="td-misc-h"><h3>' + esc(x.label) + '</h3>' + misBadge(x) + (x.foundational ? '<span class="td-tag">foundational</span>' : '') + '</div>' +
        (x.inferred ? '<p class="td-sub">Original inference: <b>' + esc(MISS[x.inferred] || x.inferred) + '</b> · teacher ' + (x.teacher.type === 'reject' ? 'rejected' : 'confirmed') + ' it ' + when(x.teacher.at) + (x.teacher.type === 'reject' ? '. It no longer counts as a need.' : '.') + '</p>' : '') +
        '<div class="td-misc-grid"><div><h4>Evidence summary</h4><ul class="td-evl">' + (x.evidence.length ? x.evidence.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') : '<li>No details recorded.</li>') + '</ul></div>' +
        '<div><h4>Suggested probe question</h4>' + (pr ? '<p class="td-probe">“' + esc(cap(pr.screen.say)) + '”</p>' + (pr.screen.choices ? '<ul class="td-choices">' + pr.screen.choices.map(function (c, i) { c = window.G23Frac ? G23Frac.plain(c) : c; return '<li>' + (i === pr.screen.ans ? '<b>✓ ' + esc(c) + '</b> <small>(expected)</small>' : (pr.confirm || []).indexOf(i) >= 0 ? esc(c) + ' <small>(supports the inference)</small>' : esc(c)) + '</li>'; }).join('') + '</ul>' : '') : '<p class="td-sub">No prepared probe. Ask the student to explain their answer out loud, with blocks if they help.</p>') + '</div></div>' +
        '<h4>Next step</h4><p>' + nextStep(x, W, E) + (W ? ' <a class="td-linkbtn" href="g23-warmup.html?w=' + encodeURIComponent(x.warmup) + '&m=' + m + '&n=1">▶ Open the warm-up</a>' : '') + '</p>' +
        '<div class="td-actrow td-ovr-row">' +
        '<button type="button" class="td-btn sm primary" data-ovr="confirm">✔ Confirm after probe</button><button type="button" class="td-btn sm ghost" data-ovr="reject">✕ Reject inference</button><button type="button" class="td-btn sm ghost" data-ovr="note">✎ Add teacher note</button></div>' +
        '<div class="td-ovr-form" hidden><label>Note (optional for confirm or reject)<textarea rows="2" placeholder="e.g. Asked the probe at my table; she said 12 tens is 120."></textarea></label><div class="td-actrow"><button type="button" class="td-btn sm primary" data-save>Save</button><button type="button" class="td-linkbtn" data-cancel>Cancel</button></div></div></article>';
    });
    h += '<p class="td-note2">Teacher decisions are kept as an audit trail and never erase the original inference. A rejected inference stops showing as a need; a confirmed one shows as “confirmed by teacher”.</p></section>';
    h += '</div><div class="td-colside">';
    // evidence summary (dimensions)
    var D = E.dims, DL = [['independent', 'On their own'], ['supported', 'With support'], ['flexible', 'More than one way'], ['transferable', 'Somewhere new'], ['retained', 'Remembered']];
    var cf = carried(sid, m);
    h += '<section class="td-panel"><div class="td-panel-h"><h2>From earlier skills</h2></div>' + (cf.length ? '<ul class="td-carry">' + cf.map(function (c) { return '<li><a href="#evidence/' + sid + '/' + c.mod + '">' + esc(c.info.icon + ' ' + c.info.title) + '</a> ' + catBadge(c.cat) + (c.needs.length ? '<ul>' + c.needs.map(function (x) { return '<li>' + esc(x.label) + (x.confirmed ? ' <small>(confirmed by teacher)</small>' : ' <small>(likely)</small>') + '</li>'; }).join('') + '</ul>' : '') + '</li>'; }).join('') + '</ul><p class="td-sub">A gap in an earlier skill can be the real reason for a struggle here. Check it before reteaching this skill.</p>' : '<p class="td-empty">No open needs in the skills that come before this one' + ((binfo(m).after || []).length ? '' : ' (none are built yet)') + '.</p>') + '</section>';
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Evidence summary</h2></div><dl class="td-dims">' + DL.map(function (d) { var v = D[d[0]]; return '<div><dt>' + d[1] + '</dt><dd>' + dimText(v) + '</dd></div>'; }).join('') + '</dl><p class="td-sub">' + Math.round(E.minutes) + ' min of learning time' + (E.timeUp ? ' · ran out of time' : '') + '.</p></section>';
    // audit
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Audit trail</h2></div>' + auditList(ovr.slice().reverse().map(function (o) { return Object.assign({ mod: m }, o); }), false) + '</section>';
    // work in order
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Work, in order</h2></div><ol class="td-work">' + E.records.filter(function (e) { return e.ev && (e.ev !== 'probe' || e.q); }).map(function (e, i) {
      var tag = { independent: 'On their own', guided: 'Guided', visual: 'With support', transfer: 'New problem', retention: 'Check-back', probe: 'Follow-up' }[e.ev] || e.ev;
      return '<li class="' + (claim && e.claim === claim ? 'on' : '') + '"><span class="td-ok ' + (e.ev === 'probe' ? 'q' : G23Evidence.right(e) ? 'yes' : 'no') + '">' + (e.ev === 'probe' ? '?' : G23Evidence.right(e) ? '✓' : '✗') + '</span><div><small>' + esc(tag) + (e.shown ? ' · answer shown' : '') + (e.hints ? ' · ' + plural(e.hints, 'hint') : '') + '</small><div>' + esc(e.q) + (answerText(e) ? ' → ' + esc(answerText(e)) : '') + '</div>' + (e.log && e.log.length ? '<button type="button" class="td-linkbtn" data-replay="' + i + '">▶ Replay</button>' : '') + '</div></li>';
    }).join('') + '</ol></section>';
    h += '</div></div>';
    main.innerHTML = h;
    var recs = E.records.filter(function (e) { return e.ev && (e.ev !== 'probe' || e.q); });
    $$('[data-replay]').forEach(function (b) { b.onclick = function () { G23Replay.open(st, recs[+b.dataset.replay]); }; });
    if (last) {
      if ($('#replayBtn')) $('#replayBtn').onclick = function () { G23Replay.open(st, last); };
      var fin = last.log && last.log.length && last.log[last.log.length - 1].s, fig = $('#respFig');
      try {
        if (fin && typeof fin === 'object') fig.appendChild(G23BT({ skin: 'blocks', still: true, chart: true, readout: 'live', h: fin.h, t: fin.t, o: fin.o }).node);
        else if (last.answer && last.answer.total != null) fig.appendChild(G23BT({ skin: 'blocks', still: true, chart: true, readout: 'live', h: last.answer.h, t: last.answer.t, o: last.answer.o }).node);
      } catch (e) { }
      if (fig && !fig.childNodes.length) fig.remove();
    }
    $$('.td-misc').forEach(function (card) {
      var tag = card.dataset.tag, form = $('.td-ovr-form', card), type = null, x = E.mis.filter(function (y) { return y.tag === tag; })[0];
      $$('[data-ovr]', card).forEach(function (b) { b.onclick = function () { type = b.dataset.ovr; form.hidden = false; $('[data-save]', form).textContent = type === 'confirm' ? 'Save: confirmed after probe' : type === 'reject' ? 'Save: reject this inference' : 'Save note'; $('textarea', form).focus(); }; });
      $('[data-cancel]', form).onclick = function () { form.hidden = true; };
      $('[data-save]', form).onclick = function () {
        var note = $('textarea', form).value.trim(); if (type === 'note' && !note) { $('textarea', form).focus(); return; }
        S.addOverride(sid, m, { type: type, tag: tag, note: note, inferred: { status: x.inferred || x.status, evidence: x.evidence.slice() } });
        go();
      };
    });
  };
  function answerText(e) { if (e.answer == null) return ''; if (typeof e.answer === 'object') return e.answer.total != null ? 'built ' + e.answer.total : ''; if (e.kind === 'choose') return 'choice ' + (e.answer + 1); return String(e.answer); }
  function dimText(v) { if (v.status === 'unassessed') return '<span class="td-dim d-na">– Not yet assessed</span>'; if (v.status === 'due') return '<span class="td-dim d-na">📅 Check-back ' + new Date(v.due).toLocaleDateString() + '</span>'; var sym = { demonstrated: '✓', developing: '◐', notyet: '!', insufficient: '?' }[v.status] || ''; return '<span class="td-dim d-' + v.status + '">' + sym + ' ' + esc(G23Evidence.label(v.status)) + '</span> <small>' + v.right + ' of ' + v.n + '</small>'; }
  function nextStep(x, W, E) {
    if (x.status === 'rejected') return 'You rejected this inference. Carry on with the class plan; the student’s next independent answers will show whether anything is still needed.';
    if (x.confirmed || x.status === 'likely') return 'Teach to the need before more practice: ' + (W ? 'run the warm-up “' + esc(W.title) + '” with this student’s group, then ' : '') + 'assign a short follow-up (8 minutes, adaptive) and look for a right answer on a fresh question.';
    if (x.status === 'possible') return 'Ask the probe question first (at their table, or in the next session). If the answer supports the inference, confirm it; if not, reject it. Avoid re-teaching on one wrong answer.';
    if (x.status === 'improving') return 'Right on a fresh question after support. Check again in a few days with a new question before calling it secure.';
    return E.category.key === 'secure' ? 'Secure: extend to the next skill.' : 'Keep collecting independent evidence.';
  }
  function evidenceQueue() {
    var h = head('Evidence', 'Inferences to review', 'Each item is a hypothesis from a student’s answers. Open it to see the evidence, ask the probe, and confirm or reject it.');
    var items = [];
    S.classes().forEach(function (C) { C.students.forEach(function (st) { mods().forEach(function (b) { var E = evid(st.sid, b.id); if (!E || !E.started) return; E.mis.forEach(function (x) { if (x.status === 'unconfirmed' && !x.teacher) return; items.push({ C: C, st: st, b: b, x: x }); }); }); }); });
    var order = { likely: 0, possible: 1, improving: 2, rejected: 3 };
    items.sort(function (a, b) { return (a.x.confirmed ? 0.5 : order[a.x.status] || 0) - (b.x.confirmed ? 0.5 : order[b.x.status] || 0); });
    h += '<section class="td-panel"><table class="td-table"><thead><tr><th>Student</th><th>Class</th><th>Skill</th><th>Possible misconception</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
      (items.length ? items.map(function (it) { return '<tr><td><b>' + it.st.pic + ' ' + esc(it.st.name) + '</b>' + simTag(it.st) + '</td><td>' + esc(it.C.name) + '</td><td>' + esc(it.b.icon + ' ' + it.b.title) + '</td><td>' + esc(it.x.label) + '</td><td>' + misBadge(it.x) + '</td><td><a class="td-btn sm ghost" href="#evidence/' + it.st.sid + '/' + it.b.id + '">Review</a></td></tr>'; }).join('') : '<tr><td colspan="6" class="td-empty">Nothing to review.</td></tr>') + '</tbody></table>' +
      '<p class="td-note2">Possible = one wrong answer, not yet investigated. Likely = a follow-up question supported it. Improving = right on a fresh question after support.</p></section>';
    main.innerHTML = h;
  }

  /* ---------- Live ---------- */
  routes.live = function (aid) {
    var all = []; S.classes().forEach(function (C) { all = all.concat(asgs(C.code)); });
    all = all.filter(function (a) { return mod(a.module); }).sort(function (a, b) { return b.at - a.at; });
    var a = S.assignment(aid) || all[0];
    if (!a) { main.innerHTML = head('Live', 'Live', '') + '<p class="td-empty">Nothing assigned yet.</p>'; return; }
    var C = S.cls(a.cls), MOD = mod(a.module), proj = !!S.pref('proj'), groups = S.groups(a.id), nudges = S.nudges(a.id);
    if (proj) document.body.classList.add('td-proj');
    var rows = studsOf(a).map(function (st) { var act = activity(st, a); return { st: st, act: act, att: act.key === 'notstarted' ? [] : repeated(act, MOD) }; });
    var cnt = { working: 0, idle: 0, finished: 0, notstarted: 0 }; rows.forEach(function (r) { cnt[r.act.key]++; });
    var h = head('Live · ' + esc(C.name), esc(a.title || MOD.title), MODEN[a.mode] + ' · ' + a.minutes + ' min · assigned ' + ago(a.at),
      '<label class="td-pick">Assignment <select id="asgSel">' + all.map(function (x) { return '<option value="' + x.id + '"' + (x.id === a.id ? ' selected' : '') + '>' + esc(S.cls(x.cls).name + ' · ' + (x.title || x.module)) + '</option>'; }).join('') + '</select></label>' +
      '<button type="button" class="td-btn sm' + (proj ? ' primary' : ' ghost') + '" id="proj" aria-pressed="' + proj + '">' + (proj ? '✕ Exit projector' : '🖥 Projector') + '</button>');
    h += '<div class="td-banner"><b>Activity, not mastery.</b> These states only show what students are doing right now (from the time of their last answer). They say nothing about what a student understands.</div>';
    h += '<div class="td-livecounts">' + ['working', 'idle', 'finished', 'notstarted'].map(function (k) { return '<span class="td-act a-' + k + '"><i aria-hidden="true">' + ACT[k][0] + '</i> ' + ACT[k][1] + ' <b>' + cnt[k] + '</b></span>'; }).join('') +
      '<span class="td-spacer"></span><button type="button" class="td-linkbtn td-tonly" id="simLive" title="Demo only: makes simulated students look active now">Simulate activity (demo)</button><button type="button" class="td-linkbtn" id="refresh">↻ Refresh</button></div>';
    h += '<div class="td-tiles">' + rows.map(function (r) {
      var st = r.st, act = r.act, nd = nudges.filter(function (n) { return n.sid === st.sid; })[0];
      return '<div class="td-tile a-' + act.key + (r.att.length ? ' att' : '') + '"><label class="td-tonly td-tsel"><input type="checkbox" class="gsel" value="' + st.sid + '" aria-label="Select ' + esc(st.name) + ' for a group"></label>' +
        '<div class="td-tile-who"><span class="td-bigpic">' + st.pic + '</span><span class="td-tname">' + (proj ? '<b>' + esc(initials(st.name)) + '</b>' : '<b>' + esc(st.name) + '</b>' + simTag(st)) + '</span></div>' +
        '<span class="td-act a-' + act.key + '"><i aria-hidden="true">' + ACT[act.key][0] + '</i> ' + ACT[act.key][1] + '</span>' +
        '<small class="td-tmeta">' + (act.key === 'notstarted' ? 'No answers yet' : plural(act.n, 'answer') + ' · last ' + ago(act.last) + (act.timeUp ? ' · time up' : '')) + '</small>' +
        (r.att.length ? '<div class="td-attn td-tonly"><b>⚠ Needs attention</b>' + r.att.map(function (t) { return '<span>Same error ' + t.n + '×: ' + esc(t.label) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="td-tonly td-tact">' + (act.key !== 'finished' ? '<button type="button" class="td-btn xs ghost" data-nudge="' + st.sid + '">' + (nd ? '↻ Nudge again' : '👋 Nudge') + '</button>' : '') + '<a class="td-linkbtn" href="#evidence/' + st.sid + '/' + a.module + '">Evidence</a></div>' +
        (nd ? '<small class="td-tonly td-nudged">Nudged ' + ago(nd.at) + ' (logged)</small>' : '') + '</div>';
    }).join('') + '</div>';
    h += '<section class="td-panel td-tonly"><div class="td-panel-h"><h2>Temporary groups</h2><span class="td-sub">For this lesson only. They do not change assignments or evidence.</span></div>' +
      '<div class="td-actrow"><input type="text" id="gname" class="td-input" placeholder="Group name (e.g. Table 2: scales)" aria-label="Group name"><button type="button" class="td-btn sm primary" id="gadd">Make group from selected</button><button type="button" class="td-btn sm ghost" id="gsug">Suggest groups from activity</button>' + (groups.length ? '<button type="button" class="td-linkbtn" id="gclr">Clear all groups</button>' : '') + '</div>' +
      '<div class="td-groups">' + (groups.length ? groups.map(function (g, i) { return '<div class="td-group"><b>' + esc(g.name) + '</b><span>' + g.sids.map(function (s) { var x = S.student(s); return x ? x.pic + ' ' + esc(x.name) : ''; }).join(', ') + '</span><button type="button" class="td-linkbtn" data-gdel="' + i + '">Remove</button></div>'; }).join('') : '<p class="td-empty">No groups yet. Tick students above, name the group, and make it.</p>') + '</div></section>';
    h += '<p class="td-note2 td-tonly">Nudge is a demo: it is logged with the time, and no message is sent to a student’s device. Working = an answer in the last 2 minutes; Idle = started, nothing in the last 2 minutes; Finished = submitted or out of time.</p>';
    main.innerHTML = h;
    $('#asgSel').onchange = function () { location.hash = '#live/' + this.value; };
    $('#proj').onclick = function () { S.pref('proj', !proj); go(); };
    $('#refresh').onclick = go;
    $('#simLive').onclick = function () { var n = window.G23SeedLive ? G23SeedLive(S, a) : 0; go(); if (!n) alert('No unfinished simulated students in this assignment.'); };
    $$('[data-nudge]').forEach(function (b) { b.onclick = function () { S.nudge(a.id, b.dataset.nudge, 'Keep going'); go(); }; });
    $('#gadd').onclick = function () {
      var sids = $$('.gsel:checked').map(function (b) { return b.value; }); if (!sids.length) { alert('Tick at least one student first.'); return; }
      var g = S.groups(a.id); g.push({ name: $('#gname').value.trim() || 'Group ' + (g.length + 1), sids: sids }); S.setGroups(a.id, g); go();
    };
    $('#gsug').onclick = function () {
      var g = [], att = rows.filter(function (r) { return r.att.length; }), byTag = {};
      att.forEach(function (r) { (byTag[r.att[0].label] = byTag[r.att[0].label] || []).push(r.st.sid); });
      Object.keys(byTag).forEach(function (k) { g.push({ name: 'Check-in: ' + k, sids: byTag[k] }); });
      var fin = rows.filter(function (r) { return r.act.key === 'finished' && !r.att.length; }).map(function (r) { return r.st.sid; }); if (fin.length) g.push({ name: 'Finished: discuss strategies', sids: fin });
      var ns = rows.filter(function (r) { return r.act.key === 'notstarted' || r.act.key === 'idle'; }).filter(function (r) { return !r.att.length; }).map(function (r) { return r.st.sid; }); if (ns.length) g.push({ name: 'Get started with me', sids: ns });
      S.setGroups(a.id, g); go();
    };
    if ($('#gclr')) $('#gclr').onclick = function () { S.setGroups(a.id, []); go(); };
    $$('[data-gdel]').forEach(function (b) { b.onclick = function () { var g = S.groups(a.id); g.splice(+b.dataset.gdel, 1); S.setGroups(a.id, g); go(); }; });
  };

  /* ---------- Assessments ---------- */
  routes.assessments = function (aid) {
    var all = []; S.classes().forEach(function (C) { all = all.concat(asgs(C.code).filter(function (a) { return a.mode === 'assess' && mod(a.module); })); });
    all.sort(function (a, b) { return b.at - a.at; });
    var h = head('Assessments', 'Assessments', 'Assess-mode assignments: independent questions only, no hints or pictures. Bars count students per claim.', '<a class="td-btn sm ghost" href="#curriculum">+ Assign an assessment</a>');
    if (!all.length) { main.innerHTML = h + '<p class="td-empty">No assess-mode assignments yet. In Curriculum, open Additional settings and choose Assess.</p>'; return; }
    var a = S.assignment(aid) && S.assignment(aid).mode === 'assess' ? S.assignment(aid) : all[0], C = S.cls(a.cls), MOD = mod(a.module);
    h += '<div class="td-tabs" role="tablist">' + all.map(function (x) { return '<a role="tab" href="#assessments/' + x.id + '" aria-selected="' + (x.id === a.id) + '">' + esc(S.cls(x.cls).name + ' · ' + (x.title || x.module)) + '<small>' + new Date(x.at).toLocaleDateString() + '</small></a>'; }).join('') + '</div>';
    var rows = studsOf(a).map(function (st) { return { st: st, E: evid(st.sid, a.module, a) }; }), took = rows.filter(function (r) { return r.E.started; });
    var claims = Object.keys(MOD.claims || {});
    var per = claims.map(function (id) { var c = { secure: [], dev: [], support: [], na: [] }; rows.forEach(function (r) { c[r.E.started ? cellOf(r.E, id) : 'na'].push(r.st); }); return { id: id, text: MOD.claims[id], c: c }; });
    // a gap: support on any claim, or developing once there is enough independent work to judge (not just a slow start)
    var gap = took.filter(function (r) { var enough = r.E.records.filter(strictRec).length >= 3; return claims.some(function (id) { var k = cellOf(r.E, id); return k === 'support' || (k === 'dev' && enough); }); }).map(function (r) { return r.st; });
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Concept evidence by claim</h2><span class="td-sub">' + took.length + ' of ' + rows.length + ' students have answers · ' + esc(C.name) + '</span></div>' +
      '<div class="td-legend">' + ['secure', 'dev', 'support', 'na'].map(function (k) { return cellHtml(k); }).join('') + '</div>' +
      '<div class="td-bars">' + per.map(function (p, i) {
        var n = rows.length, need = p.c.support.concat(p.c.dev);
        return '<div class="td-barrow"><div class="td-bar-l"><b>' + esc(p.text) + '</b><small>' + ['secure', 'dev', 'support', 'na'].map(function (k) { return p.c[k].length + ' ' + CELL[k][1].toLowerCase(); }).join(' · ') + '</small></div>' +
          '<div class="td-bar" role="img" aria-label="' + esc(p.text + ': ' + ['secure', 'dev', 'support', 'na'].map(function (k) { return p.c[k].length + ' ' + CELL[k][1]; }).join(', ')) + '">' + ['secure', 'dev', 'support', 'na'].map(function (k) { var w = p.c[k].length / n * 100; return w ? '<span class="c-' + k + '" style="width:' + w + '%" title="' + esc(CELL[k][1] + ': ' + p.c[k].map(function (s) { return s.name; }).join(', ')) + '">' + (w >= 9 ? CELL[k][0] + ' ' + p.c[k].length : '') + '</span>' : ''; }).join('') + '</div>' +
          '<div class="td-bar-r">' + (need.length ? '<button type="button" class="td-btn xs ghost" data-repair="' + i + '">Repair · ' + need.length + '</button>' : '<span class="td-sub">—</span>') + '</div></div>';
      }).join('') + '</div></section>';
    h += '<section class="td-panel td-repair"><div><h2>Targeted repair</h2><p>' + (gap.length ? plural(gap.length, 'student') + ' showed a gap on at least one claim: <b>' + esc(names(gap)) + '</b>. Repair assigns the same skill in Adaptive mode, so each student gets a follow-up question and a short lesson only where their answers point.' : 'No gaps among the students who have answered so far.') + '</p></div>' +
      (gap.length ? '<div class="td-actrow"><button type="button" class="td-btn primary" id="repairAll">Assign targeted repair (' + gap.length + ')</button><button type="button" class="td-btn ghost" id="repairAdj">Adjust first</button></div><div id="repDone" class="td-done" aria-live="polite"></div>' : '') + '</section>';
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Students</h2></div><table class="td-table"><thead><tr><th>Student</th><th>Overall</th><th>Gaps</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>' + rows.map(function (r) {
      var gs = claims.filter(function (id) { var k = cellOf(r.E, id); return k === 'support' || k === 'dev'; });
      return '<tr><td><b>' + r.st.pic + ' ' + esc(r.st.name) + '</b>' + simTag(r.st) + '</td><td>' + catBadge(r.E.category) + '</td><td>' + (gs.length ? gs.map(function (id) { return '<span class="td-chip">' + esc(MOD.claims[id]) + '</span>'; }).join('') : r.E.started ? '<span class="td-sub">None</span>' : '<span class="td-sub">Not started</span>') + '</td><td>' + (r.E.started ? '<a class="td-linkbtn" href="#evidence/' + r.st.sid + '/' + a.module + '">Evidence</a>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></section>';
    main.innerHTML = h;
    function spec(sids, why) { return { cls: a.cls, module: a.module, mode: 'adaptive', minutes: 10, sids: sids, title: (binfo(a.module).title) + ' (targeted repair)', reason: why }; }
    if ($('#repairAll')) {
      $('#repairAll').onclick = function () { var x = doAssign(spec(gap.map(function (s) { return s.sid; })), this); $('#repDone').innerHTML = '✓ Assigned in Adaptive mode to ' + esc(names(gap)) + '. <a href="g23-report.html?a=' + x.id + '">Open the report</a> · <a href="#live/' + x.id + '">Watch live</a>'; };
      $('#repairAdj').onclick = function () { toCurriculum(spec(gap.map(function (s) { return s.sid; }), 'Targeted repair after the assessment: ' + plural(gap.length, 'student') + ' with gaps. Adaptive is selected.')); };
    }
    $$('[data-repair]').forEach(function (b) { b.onclick = function () { var p = per[+b.dataset.repair], need = p.c.support.concat(p.c.dev); toCurriculum(spec(need.map(function (s) { return s.sid; }), 'Targeted repair for “' + p.text + '”: ' + names(need) + '. Adaptive is selected.')); }; });
  };

  /* ---------- Teaching Studio ---------- */
  routes.studio = function (m, code) {
    var C = S.cls(code) || curCls(); var lastA = asgs(C.code).filter(function (a) { return mod(a.module); })[0];
    m = mod(m) ? m : lastA ? lastA.module : mods()[0].id;
    var MOD = mod(m), info = binfo(m), rows = C.students.map(function (st) { return { st: st, E: evid(st.sid, m) }; });
    var nl = needList(rows), top = nl.filter(function (n) { return n.m.warmup && G23Warmups[n.m.warmup]; })[0];
    var wkey = top ? top.m.warmup : Object.keys(G23Warmups).filter(function (k) { return G23Warmups[k].skill === m; })[0], W = wkey && G23Warmups[wkey];
    var grp = { secure: [], dev: [], gaps: [], none: [] }; rows.forEach(function (r) { grp[r.E.category.key].push(r); });
    var asgM = asgs(C.code).filter(function (a) { return a.module === m; })[0];
    var h = head('Teaching Studio', esc(info.icon + ' ' + info.title), 'Plan the next lesson for ' + esc(C.name) + ' from the evidence.',
      '<label class="td-pick">Skill <select id="stMod">' + mods().map(function (b) { return '<option value="' + b.id + '"' + (b.id === m ? ' selected' : '') + '>' + esc(b.title) + '</option>'; }).join('') + '</select></label>' + classPicker(C.code, 'stCls'));
    h += '<div class="td-cols"><div class="td-colmain">';
    h += '<section class="td-panel td-starter"><div class="td-kicker">Recommended starter · 5 minutes</div>' + (W ? '<h2>' + esc(W.title) + '</h2><p class="td-sub">' + (top ? 'Chosen because ' + plural(top.who.length, 'student') + ' showed this need (' + mixText(top) + '): ' + esc(top.m.label.toLowerCase()) + ' (' + esc(names(top.who.map(function (w) { return w.st; }))) + ').' : 'No shared misconception in this class yet, so this is the general starter for the skill.') + '</p><p><b>Launch:</b> ' + esc(W.launch) + '</p>' +
      '<div class="td-actrow"><a class="td-btn primary" href="g23-warmup.html?w=' + encodeURIComponent(wkey) + '&m=' + m + (top ? '&n=' + top.who.length : '') + '">▶ Open the warm-up</a></div>' : '<p class="td-empty">No prepared warm-up for this skill yet.</p>') + '</section>';
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Differentiated groups</h2><span class="td-sub">From each student’s evidence on this skill</span></div><div class="td-grp3">' +
      [['secure', '✓ Secure', 'Extend: a harder problem or the next skill' + (info.next && mod(info.next) ? ' (' + binfo(info.next).title + ')' : '') + '.'], ['dev', '◐ Developing', 'Practise with a partner; explain each step out loud.'], ['gaps', '! Support', 'Small group with the teacher and concrete materials.']].map(function (g) {
        return '<div class="td-grp g-' + g[0] + '"><h3>' + g[1] + ' <small>' + grp[g[0]].length + '</small></h3><p class="td-sub">' + g[2] + '</p><ul>' + (grp[g[0]].length ? grp[g[0]].map(function (r) { var o = openMis(r.E)[0]; return '<li>' + r.st.pic + ' <a href="#evidence/' + r.st.sid + '/' + m + '">' + esc(r.st.name) + '</a>' + (o ? '<small> · ' + esc(o.label) + '</small>' : '') + '</li>'; }).join('') : '<li class="td-sub">No one</li>') + '</ul></div>';
      }).join('') + '</div>' + (grp.none.length ? '<p class="td-sub">Not yet assessed: ' + esc(names(grp.none.map(function (r) { return r.st; }))) + '.</p>' : '') + '</section>';
    h += '</div><div class="td-colside">';
    h += '<section class="td-panel"><div class="td-panel-h"><h2>Ready resources</h2></div><ul class="td-res">' +
      (W ? '<li><a href="g23-warmup.html?w=' + encodeURIComponent(wkey) + '&m=' + m + '">📄 Warm-up page</a><small>Teacher notes, moves and talk prompts</small></li><li><a href="g23-warmup.html?w=' + encodeURIComponent(wkey) + '&m=' + m + '&proj=1" target="_blank" rel="noopener">🖥 Projector demo</a><small>Opens in a new tab with teacher notes hidden</small></li>' : '') +
      (asgM ? '<li><a href="g23-report.html?a=' + asgM.id + '">📊 Latest report</a><small>' + esc(asgM.title || asgM.module) + ' · ' + new Date(asgM.at).toLocaleDateString() + '</small></li>' : '<li class="td-sub">No report yet: this skill has not been assigned to ' + esc(C.name) + '.</li>') +
      '<li><a href="#class/' + C.code + '" data-mf="' + m + '">▦ Class matrix for this skill</a><small>Claim by claim</small></li></ul></section>';
    var tl = S.taught(C.code, m);
    h += '<section class="td-panel"><div class="td-panel-h"><h2>After the lesson</h2></div><button type="button" class="td-btn primary" id="taught">✓ Mark as taught</button>' +
      '<p class="td-note2"><b>This does not change mastery.</b> It records that you taught the lesson. Only students’ own independent work changes their evidence.</p>' +
      (tl.length ? '<ol class="td-audit">' + tl.slice(0, 5).map(function (t) { return '<li><b>Taught</b><small>' + esc(t.by) + ' · ' + when(t.at) + '</small></li>'; }).join('') + '</ol>' : '') + '</section>';
    h += '</div></div>';
    main.innerHTML = h;
    $('#stMod').onchange = function () { location.hash = '#studio/' + this.value + '/' + C.code; };
    $('#stCls').onchange = function () { S.pref('cls', this.value); location.hash = '#studio/' + m + '/' + this.value; };
    $$('[data-mf]').forEach(function (x) { x.onclick = function () { S.pref('mf.' + C.code, x.dataset.mf); }; });
    $('#taught').onclick = function () { S.markTaught(C.code, m); go(); };
  };

  /* ---------- start: load every built module, then route ---------- */
  var left = BUILT.length;
  function ready() { loadWarmups(); window.addEventListener('hashchange', go); go(); }
  if (!left) ready();
  BUILT.forEach(function (b) { var s = document.createElement('script'); s.src = 'g23/modules/' + b.id + '.js?v=20261205h'; s.onload = s.onerror = function () { if (--left === 0) ready(); }; document.body.appendChild(s); });
  window.G23Dash = { go: go, evid: evid, cellOf: cellOf, recommendations: recommendations, practiceForm: practiceForm };
})();
