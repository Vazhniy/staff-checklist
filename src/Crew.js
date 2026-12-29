import React, { useEffect, useRef, useState } from 'react';

const CSS = `
.crew{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:12px 19% 0;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.crew::-webkit-scrollbar{display:none}
.crew-slide{flex:0 0 100%;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;transition:transform .35s,opacity .35s;transform:scale(.72);opacity:.45}
.crew-slide.on{transform:none;opacity:1}
.crew-face{width:132px;height:132px;animation:crewFloat 3.2s ease-in-out infinite}
.crew-eyes{transform-origin:60px 52px;animation:crewBlink 4s infinite}
.crew-thought{height:96px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;margin-top:-6px}
.crew-dot{display:block;border-radius:50%;background:#fff;opacity:0;animation:crewPop .25s forwards}
.crew-cloud{background:#fff;color:#17171c;border-radius:22px;padding:10px 16px;font-size:13px;line-height:1.35;max-width:260px;opacity:0;animation:crewPop .45s .3s cubic-bezier(.3,1.6,.5,1) forwards}
.crew-hint{font-size:12px;opacity:.45;margin-top:14px}
.crew-react{animation:crewShake .5s}
@keyframes crewPop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}
@keyframes crewShake{25%{transform:rotate(-9deg) scale(1.08)}60%{transform:rotate(7deg) scale(1.04)}}
@keyframes crewFloat{50%{transform:translateY(-8px)}}
@keyframes crewBlink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@media(prefers-reduced-motion:reduce){.crew-face,.crew-eyes,.crew-react{animation:none}.crew-dot,.crew-cloud{animation:none;opacity:1}}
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
  crazy: [<><circle cx="44" cy="50" r="11" /><circle cx="78" cy="54" r="3" /></>, 'M40 76l8 8 8-8 8 8 8-8 8 8'],
};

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
    ['smug', 'Отдыхайте, ребята. Вам, похоже, не впервой.'],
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
    ['smug', 'Я берегу силы. Уже третий месяц.'],
    ['angry', 'Ещё один «идеальный» отчёт от {rival}, и я кусаюсь.'],
  ],
  zero: [
    ['dead', 'Ноль баллов. Патологоанатом сказал, что рейтинг не спасти.'],
    ['sad', 'Я тут просто для атмосферы.'],
    ['shock', 'Ноль?! А кто тогда всё это время стоял за стойкой?'],
    ['dead', 'Моя активность объявлена в розыск.'],
    ['smug', 'Ноль — это не провал. Это интрига.'],
    ['sad', 'Даже лимон в холодильнике сделал за смену больше.'],
    ['joy', 'Зато ниже падать некуда!'],
    ['crazy', 'Коплю баллы мысленно. Мысленно я уже миллионер.'],
    ['dead', 'Здесь покоится моя мотивация. Цветы не нести, нести кофе.'],
    ['angry', 'Начну с понедельника. Какого именно, не спрашивайте.'],
  ],
};

function Face({ id, color, mood }) {
  const h = hash(id);
  const [eyes, mouth] = mood ? MOODS[mood] : [EYES[h % EYES.length], MOUTHS[(h >>> 3) % MOUTHS.length]];
  return (
    <svg className="crew-face" viewBox="-10 -10 140 140" style={{ filter: `drop-shadow(0 0 18px ${color})` }} aria-hidden="true">
      <rect x="8" y="8" width="104" height="104" rx={h % 2 ? 52 : 40} fill={color} />
      <g className={mood ? undefined : 'crew-eyes'} fill="#fff" stroke="#fff" strokeWidth="5" strokeLinecap="round">{eyes}</g>
      <path d={mouth} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Crew({ people, onSelect, history, isAdmin, onDelete }) {
  const box = useRef(null);
  const [index, setIndex] = useState(0);
  const [thought, setThought] = useState(null);
  const bags = useRef({});

  useEffect(() => {
    if (!thought) return undefined;
    const t = setTimeout(() => setThought(null), 5000);
    return () => clearTimeout(t);
  }, [thought]);

  if (!people.length) return null;
  const i = Math.min(index, people.length - 1);
  const p = people[i];
  const leader = people[0].score;
  const tasks = history.filter((h) => h.employee_id === p.id).length;

  const onScroll = () => {
    const el = box.current;
    const slide = el.firstChild.offsetWidth;
    const n = Math.max(0, Math.min(people.length - 1, Math.round(el.scrollLeft / slide)));
    if (n !== i) { setThought(null); setIndex(n); onSelect(people[n].id); }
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
    setThought({ id: x.id, mood, key: Date.now(), text: text.replace(/\{rival\}/g, rival).replace(/\{gap\}/g, leader - x.score + 1) });
  };
  const go = (n) => {
    if (n !== i) setThought(null);
    onSelect(people[n].id);
    box.current.scrollTo({ left: n * box.current.firstChild.offsetWidth, behavior: 'smooth' });
    setIndex(n);
  };
  const chip = { background: 'rgba(128,128,140,.18)', borderRadius: 8, padding: '6px 10px', fontSize: 12 };
  const center = { display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginTop: 10 };

  return (
    <div style={{ textAlign: 'center', borderRadius: 24, marginTop: 14, paddingBottom: 12, background: `linear-gradient(${p.color}33, transparent 60%)` }}>
      <style>{CSS}</style>
      <div className="crew" ref={box} onScroll={onScroll}>
        {people.map((x, n) => (
          <div key={x.id} className={`crew-slide${n === i ? ' on' : ''}`}
            onClick={() => { if (n === i) { onSelect(x.id); think(n); } else go(n); }}>
            <div key={thought && thought.id === x.id ? thought.key : 'idle'} className={thought && thought.id === x.id ? 'crew-react' : undefined}>
              <Face id={x.id} color={x.color} mood={thought && thought.id === x.id ? thought.mood : null} />
            </div>
          </div>
        ))}
      </div>
      <div className="crew-thought" aria-live="polite">
        {thought ? (
          <React.Fragment key={thought.key}>
            <span className="crew-dot" style={{ width: 7, height: 7 }} />
            <span className="crew-dot" style={{ width: 12, height: 12, margin: '3px 0 4px', animationDelay: '.15s' }} />
            <div className="crew-cloud">{thought.text}</div>
          </React.Fragment>
        ) : (
          <div className="crew-hint">Тапни по мне 👆</div>
        )}
      </div>
      <div style={center}>
        {people.map((x, n) => (
          <button key={x.id} type="button" aria-label={x.name} onClick={() => go(n)}
            style={{ width: 8, height: 8, minWidth: 0, minHeight: 0, padding: 0, border: 0, borderRadius: 4, background: n === i ? p.color : 'rgba(128,128,140,.45)' }} />
        ))}
      </div>
      <h3 style={{ margin: '14px 0 0' }}>{p.name}</h3>
      <div style={center}>
        <span style={chip}>{p.score > 0 && i < 3 ? ['🥇', '🥈', '🥉'][i] : '🏅'} {i + 1} место</span>
        <span style={chip}>⚡ {p.score} баллов</span>
        <span style={chip}>✅ {tasks} задач</span>
      </div>
      <p style={{ opacity: 0.65, fontSize: 14, padding: '0 16px' }}>
        {p.employee.position}. В кошельке {p.employee.points || 0} баллов для магазина.
      </p>
      {isAdmin && (
        <button type="button" style={{ ...chip, border: 0, color: '#ff6a57' }} onClick={() => onDelete(p.id)}>Удалить сотрудника</button>
      )}
    </div>
  );
}
