import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager 
} from 'firebase/firestore';
import firebaseConfigJson from '../../firebase-applet-config.json';

const firebaseConfig = firebaseConfigJson || {
  projectId: "gen-lang-client-0893267375",
  appId: "1:851852512171:web:de965df1039aa62bd860ee",
  apiKey: "AIzaSyBZ1Bf4UxwI4573XdnxgfuwcNZrpjeVAoA",
  authDomain: "gen-lang-client-0893267375.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-conciliaoeaudito-b5615917-d110-4797-b0c0-ead3dc0960d2",
  storageBucket: "gen-lang-client-0893267375.firebasestorage.app",
  messagingSenderId: "851852512171",
};

// Inicializa a aplicação Firebase garantindo singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Inicializa o Firestore com suporte a persistência e banco específico
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
}, firebaseConfig.firestoreDatabaseId || undefined);

export { app };
