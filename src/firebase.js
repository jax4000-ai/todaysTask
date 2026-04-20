import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyC-yh0BLiqtcZLR8CyNRSu0y9FfvyyRAPg",
  authDomain: "jf-tasks.firebaseapp.com",
  databaseURL: "https://jf-tasks-default-rtdb.firebaseio.com",
  projectId: "jf-tasks",
  storageBucket: "jf-tasks.firebasestorage.app",
  messagingSenderId: "587086158745",
  appId: "1:587086158745:web:62c93e5bef0f4e4a8c5108",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const membersRef = ref(db, "members");

export function subscribeTasks(callback) {
  return onValue(membersRef, (snapshot) => {
    const data = snapshot.val();
    callback(data);
  });
}

export function saveTasks(members) {
  set(membersRef, members);
}
