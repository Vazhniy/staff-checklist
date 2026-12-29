import React, { useEffect, useRef, useState } from 'react';

const CSS = `
.crew{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:12px 19% 0;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.crew::-webkit-scrollbar{display:none}
.crew-slide{flex:0 0 100%;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;transition:transform .35s,opacity .35s;transform:scale(.72);opacity:.45}
.crew-slide.on{transform:none;opacity:1}
.crew-face{width:150px;height:150px;animation:crewFloat 3.2s ease-in-out infinite}
.crew-eyes{transform-origin:60px 52px;animation:crewBlink 4s infinite}
.crew-bubble{margin-top:-14px;position:relative;transform:rotate(-3deg);background:rgba(60,60,68,.92);color:#fff;border-radius:14px;padding:10px 14px;font-size:13px;text-align:center;max-width:220px}
@keyframes crewFloat{50%{transform:translateY(-8px)}}
@keyframes crewBlink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@media(prefers-reduced-motion:reduce){.crew-face,.crew-eyes{animation:none}}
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

function Face({ id, color }) {
  const h = hash(id);
  return (
    <svg className="crew-face" viewBox="-10 -10 140 140" style={{ filter: `drop-shadow(0 0 18px ${color})` }} aria-hidden="true">
      <rect x="8" y="8" width="104" height="104" rx={h % 2 ? 52 : 40} fill={color} />
      <g className="crew-eyes" fill="#fff" stroke="#fff" strokeWidth="5" strokeLinecap="round">{EYES[h % EYES.length]}</g>
      <path d={MOUTHS[(h >>> 3) % MOUTHS.length]} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export default function Crew({ people, sel, onSelect, history, isAdmin, onDelete }) {
  const box = useRef(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (sel === null && box.current) { box.current.scrollLeft = 0; setIndex(0); }
  }, [sel]);

  if (!people.length) return null;
  const i = Math.min(index, people.length - 1);
  const p = people[i];
  const leader = people[0].score;
  const phrase = !leader ? 'Начни первым: выполни задачу!'
    : p.score === leader ? 'Я впереди. Попробуй догнать!'
    : `Ещё ${leader - p.score + 1}, и я лидер!`;
  const tasks = history.filter((h) => h.employee_id === p.id).length;

  const onScroll = () => {
    const el = box.current;
    const slide = el.firstChild.offsetWidth;
    const n = Math.max(0, Math.min(people.length - 1, Math.round(el.scrollLeft / slide)));
    if (n !== i) { setIndex(n); onSelect(people[n].id); }
  };
  const go = (n) => {
    onSelect(people[n].id);
    box.current.scrollTo({ left: n * box.current.firstChild.offsetWidth, behavior: 'smooth' });
    setIndex(n);
  };
  const chip = { background: 'rgba(128,128,140,.18)', borderRadius: 8, padding: '6px 10px', fontSize: 12 };
  const center = { display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginTop: 10 };

  return (
    <div style={{ textAlign: 'center', borderRadius: 20, paddingBottom: 12, background: `linear-gradient(${p.color}33, transparent 60%)` }}>
      <style>{CSS}</style>
      <div className="crew" ref={box} onScroll={onScroll}>
        {people.map((x, n) => (
          <div key={x.id} className={`crew-slide${n === i ? ' on' : ''}`} onClick={() => go(n)}>
            <Face id={x.id} color={x.color} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}><div className="crew-bubble">{phrase}</div></div>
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
