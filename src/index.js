import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { isSupabaseConfigured } from './supabaseClient';

const SetupMessage = () => (
  <div style={{ maxWidth: 520, margin: '15vh auto', padding: 24, lineHeight: 1.5 }}>
    <h2>Не настроено подключение к базе данных</h2>
    <p>
      Добавьте переменные <b>REACT_APP_SUPABASE_URL</b> и{' '}
      <b>REACT_APP_SUPABASE_ANON_KEY</b> (на Render — в разделе Environment,
      на компьютере — в файле .env) и пересоберите сайт.
    </p>
  </div>
);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {isSupabaseConfigured ? <App /> : <SetupMessage />}
  </React.StrictMode>
);
