import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';


const firebaseConfig = {
  apiKey: "AIzaSyBjAco2Cmv9WdvUv6hSAnnYBoR6P4731ZY",
  authDomain: "mittal-alliance-firebase.firebaseapp.com",
  projectId: "mittal-alliance-firebase",
  storageBucket: "mittal-alliance-firebase.firebasestorage.app",
  messagingSenderId: "323585967728",
  appId: "1:323585967728:web:6b587c0899151d1c3516b5",
  measurementId: "G-GSJ6DGXHR6"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);

export default app;

