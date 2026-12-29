import React, { useEffect, useRef, useState } from 'react';

const CSS = `
.crew-box{position:relative;width:min(100%,340px,42vh);aspect-ratio:1;margin:0 auto;cursor:pointer;-webkit-tap-highlight-color:transparent}
.crew{position:absolute;inset:20%;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;border-radius:50%;transition:opacity .45s ease}
.crew::-webkit-scrollbar{display:none}
.crew.team{opacity:0}
.crew-slide{flex:0 0 100%;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
.crew-slide b{font-size:24px}.crew-slide small{opacity:.6;font-size:11px}
.crew-face{width:66%;height:auto;animation:crewFloat 3.2s ease-in-out infinite;transform-origin:50% 100%}
.crew-over{position:absolute;inset:20%;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;transition:opacity .45s ease}
.crew-ear{transform-box:fill-box;transform-origin:50% 100%;animation:crewEar 3.6s ease-in-out infinite}
@keyframes crewEar{0%,68%,100%{transform:rotate(0)}74%{transform:rotate(-11deg)}80%{transform:rotate(6deg)}86%{transform:rotate(-4deg)}}
.crew-card{margin-top:10px;padding:12px;border-radius:22px;background:rgba(128,128,140,.13);min-height:104px;animation:crewIn .45s ease both}
.crew-stats{display:grid;grid-template-columns:repeat(3,1fr);margin-top:8px}
.crew-stats div+div{border-left:1px solid rgba(128,128,140,.25)}
.crew-stats b{display:block;font-size:21px}.crew-stats small{opacity:.55;font-size:11px}
.crew-track{height:6px;border-radius:3px;background:rgba(128,128,140,.25);margin-top:10px;overflow:hidden}
.crew-track i{display:block;height:100%;border-radius:3px;transition:width .8s ease}
@keyframes crewIn{from{opacity:0;transform:translateY(8px)}}
@keyframes crewFloat{0%,100%{transform:translateY(0) rotate(-3deg)}25%{transform:translateY(-6px) scale(.98,1.03)}50%{transform:translateY(0) rotate(3deg) scale(1.03,.97)}75%{transform:translateY(-6px)}}
@keyframes crewBlink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.crew-eyes{transform-origin:60px 52px;animation:crewBlink 4s infinite}
.crew-thought{position:absolute;left:0;right:0;bottom:calc(100% - 26%);display:flex;flex-direction:column-reverse;align-items:center;pointer-events:none;z-index:3;transition:opacity .6s ease,transform .6s ease}
.crew-thought.out{opacity:0;transform:translateY(-10px) scale(.9)}
.crew-dot{display:block;border-radius:50%;background:#fff;animation:crewPop .4s ease both}
.crew-cloud{background:#fff;color:#17171c;border-radius:22px;padding:10px 16px;font-size:13px;line-height:1.35;max-width:260px;animation:crewPop .6s .2s cubic-bezier(.25,1.4,.4,1) both}
.crew-stage{position:relative}
.crew-mood{transition:opacity .5s ease}
.crew-fx{position:absolute;inset:0;pointer-events:none;transition:opacity .6s ease}
.crew-fx.out{opacity:0}
.crew-p{position:absolute;left:50%;top:50%;font-size:24px;margin:-14px 0 0 -14px;opacity:0;animation:2.2s ease-in-out infinite both}
.crew-glow{position:absolute;inset:-14px;border-radius:50%;opacity:0;animation:crewGlow 1.8s ease-in-out infinite}
@keyframes crewPop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}
@keyframes crewGlow{50%{opacity:.55;transform:scale(1.12)}}
@keyframes crewBurst{0%{opacity:0;transform:translate(0,0) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1.25) rotate(var(--r))}}
@keyframes crewRise{0%{opacity:0;transform:translate(var(--x),50px) scale(.5)}30%{opacity:1}100%{opacity:0;transform:translate(var(--x),-95px) scale(1.2)}}
@keyframes crewFall{0%{opacity:0;transform:translate(var(--x),-90px) rotate(0)}25%{opacity:1}100%{opacity:0;transform:translate(var(--x),75px) rotate(var(--r))}}
@keyframes crewOrbit{0%{opacity:0;transform:rotate(var(--a)) translateX(85px) rotate(calc(-1*var(--a)))}20%,80%{opacity:1}100%{opacity:0;transform:rotate(calc(var(--a) + 360deg)) translateX(85px) rotate(calc(-1*var(--a) - 360deg))}}
@media(prefers-reduced-motion:reduce){.crew-face,.crew-ear,.crew-card,.crew-eyes,.crew-dot,.crew-cloud{animation:none}.crew-fx{display:none}}
`;

// свои смайлы: у каждого своя пара глаз и рот
const EYES = [
  <><circle cx="44" cy="52" r="7" /><circle cx="76" cy="52" r="7" /></>,
  <><ellipse cx="44" cy="52" rx="6" ry="10" /><ellipse cx="76" cy="52" rx="6" ry="10" /></>,
  <><path d="M36 55q8-13 16 0" /><path d="M68 55q8-13 16 0" /></>,
  <><circle cx="44" cy="52" r="8" /><path d="M68 52h17" /></>,
];
const MOUTHS = ['M40 76q20 20 40 0', 'M44 78h32', 'M40 74q20 30 40 0z', 'M46 82q18 6 32-10'];

const hash = (v) => [...String(v)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// мимика под настроение мысли: [глаза, рот]
const MOODS = {
  smug: [<><path d="M35 50h19M66 50h19" /><circle cx="48" cy="55" r="3" /><circle cx="79" cy="55" r="3" /></>, 'M42 80q22 8 36-9'],
  angry: [<><path d="M34 42l20 9M86 42l-20 9" /><circle cx="46" cy="57" r="4" /><circle cx="74" cy="57" r="4" /></>, 'M42 84q18-14 36 0'],
  sad: [<><circle cx="44" cy="55" r="6" /><circle cx="76" cy="55" r="6" /><path d="M34 44l14-6M86 44l-14-6" /></>, 'M42 86q18-18 36 0'],
  joy: [<><path d="M35 56q9-16 18 0M67 56q9-16 18 0" /></>, 'M38 72q22 36 44 0z'],
  shock: [<><circle cx="44" cy="50" r="10" /><circle cx="76" cy="50" r="10" /></>, 'M60 72a9 11 0 1 0 .1 0z'],
  dead: [<><path d="M37 45l14 14M51 45L37 59M69 45l14 14M83 45L69 59" /></>, 'M42 80q6-6 12 0t12 0t12 0'],
  bored: [<><path d="M35 54h18M67 54h18" /></>, 'M46 80h28'],
  crazy: [<><circle cx="44" cy="50" r="11" /><circle cx="78" cy="54" r="3" /></>, 'M40 76l8 8 8-8 8 8 8-8 8 8'],
};

// эффект настроения: значки, тип движения, движение самого аватара
const FX = {
  smug: [['⭐', '✨', '👑'], 'crewOrbit', ['rotate(0)', 'rotate(-10deg) scale(1.08)', 'rotate(6deg) scale(1.05)', 'rotate(0)']],
  angry: [['🔥', '💢', '🔥'], 'crewRise', ['translateX(0)', 'translateX(-9px)', 'translateX(9px)', 'translateX(-7px)', 'translateX(7px)', 'translateX(0)']],
  sad: [['💧', '🌧️', '💔'], 'crewFall', ['translateY(0) scale(1)', 'translateY(12px) scale(1.05,.9)', 'translateY(0) scale(1)']],
  joy: [['🎉', '⭐', '🍾', '✨'], 'crewBurst', ['translateY(0)', 'translateY(-24px) scale(.96,1.06)', 'translateY(0) scale(1.08,.92)', 'translateY(-10px)', 'translateY(0)']],
  shock: [['❗', '⚡', '❓'], 'crewBurst', ['scale(1)', 'scale(1.22)', 'scale(.94)', 'scale(1)']],
  dead: [['💩', '🪰', '👻', '💩'], 'crewRise', ['rotate(0)', 'rotate(14deg) translateY(8px)', 'rotate(14deg) translateY(8px)', 'rotate(0)']],
  crazy: [['🤪', '🌀', '💥', '🍋'], 'crewOrbit', ['rotate(0)', 'rotate(180deg) scale(1.1)', 'rotate(360deg)']],
  bored: [['💤', '🥱', '🙄'], 'crewRise', ['rotate(0)', 'rotate(-7deg) translateY(6px)', 'rotate(0)']],
};

function Effects({ mood, color, out }) {
  const [icons, motion] = FX[mood];
  return (
    <div className={`crew-fx${out ? ' out' : ''}`} aria-hidden="true">
      <div className="crew-glow" style={{ background: `radial-gradient(${color}, transparent 70%)` }} />
      {Array.from({ length: 10 }, (_, k) => {
        const a = k * 36;
        return (
          <span key={k} className="crew-p" style={{
            '--a': `${a}deg`, '--r': `${k % 2 ? 40 : -40}deg`,
            '--x': motion === 'crewBurst' ? `${Math.round(Math.cos(a * Math.PI / 180) * 105)}px` : `${(k % 5) * 36 - 72}px`,
            '--y': `${Math.round(Math.sin(a * Math.PI / 180) * 95)}px`,
            animationName: motion, animationDelay: `${(k % 5) * 0.18}s`,
          }}>{icons[k % icons.length]}</span>
        );
      })}
    </div>
  );
}

const JOKES = {
  leader: [
    ['smug', 'Я впереди. Попробуй догнать!'],
    ['smug', 'Сверху вас всех так хорошо видно. Помашите.'],
    ['joy', 'Первое место! Маме уже позвонил, она не поняла.'],
    ['smug', 'Автографы после смены. В порядке очереди.'],
    ['crazy', 'Я мою бокалы даже во сне. Мне нужна помощь.'],
    ['smug', 'Не завидуй. Ладно, завидуй, мне приятно.'],
    ['joy', '{rival}, я тебя вижу в зеркале заднего вида. Очень маленького.'],
    ['angry', 'Кто тронет мою корону, моет пепельницы до пенсии.'],
    ['bored', 'Отдыхайте, ребята. Вам, похоже, не впервой.'],
    ['shock', 'А повышение за это дают? Нет?! Только баллы?!'],
    ['smug', 'Я не лучший бармен. Просто остальные очень стараются мне помочь.'],
    ['crazy', 'Спал три часа. Зато первый. Приоритеты!'],
    ['joy', 'Скромность — моё второе имя. Первое — Чемпион.'],
    ['smug', '{rival}, твоё место греется. Моё горит.'],
  ],
  chaser: [
    ['angry', 'Ещё {gap}, и я лидер!'],
    ['angry', '{rival}, оглядывайся чаще. Я рядом.'],
    ['smug', 'Я не отстаю. Я заманиваю.'],
    ['sad', '{gap} до лидера. Это меньше, чем мой долг по сну.'],
    ['crazy', 'Отберу чек-лист у {rival} и сделаю его ночью. Никто не узнает.'],
    ['smug', 'Пусть {rival} наслаждается. Падать с первого места больнее.'],
    ['angry', 'Сегодня протру всё. Даже то, что протирать нельзя.'],
    ['shock', 'Подождите, тут считают баллы?! И давно?!'],
    ['sad', 'Мой рейтинг как лёд в шейкере: тает на глазах.'],
    ['dead', 'Я не умер. Я на закрытии выходных.'],
    ['joy', 'Отставание {gap}. Совпадение? Нет, лень.'],
    ['crazy', 'План простой: подсыпать {rival} в смену все инвентаризации.'],
    ['bored', 'Я берегу силы. Уже третий месяц.'],
    ['angry', 'Ещё один «идеальный» отчёт от {rival}, и я кусаюсь.'],
  ],
  zero: [
    ['dead', 'Ноль баллов. Патологоанатом сказал, что рейтинг не спасти.'],
    ['bored', 'Я тут просто для атмосферы.'],
    ['shock', 'Ноль?! А кто тогда всё это время стоял за стойкой?'],
    ['dead', 'Моя активность объявлена в розыск.'],
    ['smug', 'Ноль — это не провал. Это интрига.'],
    ['sad', 'Даже лимон в холодильнике сделал за смену больше.'],
    ['joy', 'Зато ниже падать некуда!'],
    ['crazy', 'Коплю баллы мысленно. Мысленно я уже миллионер.'],
    ['dead', 'Здесь покоится моя мотивация. Цветы не нести, нести кофе.'],
    ['bored', 'Начну с понедельника. Какого именно, не спрашивайте.'],
  ],
};

// зверята: всё, что отличает одного от другого (уши за головой и мордочка поверх)
const pair = (left) => (
  <>
    <g className="crew-ear">{left}</g>
    <g transform="matrix(-1 0 0 1 120 0)"><g className="crew-ear">{left}</g></g>
  </>
);
const nose = <ellipse cx="60" cy="66" rx="6" ry="4" fill="#2a1f2d" />;
const ANIMALS = [
  { name: 'Кот', back: (c) => pair(<><path d="M14 52L18 2L52 20Z" fill={c} /><path d="M22 36L23 14L40 23Z" fill="#ffffff70" /></>),
    front: <>{nose}<path d="M30 68L4 63M30 75L6 80M90 68l26-5M90 75l24 5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></> },
  { name: 'Мишка', back: (c) => pair(<><circle cx="25" cy="22" r="19" fill={c} /><circle cx="25" cy="22" r="9" fill="#00000030" /></>),
    front: <><ellipse cx="60" cy="79" rx="27" ry="20" fill="#00000024" />{nose}</> },
  { name: 'Заяц', back: (c) => pair(<><ellipse cx="38" cy="4" rx="13" ry="34" fill={c} transform="rotate(-10 38 4)" /><ellipse cx="38" cy="4" rx="5" ry="23" fill="#ffffff70" transform="rotate(-10 38 4)" /></>),
    front: <>{nose}<path d="M54 94h12v10H54zM60 94v10" fill="#fff" stroke="#2a1f2d" strokeWidth="1.5" /></> },
  { name: 'Лягушка', back: (c) => pair(<circle cx="36" cy="24" r="22" fill={c} />),
    front: <><circle cx="24" cy="70" r="8" fill="#ffffff45" /><circle cx="96" cy="70" r="8" fill="#ffffff45" /></> },
  { name: 'Панда', back: () => pair(<circle cx="22" cy="24" r="18" fill="#2a1f2d" />),
    front: <><ellipse cx="42" cy="54" rx="17" ry="20" fill="#2a1f2dcc" transform="rotate(28 42 54)" /><ellipse cx="78" cy="54" rx="17" ry="20" fill="#2a1f2dcc" transform="rotate(-28 78 54)" />{nose}</> },
  { name: 'Свин', back: (c) => pair(<path d="M16 44Q6 6 50 18Z" fill={c} />),
    front: <><ellipse cx="60" cy="66" rx="17" ry="11" fill="#ffffff55" /><circle cx="54" cy="66" r="3" fill="#2a1f2d" /><circle cx="66" cy="66" r="3" fill="#2a1f2d" /></> },
  { name: 'Сова', back: (c) => pair(<path d="M10 46L14 4L46 18Z" fill={c} />),
    front: <><circle cx="43" cy="52" r="17" fill="#00000030" /><circle cx="77" cy="52" r="17" fill="#00000030" /><path d="M52 63h16L60 74Z" fill="#ffb300" /></> },
  { name: 'Пёс', back: () => pair(<ellipse cx="12" cy="46" rx="15" ry="34" fill="#00000055" transform="rotate(18 12 46)" />),
    front: <><ellipse cx="60" cy="77" rx="24" ry="18" fill="#ffffff30" />{nose}</> },
];

// у каждого свой зверь, без повторов, пока зверей хватает
function zoo(people) {
  const used = new Set(), out = {};
  [...people].sort((a, b) => String(a.id).localeCompare(String(b.id))).forEach((x) => {
    let n = hash(x.id) % ANIMALS.length;
    for (let k = 0; k < ANIMALS.length && used.has(n); k++) n = (n + 1) % ANIMALS.length;
    used.add(n);
    out[x.id] = ANIMALS[n];
  });
  return out;
}

function Face({ id, color, mood, animal }) {
  const h = hash(id);
  const last = useRef('joy');
  if (mood) last.current = mood;
  const [eyes, mouth] = MOODS[last.current];
  const layer = (e, m, on, blink) => (
    <g className="crew-mood" style={{ opacity: on ? 1 : 0 }}>
      <g className={blink ? 'crew-eyes' : undefined} fill="#fff" stroke="#fff" strokeWidth="5" strokeLinecap="round">{e}</g>
      <path d={m} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <svg className="crew-face" viewBox="-12 -34 144 160" style={{ filter: `drop-shadow(0 0 18px ${color})` }} aria-hidden="true">
      {animal.back(color)}
      <ellipse cx="60" cy="62" rx="55" ry="50" fill={color} />
      {animal.front}
      {layer(EYES[h % EYES.length], MOUTHS[(h >>> 3) % MOUTHS.length], !mood, true)}
      {layer(eyes, mouth, !!mood, false)}
    </svg>
  );
}

export default function Crew({ people, sel, total, goal, ring, onSelect, history, isAdmin, onDelete }) {
  const box = useRef(null);
  const [index, setIndex] = useState(0);
  const [thought, setThought] = useState(null);
  const bags = useRef({});

  const timers = useRef([]);
  const stages = useRef({});
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const dismiss = () => {
    clear();
    setThought((t) => t && { ...t, out: true });
    later(() => setThought(null), 600);
  };
  const show = (next) => {
    clear();
    const start = () => {
      setThought(next);
      const el = stages.current[next.id];
      if (el && el.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.animate(FX[next.mood][2].map((transform) => ({ transform })), { duration: 1100, easing: 'ease-in-out', iterations: 2 });
      }
      later(() => setThought((t) => t && { ...t, out: true }), 4500);
      later(() => setThought(null), 5100);
    };
    if (thought) { setThought({ ...thought, out: true }); later(start, 350); } else start();
  };

  if (!people.length) return null;
  const animals = zoo(people);
  const i = Math.min(index, people.length - 1);
  const p = people[i];
  const leader = people[0].score;
  const tasks = history.filter((h) => h.employee_id === p.id).length;

  const onScroll = () => {
    const el = box.current;
    const slide = el.firstChild.offsetWidth;
    const n = Math.max(0, Math.min(people.length - 1, Math.round(el.scrollLeft / slide)));
    if (n !== i) { dismiss(); setIndex(n); onSelect(people[n].id); }
    else if (sel === null && el.scrollLeft % slide) onSelect(people[n].id);
  };
  // шутки не повторяются, пока не закончатся все из своей группы
  const think = (n) => {
    const x = people[n];
    const kind = !x.score ? 'zero' : x.score === leader ? 'leader' : 'chaser';
    const bag = bags.current[kind] || (bags.current[kind] = { left: [], last: -1 });
    if (!bag.left.length) bag.left = JOKES[kind].map((_, k) => k).filter((k) => k !== bag.last);
    const k = bag.left.splice(Math.floor(Math.random() * bag.left.length), 1)[0];
    bag.last = k;
    const [mood, text] = JOKES[kind][k];
    const rivalPerson = kind === 'leader' ? people.find((y) => y.id !== x.id) : people[0];
    const rival = rivalPerson ? rivalPerson.employee.first_name : 'соперник';
    show({ id: x.id, mood, key: Date.now(), text: text.replace(/\{rival\}/g, rival).replace(/\{gap\}/g, leader - x.score + 1) });
  };
  const go = (n) => {
    if (n !== i) dismiss();
    onSelect(people[n].id);
    box.current.scrollTo({ left: n * box.current.firstChild.offsetWidth, behavior: 'smooth' });
    setIndex(n);
  };
  const center = { display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 6, marginTop: 8 };
  const team = sel === null;
  const mine = thought && !team && thought.id === p.id;
  const tapCenter = (e) => {
    e.stopPropagation();
    if (team) onSelect(p.id); else think(i);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <style>{CSS}</style>
      <div className="crew-box" onClick={() => { dismiss(); onSelect(null); }}>
        {ring}
        {mine && <Effects key={thought.key} mood={thought.mood} color={p.color} out={thought.out} />}
        <div className={`crew${team ? ' team' : ''}`} ref={box} onScroll={onScroll} onClick={tapCenter}
          role="button" tabIndex={0} aria-label={`${p.name}: показать мысль`}
          onKeyDown={(e) => { if (e.key === 'Enter') tapCenter(e); }}>
          {people.map((x) => (
            <div key={x.id} className="crew-slide">
              <div ref={(el) => { stages.current[x.id] = el; }} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <Face id={x.id} color={x.color} animal={animals[x.id]} mood={thought && thought.id === x.id && !thought.out ? thought.mood : null} />
              </div>
              <b>{x.score}</b>
              <small>{x.employee.first_name}</small>
            </div>
          ))}
        </div>
        <div className="crew-over" style={{ opacity: team ? 1 : 0 }}>
          <b style={{ fontSize: 44 }}>{total}</b>
          <span style={{ opacity: 0.6, fontSize: 13 }}>баллов у команды</span>
        </div>
        <div className={`crew-thought${thought && thought.out ? ' out' : ''}`} aria-live="polite">
          {mine && (
            <React.Fragment key={thought.key}>
              <span className="crew-dot" style={{ width: 7, height: 7 }} />
              <span className="crew-dot" style={{ width: 12, height: 12, margin: '3px 0', animationDelay: '.1s' }} />
              <div className="crew-cloud">{thought.text}</div>
            </React.Fragment>
          )}
        </div>
      </div>
      <div style={center}>
        {people.map((x, n) => (
          <button key={x.id} type="button" aria-label={x.name} onClick={() => go(n)}
            style={{ width: 9, height: 9, minWidth: 0, minHeight: 0, padding: 0, border: 0, borderRadius: 5, background: x.color, opacity: !team && n === i ? 1 : 0.35 }} />
        ))}
      </div>
      {team ? (
        <div className="crew-card" key="team">
          <b>Команда «На дне»</b>
          <div className="crew-stats">
            <div><b>{people.length}</b><small>в строю</small></div>
            <div><b>{history.filter((h) => people.some((x) => x.id === h.employee_id)).length}</b><small>задач</small></div>
            <div><b>👑 {leader ? people[0].employee.first_name : '—'}</b><small>лидер</small></div>
          </div>
          {goal && (
            <>
              <div className="crew-track"><i style={{ width: `${Math.min(100, (total / goal) * 100)}%`, background: 'linear-gradient(90deg,#2f4cff,#00b39a,#ff6a57)' }} /></div>
              <small style={{ opacity: 0.55, fontSize: 11 }}>{total < goal ? `До цели ${goal}: ещё ${goal - total}` : 'Цель взята! 🎉'}</small>
            </>
          )}
        </div>
      ) : (
        <div className="crew-card" key={p.id} style={{ background: `linear-gradient(160deg, ${p.color}40, rgba(128,128,140,.1) 70%)` }}>
          <b>{animals[p.id].name} {p.name}</b>
          <div className="crew-stats">
            <div><b>{p.score > 0 && i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</b><small>место</small></div>
            <div><b>{tasks}</b><small>задач</small></div>
            <div><b>{p.employee.points || 0}</b><small>🏆 кошелёк</small></div>
          </div>
          <div className="crew-track"><i style={{ width: `${leader ? (p.score / leader) * 100 : 0}%`, background: p.color }} /></div>
          <small style={{ opacity: 0.55, fontSize: 11 }}>
            {!leader ? 'Гонка ещё не началась' : p.score === leader ? 'Впереди всех' : `До лидера: ${leader - p.score}`}
          </small>
          {isAdmin && (
            <button type="button" aria-label="Удалить сотрудника" onClick={() => onDelete(p.id)}
              style={{ display: 'block', margin: '2px auto 0', border: 0, background: 'none', color: '#ff6a57', fontSize: 11, padding: 4 }}>Удалить сотрудника</button>
          )}
        </div>
      )}
    </div>
  );
}
