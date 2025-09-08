import { initializeApp } from "firebase/app";
import { getFirestore} from "firebase/firestore";
import { getStorage } from "firebase/storage";


const firebaseConfig = {
  apiKey: "AIzaSyDY2c0K5LlW0rMIzq1glmF20q5-EM6dhJM",
  authDomain: "shelter-management-system.firebaseapp.com",
  projectId: "shelter-management-system",
  storageBucket: "shelter-management-system.firebasestorage.app",
  messagingSenderId: "760035086940",
  appId: "1:760035086940:web:125bc5d8fafe8336f44c99",
  measurementId: "G-4VRTVFF96P"
};


export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
