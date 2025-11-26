// Firebase Configuration - CONFIGURAR DEPOIS
const firebaseConfig = {
    apiKey: "substituir-depois",
    authDomain: "substituir-depois",
    projectId: "substituir-depois", 
    storageBucket: "substituir-depois",
    messagingSenderId: "substituir-depois",
    appId: "substituir-depois"
};

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization error:', error);
}

// Firebase services
const auth = firebase.auth();
const db = firebase.firestore();

// Firestore settings for offline support
db.enablePersistence()
  .catch((err) => {
      console.log('Firestore persistence failed:', err);
  });