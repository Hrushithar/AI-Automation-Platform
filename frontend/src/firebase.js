
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "automate-ai-9b159.firebaseapp.com",
  projectId: "automate-ai-9b159",
  storageBucket: "automate-ai-9b159.firebasestorage.app",
  messagingSenderId: "54590309544",
  appId: "1:54590309544:web:d06d0dec7a92a3391f6e9d"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider(); 