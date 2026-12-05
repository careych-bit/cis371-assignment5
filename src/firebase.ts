
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCoUwCvdbSwpZwt4flitU0cyUgAm0EaceI",
  authDomain: "cis371-brew-portal.firebaseapp.com",
  projectId: "cis371-brew-portal",
  storageBucket: "cis371-brew-portal.firebasestorage.app",
  messagingSenderId: "873747694296",
  appId: "1:873747694296:web:4a06836432165cb7bbcdad",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

export default db;
