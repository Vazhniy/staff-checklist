import React, { useEffect, useRef, useState } from 'react';
import { supabase } from './supabaseClient';

const GOAL = 1000; // общая цель команды на месяц
const COLORS = ['#2f4cff', '#00b39a', '#ff6a57', '#f5b400', '#a855f7', '#ec4899', '#22c55e', '#06b6d4'];
const TAU = 2 * Math.PI;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export default function TeamRating({ employees, history, isAdmin, onDelete }) {
  const [rows, setRows] = useState([]);
  const [mode, setMode] = useState(null);
  const [error, setError] = useState(false);
  const [sel, setSel] = useState(null);
  const canvas = useRef(null);
  const shown = useRef({});

  useEffect(() => {
    let alive = true;
    supabase.from('monthly_rating').select('employee_id, score, total').then(({ data, error }) => {
      if (!alive) return;
      setError(!!error);
      if (!error) setRows(data);
    });
    return () => { alive = false; };
  }, [employees]);

  // пока в этом месяце пусто, показываем всё время
  const period = mode || (rows.some((r) => r.score > 0) ? 'month' : 'all');
  const scores = Object.fromEntries(rows.map((r) => [r.employee_id, period === 'month' ? r.score : r.total]));

  // цвет закреплён за сотрудником и не меняется вместе с местом
  const people = [...employees]
    .sort((a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true }))
    .map((e, i) => ({ id: e.id, name: `${e.first_name} ${e.last_name || ''}`.trim(), employee: e, color: COLORS[i % COLORS.length], score: scores[e.id] || 0 }));
  const ranked = [...people].sort((a, b) => b.score - a.score);
  const total = people.reduce((s, p) => s + p.score, 0);
  const picked = people.find((p) => p.id === sel);

  const data = useRef({ people, sel, period });
  data.current = { people, sel, period };

  useEffect(() => {
    const cx = canvas.current.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    const draw = (now) => {
      const { people, sel, period } = data.current;
      const parts = people.map((p) => {
        const prev = shown.current[p.id] || 0;
        const v = still ? p.score : prev + (p.score - prev) * 0.06;
        shown.current[p.id] = v;
        return { id: p.id, v, c: rgb(p.color) };
      }).filter((p) => p.v > 0.5);
      const sum = parts.reduce((s, p) => s + p.v, 0);
      const end = (sum / Math.max(period === 'month' ? GOAL : 1, sum)) * TAU;
      const full = end > TAU - 0.01;
      const R = 270, W = 86;
      cx.clearRect(0, 0, 720, 720);
      cx.save();
      cx.translate(360, 360);
      cx.rotate(-Math.PI / 2);
      cx.lineWidth = W;
      cx.strokeStyle = 'rgba(128,128,140,.18)';
      cx.beginPath(); cx.arc(0, 0, R, 0, TAU); cx.stroke();
      if (parts.length) {
        let a = 0;
        const stops = parts.map((p) => {
          const mid = a + (p.v / sum) * end / 2;
          a += (p.v / sum) * end;
          return { ...p, mid };
        });
        if (full) {
          const f = stops[0], l = stops[stops.length - 1];
          stops.unshift({ ...l, mid: l.mid - TAU });
          stops.push({ ...f, mid: f.mid + TAU });
        }
        const wave = still ? -9 : ((now / 2600) % 1) * (end + 1.6) - 0.8;
        const color = (t) => {
          const j = stops.findIndex((s) => s.mid >= t);
          let c, id;
          if (j === 0) ({ c, id } = stops[0]);
          else if (j < 0) ({ c, id } = stops[stops.length - 1]);
          else {
            const p = stops[j - 1], q = stops[j];
            let k = (t - p.mid) / (q.mid - p.mid);
            k = k * k * (3 - 2 * k);
            c = p.c.map((x, n) => x + (q.c[n] - x) * k);
            id = k < 0.5 ? p.id : q.id;
          }
          const glow = Math.max(0, 1 - Math.abs(t - wave) / 0.6) * 0.35;
          c = c.map((x) => x + (255 - x) * glow);
          if (sel !== null && sel !== id) c = c.map((x) => x * 0.3 + 90);
          return `rgb(${c.map(Math.round)})`;
        };
        const cap = (t) => {
          cx.fillStyle = color(t);
          cx.beginPath(); cx.arc(R * Math.cos(t), R * Math.sin(t), W / 2, 0, TAU); cx.fill();
        };
        if (!full) cap(0);
        const steps = Math.ceil(end * 60);
        for (let k = 0; k < steps; k++) {
          const x = (end * k) / steps, y = (end * (k + 1)) / steps;
          cx.strokeStyle = color((x + y) / 2);
          cx.beginPath(); cx.arc(0, 0, R, x, Math.min(end, y + 0.004)); cx.stroke();
        }
        if (!full) cap(end);
      }
      cx.restore();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  const row = { display: 'block', width: '100%', marginTop: 10, padding: '14px 16px', borderRadius: 16,
    background: 'rgba(128,128,140,.14)', color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer' };
  const line = { display: 'flex', justifyContent: 'space-between', fontWeight: 600 };

  return (
    <div style={{ maxWidth: 420, margin: '0 auto 24px' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[['month', 'За месяц'], ['all', 'За всё время']].map(([key, label]) => (
          <button key={key} type="button" aria-pressed={period === key} onClick={() => setMode(key)}
            style={{ ...row, marginTop: 0, textAlign: 'center', padding: 10, border: `2px solid ${period === key ? '#2f4cff' : 'transparent'}` }}>
            {label}
          </button>
        ))}
      </div>
      <div style={{ position: 'relative', maxWidth: 300, margin: '0 auto' }}>
        <canvas ref={canvas} width="720" height="720" style={{ width: '100%', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <b style={{ fontSize: 48 }}>{picked ? picked.score : total}</b>
          <span style={{ opacity: 0.6, fontSize: 13 }}>{picked ? picked.name : 'баллов у команды'}</span>
        </div>
      </div>
      <p style={{ textAlign: 'center' }}>
        {error ? 'Не удалось загрузить рейтинг' : period === 'all' ? 'Все заработанные баллы' : total < GOAL
          ? `До общей цели ${GOAL} осталось ${GOAL - total}`
          : 'Цель команды выполнена! 🎉'}
      </p>
      {ranked.map((p, i) => (
        <div key={p.id}>
        <button type="button" onClick={() => setSel(sel === p.id ? null : p.id)}
          style={{ ...row, border: `2px solid ${sel === p.id ? p.color : 'transparent'}` }}>
          <span style={line}>
            <span>{p.score > 0 && i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1} {p.name}</span>
            <span>{p.score}</span>
          </span>
          <span style={{ display: 'block', height: 8, borderRadius: 4, marginTop: 8, background: p.color,
            width: `${ranked[0].score ? (p.score / ranked[0].score) * 100 : 0}%`, transition: 'width .6s' }} />
          <small style={{ opacity: 0.6 }}>
            {!ranked[0].score ? 'Выполняйте задачи, чтобы набрать баллы'
              : p.score === ranked[0].score ? 'Лидер месяца'
              : `До лидера: ${ranked[0].score - p.score}`}
            {` · кошелёк 🏆 ${p.employee.points || 0} · задач ${history.filter((h) => h.employee_id === p.id).length}`}
          </small>
        </button>
        {isAdmin && sel === p.id && (
          <button type="button" style={{ ...row, color: '#ff6a57', textAlign: 'center' }} onClick={() => onDelete(p.id)}>
            Удалить сотрудника
          </button>
        )}
        </div>
      ))}
    </div>
  );
}
