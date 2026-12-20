import { createClient } from '@supabase/supabase-js';

// Адрес базы и публичный ключ берутся из настроек окружения.
// Локально — из файла .env (образец: .env.example), на Render — из раздела Environment.
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Если настройки не заданы, создаём «пустой» клиент, чтобы приложение не падало
// молча, а index.js показал понятное сообщение.
export const supabase = createClient(
  supabaseUrl || 'https://not-configured.supabase.co',
  supabaseAnonKey || 'not-configured'
);
