// Firebase configuration for Google Authentication
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC2pWCWKMJtA7_7faEXDSHNh1yumidvf4k",
  authDomain: "mediguide-3159a.firebaseapp.com",
  projectId: "mediguide-3159a",
  storageBucket: "mediguide-3159a.appspot.com",
  messagingSenderId: "324431109598",
  appId: "1:324431109598:web:d8f087743c999c56e1914f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Configure Google provider
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export { auth, googleProvider }; 