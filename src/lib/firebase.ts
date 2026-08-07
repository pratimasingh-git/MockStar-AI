import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA4b1gZ6S3QGwFR8OkcINk-LjU04QSfqwU",
  authDomain: "mockstar-2025.firebaseapp.com",
  projectId: "mockstar-2025",
  storageBucket: "mockstar-2025.firebasestorage.app",
  messagingSenderId: "746589003065",
  appId: "1:746589003065:web:11bc61319c41ce3ed69ce8",
  measurementId: "G-GY299Z3S4B",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

if (typeof window !== "undefined") {
  getAnalytics(app);
}

