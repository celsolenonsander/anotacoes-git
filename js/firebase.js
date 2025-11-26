// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyYOUR_API_KEY_HERE",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id"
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