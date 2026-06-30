// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAzQWsguPUlpSlsUpbo7eVqbydqoDjNwZE",
  authDomain: "expenses-tracker-65f33.firebaseapp.com",
  projectId: "expenses-tracker-65f33",
  storageBucket: "expenses-tracker-65f33.firebasestorage.app",
  messagingSenderId: "29967436583",
  appId: "1:29967436583:web:66701fdaeee75cf2893702",
  measurementId: "G-JJNSFBRXZE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);