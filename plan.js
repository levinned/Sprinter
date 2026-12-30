// Trainingspläne für Sprintbahn. Werte stammen aus den Studien, die im Bereich "Warum dieser Plan?" stehen.
// build(cfg) liefert 8 Wochen mit Einheiten; jede Einheit besteht aus Blöcken.
(function () {
  const EX = {
    pogo: { name: "Pogo-Sprünge", how: "Auf der Stelle federn, Beine fast gestreckt, nur aus den Fußgelenken. Kurzer Bodenkontakt, wie ein Flummi." },
    broad: { name: "Standweitsprung", how: "Aus dem Stand so weit wie möglich nach vorne springen, Arme mitschwingen, sicher landen. Kurz neu aufstellen." },
    bounds: { name: "Sprunglauf (Bounds)", how: "Große, federnde Sprungschritte nach vorne, ca. 20 m. Knie nach vorne-oben, kräftig vom Boden abdrücken." },
    hops: { name: "Einbeinige Sprünge", how: "3 Sprünge hintereinander auf einem Bein nach vorne, dann Beinwechsel. Ein Satz = 3 pro Bein." },
    squat: { name: "Kniebeuge (Langhantel)", how: "Hüftbreit stehen, runter bis die Oberschenkel mindestens waagrecht sind, Rücken gerade, kraftvoll hoch." },
    rdl: { name: "Rumänisches Kreuzheben", how: "Knie leicht gebeugt, Hüfte nach hinten schieben, Hantel nah an den Beinen bis unter die Knie, dann Hüfte nach vorne." },
    bss: { name: "Bulgarische Split-Kniebeuge", how: "Hinterer Fuß auf einer Bank, vorderes Bein beugen bis das hintere Knie fast den Boden berührt, hochdrücken." },
    calf: { name: "Wadenheben einbeinig", how: "Auf einer Stufe stehen, Ferse tief absenken, dann so hoch wie möglich auf die Zehen. Oben kurz halten." },
    hipthrust: { name: "Hip Thrust", how: "Schultern auf einer Bank, Hantel auf der Hüfte. Hüfte hochdrücken bis der Körper gerade ist, Po fest anspannen." },
    stepup: { name: "Step-ups", how: "Ein Fuß auf Bank oder Stuhl, nur mit diesem Bein hochdrücken, langsam wieder runter." },
    slrdl: { name: "Einbeiniges Kreuzheben", how: "Auf einem Bein stehen, Oberkörper nach vorne kippen und das freie Bein gerade nach hinten heben, Rücken gerade." },
    jumpsquat: { name: "Sprungkniebeugen", how: "Halbe Kniebeuge, dann explosiv so hoch wie möglich springen, weich landen, kurz neu aufstellen." },
    nordic: { name: "Nordic Hamstring Curls", how: "Knie auf weicher Unterlage, Füße unter ein Sofa oder eine Stange klemmen (oder jemand hält sie). Körper gerade lassen und langsam nach vorne sinken, so lange wie möglich bremsen. Mit den Händen abfangen und zurückdrücken." },
  };

  const WARMUP = [
    "5 Min locker joggen",
    "Beinpendel vor/zurück und seitlich, je 10 pro Bein",
    "Ausfallschritte mit Oberkörperdrehung, 2 × 6 pro Seite",
    "Kniehebelauf und Anfersen, je 2 × 15 m",
    "A-Skips: Hopserlauf mit hohem Knie, 2 × 20 m",
    "B-Skips: wie A-Skips, das Bein nach vorne strecken und aktiv nach unten ziehen, 2 × 20 m",
    "3 Steigerungsläufe über 60 m: von locker auf ca. 90 % steigern, zurückgehen",
  ];
  const WARMUP_SHORT = [
    "5 Min locker joggen",
    "Beinpendel vor/zurück und seitlich, je 10 pro Bein",
    "Kniebeugen und Ausfallschritte ohne Gewicht, je 10",
    "2 Steigerungsläufe über 50 m bis ca. 80 %",
  ];

  // Pause nach der Faustregel aus Haugen 2019: 1–2 Min pro Sekunde Vollgas, Beschleunigung 2–7 Min
  const rest = (d) => d <= 20 ? 120 : d <= 40 ? 180 : d <= 50 ? 240 : d <= 60 ? 300 : d <= 80 ? 480 : d <= 100 ? 600 : d <= 120 ? 720 : 900;

  const RUN = {
    acc: (dist, reps) => ({ type: "run", mode: "timed", dist, reps, rest: rest(dist), title: `Beschleunigung ${dist} m`,
      how: "Hochstart oder 3-Punkt-Start (eine Hand am Boden). Beim Startschuss los, die ersten Schritte kräftig nach hinten unten in den Boden drücken, Oberkörper leicht nach vorne." }),
    max: (dist, reps) => ({ type: "run", mode: "timed", dist, reps, rest: rest(dist), title: `Sprint ${dist} m`,
      how: "Vollgas aus dem Hochstart. Nach ca. 30 m aufrichten und locker schnell bleiben: Schultern und Gesicht entspannt." }),
    se: (dist, reps) => ({ type: "run", mode: "timed", dist, reps, rest: rest(dist), title: `Sprint-Ausdauer ${dist} m`,
      how: "Mit ca. 95 % laufen: schnell, aber locker. Mach die volle Pause, auch wenn du dich früher bereit fühlst." }),
    hill: (dist, reps) => ({ type: "run", mode: "count", dist, reps, rest: dist <= 15 ? 120 : 150, title: `Bergsprint ${dist} m`,
      how: "Leichter Hügel mit etwa 5–10 % Steigung. Vollgas hoch, Knie hoch, Arme aktiv, langsam zurückgehen. Die App stoppt diese Läufe nicht, weil Bergzeiten nicht mit der Ebene vergleichbar sind." }),
    fly: (dist, reps, build) => ({ type: "run", mode: "count", dist, reps, rest: dist <= 20 ? 240 : 300, title: `Fliegend ${dist} m`,
      how: `${build} m Anlauf locker steigern, dann ${dist} m Vollgas, danach auslaufen. Markiere Anfang und Ende der Vollgas-Strecke, z.B. mit deinen Schuhen oder einer Flasche. Fliegende Sprints kann man allein nicht stoppen, deshalb zählt die App nur.` }),
    tempo: (reps) => ({ type: "run", mode: "count", dist: 100, reps, rest: 60, title: "Tempoläufe 100 m",
      how: "Nur ca. 65 % deines Tempos: flüssig und entspannt, am besten auf Rasen. Zurückgehen ist die Pause." }),
    test: (dist, reps) => ({ type: "run", mode: "timed", test: true, dist, reps, rest: Math.max(180, rest(dist)), title: `Test ${dist} m`,
      how: "Volle Pause, dann Vollgas aus dem Hochstart. Deine beste Zeit zählt als Testergebnis." }),
  };

  function plyo(c) {
    if (!c) return null;
    const left = Math.max(0, c - 35);
    const b = Math.max(1, Math.round(left * 0.55 / 8)), h = Math.max(1, Math.round(left * 0.45 / 6));
    const total = 20 + 15 + b * 8 + h * 6;
    return { type: "list", title: `Sprünge · ca. ${total} Bodenkontakte`,
      note: "Mit frischen Beinen auf Rasen oder Bahn, nicht auf Beton. Lieber wenige saubere Sprünge als viele müde. 1–2 Min Pause zwischen Sätzen.",
      items: [
        { ex: "pogo", sets: 2, reps: "10" },
        { ex: "broad", sets: 3, reps: "5" },
        { ex: "bounds", sets: b, reps: "ca. 8 Sprünge" },
        { ex: "hops", sets: h, reps: "3 pro Bein" },
      ] };
  }

  const STRENGTH = {
    gym: {
      1: { note: "Gewicht so wählen, dass noch 2 Wiederholungen gehen würden. 2–3 Min Pause zwischen Sätzen.",
        items: [["squat", 3, "8"], ["rdl", 3, "8"], ["bss", 2, "8 pro Bein"], ["calf", 3, "12 pro Bein"]] },
      d: { note: "Leichte Woche: nur 2 Sätze, gleiches Gewicht wie letzte Woche.",
        items: [["squat", 2, "8"], ["rdl", 2, "8"], ["bss", 2, "8 pro Bein"], ["calf", 2, "12 pro Bein"]] },
      2: { note: "Schwerer: Gewicht, mit dem noch 1–2 Wiederholungen gehen würden. 3 Min Pause, lange Pausen bringen hier mehr.",
        items: [["squat", 4, "4"], ["rdl", 3, "5"], ["hipthrust", 3, "6"], ["calf", 3, "10 pro Bein"]] },
      t: { note: "Taper: leicht und explosiv. Bei der Kniebeuge ca. 60 % deines Maximalgewichts, so schnell wie möglich hoch.",
        items: [["squat", 3, "3 explosiv"], ["hipthrust", 2, "5 explosiv"], ["calf", 2, "10 pro Bein"]] },
    },
    home: {
      1: { note: "Ohne Geräte. Langsam runter, kräftig hoch. 1–2 Min Pause zwischen Sätzen.",
        items: [["bss", 3, "10 pro Bein"], ["slrdl", 3, "10 pro Bein"], ["stepup", 3, "10 pro Bein"], ["calf", 3, "15 pro Bein"]] },
      d: { note: "Leichte Woche: nur 2 Sätze.",
        items: [["bss", 2, "10 pro Bein"], ["slrdl", 2, "10 pro Bein"], ["stepup", 2, "10 pro Bein"], ["calf", 2, "15 pro Bein"]] },
      2: { note: "Schwerer: nimm einen Rucksack mit Büchern oder Wasserflaschen. 2–3 Min Pause.",
        items: [["bss", 4, "6 pro Bein, mit Rucksack"], ["slrdl", 3, "8 pro Bein, langsam"], ["stepup", 3, "6 pro Bein, explosiv"], ["calf", 3, "12 pro Bein, mit Rucksack"]] },
      t: { note: "Taper: wenig, aber explosiv.",
        items: [["jumpsquat", 2, "5"], ["stepup", 2, "5 pro Bein, explosiv"], ["calf", 2, "10 pro Bein"]] },
    },
  };
  const STR_PHASE = [1, 1, 1, "d", 2, 2, 2, "t"];

  function strength(week, gym) {
    const s = STRENGTH[gym ? "gym" : "home"][STR_PHASE[week - 1]];
    return { type: "list", title: gym ? "Kraft (Studio)" : "Kraft (zuhause)", note: s.note,
      items: s.items.map(([ex, sets, reps]) => ({ ex, sets, reps })) };
  }
  const nordic = (n) => n ? { type: "list", title: "Nordic Curls",
    note: "Schützt die Oberschenkelrückseite vor Zerrungen. Am Anfang ist schon 1 Sekunde Bremsen gut, das wird jede Woche mehr.",
    items: [{ ex: "nordic", sets: n[0], reps: String(n[1]) }] } : null;
  const warm = (short) => ({ type: "warmup", title: short ? "Aufwärmen (kurz)" : "Aufwärmen · ca. 15 Min", steps: short ? WARMUP_SHORT : WARMUP });
  const cool = { type: "cool", title: "Auslaufen", text: "5 Min locker traben oder gehen, dann die Beine ausschütteln." };

  const PHASE = ["Aufbau", "Aufbau", "Aufbau", "Leichte Woche + Test", "Steigern", "Steigern", "Steigern", "Taper + Endtest"];

  // Wochen: A = schnelle Einheit 1, B = Kraft & Sprünge, C = schnelle Einheit 2
  const PLANS = {
    kurz: {
      name: "Kurzsprint", range: "30–100 m", cTitle: "Topspeed",
      tests: [[30, 3], [60, 2]],
      weeks: [
        { A: { test: 1 }, B: { plyo: 50, nord: [2, 5] }, C: { runs: [["hill", 15, 6], ["fly", 20, 2, 20]] } },
        { A: { runs: [["acc", 20, 6]], plyo: 80 }, B: { plyo: 70, nord: [2, 6] }, C: { runs: [["hill", 20, 6], ["fly", 20, 3, 20]] } },
        { A: { runs: [["acc", 30, 6]], plyo: 90 }, B: { plyo: 90, nord: [3, 6] }, C: { runs: [["hill", 25, 5], ["fly", 20, 4, 20]], nord: [2, 6] } },
        { A: { runs: [["acc", 30, 4]], plyo: 50 }, B: { plyo: 40, nord: [2, 6] }, C: { test: 1 } },
        { A: { runs: [["acc", 30, 5], ["acc", 40, 3]], plyo: 90 }, B: { plyo: 100, nord: [3, 8] }, C: { runs: [["hill", 25, 6], ["fly", 30, 3, 25]], nord: [2, 8] } },
        { A: { runs: [["acc", 40, 4], ["acc", 50, 2]], plyo: 100 }, B: { plyo: 100, nord: [3, 8] }, C: { runs: [["fly", 30, 4, 25], ["max", 60, 2]], nord: [2, 8] } },
        { A: { runs: [["acc", 30, 3], ["acc", 40, 3], ["acc", 50, 1]], plyo: 90 }, B: { plyo: 80, nord: [3, 10] }, C: { runs: [["fly", 30, 4, 25], ["max", 80, 2]], nord: [2, 10] } },
        { A: { runs: [["acc", 30, 4]], plyo: 40 }, B: { nord: [2, 5] }, C: { test: 1 } },
      ],
    },
    lang: {
      name: "Langsprint", range: "100–200 m", cTitle: "Sprint-Ausdauer",
      tests: [[30, 2], [100, 1], [200, 1]],
      weeks: [
        { A: { test: 1 }, B: { plyo: 50, nord: [2, 5], tempo: 6 }, C: { runs: [["acc", 20, 4], ["se", 80, 3]] } },
        { A: { runs: [["acc", 30, 6]], plyo: 80 }, B: { plyo: 70, nord: [2, 6], tempo: 8 }, C: { runs: [["se", 100, 3]] } },
        { A: { runs: [["acc", 40, 5]], plyo: 90 }, B: { plyo: 90, nord: [3, 6], tempo: 10 }, C: { runs: [["se", 100, 4]], nord: [2, 6] } },
        { A: { runs: [["acc", 30, 4]], plyo: 50 }, B: { plyo: 40, nord: [2, 6], tempo: 6 }, C: { test: 1 } },
        { A: { runs: [["acc", 40, 4], ["max", 60, 2]], plyo: 90 }, B: { plyo: 100, nord: [3, 8], tempo: 10 }, C: { runs: [["se", 120, 3]], nord: [2, 8] } },
        { A: { runs: [["acc", 40, 3], ["max", 60, 2]], plyo: 100 }, B: { plyo: 100, nord: [3, 8], tempo: 12 }, C: { runs: [["se", 150, 2], ["se", 100, 1]], nord: [2, 8] } },
        { A: { runs: [["acc", 40, 4]], plyo: 90 }, B: { plyo: 80, nord: [3, 10], tempo: 10 }, C: { runs: [["se", 150, 2], ["se", 100, 2]], nord: [2, 10] } },
        { A: { runs: [["acc", 30, 4]], plyo: 40 }, B: { nord: [2, 5], tempo: 6 }, C: { test: 1 } },
      ],
    },
  };

  const runs = (spec, plan) => spec.test ? plan.tests.map(([d, r]) => RUN.test(d, r)) : spec.runs.map(([k, ...a]) => RUN[k](...a));
  const compact = (arr) => arr.filter(Boolean);

  function build(cfg) {
    const plan = PLANS[cfg.goal];
    return plan.weeks.map((w, i) => {
      const n = i + 1;
      const tA = w.A.test ? "Test" : "Beschleunigung";
      const tC = w.C.test ? (n === 8 ? "Endtest" : "Test") : plan.cTitle;
      let sessions;
      if (cfg.days === 3) {
        sessions = [
          { title: tA, fast: true, test: !!w.A.test, blocks: compact([warm(), ...runs(w.A, plan), plyo(w.A.plyo), cool]) },
          { title: "Kraft & Sprünge", fast: false, blocks: compact([warm(true), plyo(w.B.plyo), strength(n, cfg.gym), nordic(w.B.nord), w.B.tempo && RUN.tempo(w.B.tempo), cool]) },
          { title: tC, fast: true, test: !!w.C.test, blocks: compact([warm(), ...runs(w.C, plan), nordic(w.C.nord), cool]) },
        ];
      } else {
        sessions = [
          { title: tA + " + Kraft", fast: true, test: !!w.A.test, blocks: compact([warm(), ...runs(w.A, plan), plyo(w.A.plyo), strength(n, cfg.gym), cool]) },
          { title: tC, fast: true, test: !!w.C.test, blocks: compact([warm(), ...runs(w.C, plan), !w.C.test && plyo(w.B.plyo), nordic(w.B.nord), !w.C.test && w.B.tempo && RUN.tempo(w.B.tempo), cool]) },
        ];
      }
      sessions.forEach((s, j) => { s.key = `w${n}s${j + 1}`; s.week = n; s.idx = j + 1; });
      return { n, phase: PHASE[i], sessions };
    });
  }

  window.SprintPlan = { EX, PLANS, build };
})();
