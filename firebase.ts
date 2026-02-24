
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  setDoc,
  where
} from "firebase/firestore";

/**
 * FIREBASE CONFIGURATION
 * Single source of truth for Google Cloud / Firebase credentials.
 */
const firebaseConfig = {
  apiKey: "AIzaSyDDRCmM8PM9D83T19QX9A8sv-TX-XEaNs",
  authDomain: "jc-united-a0215.firebaseapp.com",
  projectId: "jc-united-a0215",
  storageBucket: "jc-united-a0215.appspot.com",
  messagingSenderId: "252490590294",
  appId: "1:252490590294:web:cca54e15bdd2aab46133f7"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Export modular methods for consistency across components
export { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  collection, 
  doc, 
  getDoc, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  setDoc,
  where
};
