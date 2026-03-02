/**
 * Configuração e inicialização do Firebase (Auth).
 *
 * @module firebase/config
 * @author agendaflow.com.br
 */
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { env } from '@/lib/env';

const apiKey = env.NEXT_PUBLIC_FIREBASE_API_KEY;
if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error(
        'Firebase API key inválida. Configure NEXT_PUBLIC_FIREBASE_API_KEY no .env.local com a chave do Firebase Console (Project Settings > General > Web API Key). Reinicie o servidor (npm run dev) após alterar.',
    );
}

const firebaseConfig = {
    apiKey,
    authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function getFirebaseApp(): FirebaseApp {
    if (getApps().length === 0) {
        return initializeApp(firebaseConfig);
    }
    return getApp();
}

export function getFirebaseAuth(): Auth {
    return getAuth(getFirebaseApp());
}
