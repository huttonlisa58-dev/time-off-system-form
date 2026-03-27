// ============================================================
//  supabaseClient.js
//  Initialises the Supabase JS client.
//
//  SETUP:
//  1. Replace SUPABASE_URL with your project URL
//     (found in: Supabase Dashboard → Project Settings → API)
//  2. Replace SUPABASE_ANON_KEY with your public anon key
//     (same page, "anon public" key)
//
//  For Vercel deployment, set these as environment variables
//  VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
//  and reference them as import.meta.env.VITE_... if using Vite.
//  For plain HTML hosting, replace directly below.
// ============================================================

const SUPABASE_URL      = 'https://qeuphbimoskjnlvfibxw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFldXBoYmltb3Nram5sdmZpYnh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1MTMwMzMsImV4cCI6MjA5MDA4OTAzM30.xxzJ6F2f5vn_ZfJouT-_agkaxr88-YsfUDKu39sfoRc';

// Load Supabase v2 from CDN (plain HTML project, no bundler)
// If you use a bundler (Vite/Webpack), install @supabase/supabase-js
// and import { createClient } from '@supabase/supabase-js' instead.
(function loadSupabaseSDK() {
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
  script.onload = () => {
    window._supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    document.dispatchEvent(new Event('supabaseReady'));
  };
  document.head.appendChild(script);
})();

// Helper: wait for client to be ready
function getSupabase() {
  return new Promise(resolve => {
    if (window._supabase) { resolve(window._supabase); return; }
    document.addEventListener('supabaseReady', () => resolve(window._supabase), { once: true });
  });
}
