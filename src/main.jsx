import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '../style.css';
import { AuthProvider } from './auth/AuthProvider.jsx';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { isSupabaseConfigured } from './lib/supabase.js';

// Without Supabase keys the site falls back to a browser-only demo in which anyone can open
// /admin. That is useful on a developer's computer but must never reach real visitors, so a
// production build (npm run build) missing its keys shows this message instead.
function MissingConfiguration() {
    return (
        <main className="site-page" role="alert">
            <h1>Website not configured</h1>
            <p>
                This deployment is missing its Supabase settings (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).
                Add them in the hosting dashboard and redeploy.
            </p>
        </main>
    );
}

const productionWithoutDatabase = import.meta.env.PROD && !isSupabaseConfigured;

// Mount the app once, with routing and authentication available to every page.
createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        {productionWithoutDatabase ? <MissingConfiguration /> : (
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <ErrorBoundary>
                    <AuthProvider>
                        <App />
                    </AuthProvider>
                </ErrorBoundary>
            </BrowserRouter>
        )}
    </React.StrictMode>
);
