import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDyZnUmpHoX_NhdP2txdh5QhZn-rtoR-JY",
  authDomain: "okey-8ba30.firebaseapp.com",
  projectId: "okey-8ba30",
  storageBucket: "okey-8ba30.firebasestorage.app",
  messagingSenderId: "193511631045",
  appId: "1:193511631045:web:c802890ac91795713728ac",
  measurementId: "G-89DR35XTYP",
  databaseURL: "https://okey-8ba30-default-rtdb.firebaseio.com",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
export const db = getDatabase(app);

// Initialize Auth
export const auth = getAuth(app);

// Re-export auth utilities
export {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
};
