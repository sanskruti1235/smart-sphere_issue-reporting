const { initializeApp } = require("firebase/app");

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAiCpkDKGS4HhUnyr-e8qz0rw_Eeoz1vYc",
  authDomain: "smartsphere-373fb.firebaseapp.com",
  projectId: "smartsphere-373fb",
  storageBucket: "smartsphere-373fb.firebasestorage.app",
  messagingSenderId: "288054480773",
  appId: "1:288054480773:web:f719998a2c45cfe0743eec",
  measurementId:"G-62GDWV0YNY"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// These lines make the services available to your other JS files
const auth = firebase.auth();
const db = firebase.firestore();
const app=initializeApp(firebaseConfig);
const analytics=getAnalytics(app);