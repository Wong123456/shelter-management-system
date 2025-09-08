import { db, app as primaryApp } from "./firebase.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, browserSessionPersistence, setPersistence, signOut } from "firebase/auth";
import { collection, query, where, getDocs, limit, addDoc, updateDoc, doc, arrayUnion, deleteDoc } from "firebase/firestore";
import { storage } from "./firebase.js";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { initializeApp, deleteApp } from "firebase/app";
import { getShelter } from "./shelterDb";

class User {
    constructor(_uid, _userType,  _name = "", _imgUrl = "", _email = "", _shelterId = "") {
        this.uid = _uid;
        this.userType = _userType;
        this.name = _name;
        this.imgUrl = _imgUrl;
        this.email = _email;
        this.shelterId = _shelterId;
    }
}

export const userConverter = {
  fromFirestore: (doc) => new User(doc.get("UID"), doc.get("user type"), doc.get("name"), doc.get("img url"), doc.get("email"), doc.get("shelterId")),
}

export async function register(userRole, email, password) {
    const auth = getAuth();
    await setPersistence(auth, browserSessionPersistence);
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;
        await addDoc(collection(db, "Users"), {"UID": uid, "user type": userRole});
    } catch (err) {
        console.log(err);
        return -1;
    }
    return 0;
};

export async function login(email, password) {
    const auth = getAuth();
    let user = null;
    await setPersistence(auth, browserSessionPersistence);
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        user = userCredential.user;
        const userType = await getUserType(user.uid);
        console.log("Signed in: " + user.uid + " User Type: " + userType);
        user = new User(user.uid, userType);
        user.email = email;
        if (await getUserDetails(user.uid) == null) {
          await signOut(auth);
          return null;
        }
    }
    catch(error) {
        const errorCode = error.code;
        const errorMessage = error.message;
    }
    return user;  
};

export async function getUserType(uid) {
    const usersRef = collection(db, "Users");
    const q = query(usersRef, where("UID", "==", uid), limit(1));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        return querySnapshot.docs[0].get("user type");
    }
    return null;
};

export async function getUserDetails(uid) {
    const q = query(collection(db, "Users"), where("UID", "==", uid), limit(1));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return userConverter.fromFirestore(querySnapshot.docs[0]);
    }
    return null;
}

export async function getUserDetailsByEmail(email) {
  const q = query(collection(db, "Users"), where("email", "==", email), limit(1));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    return userConverter.fromFirestore(querySnapshot.docs[0]);
  }
}

export async function updateUserDetails(user) {
  try {
    const usersRef = collection(db, "Users");
    const q = query(usersRef, where("UID", "==", user.uid));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      console.error("No user found with UID:", user.uid);
      return;
    }
    const userDocRef = doc(db, "Users", querySnapshot.docs[0].id);

    await updateDoc(userDocRef, {
      "user type": user.userType,
      "name": user.name,
      "img url": user.imgUrl
    });

    console.log("User updated successfully.");
  } catch (error) {
    console.error("Error updating user:", error);
  }
}

export async function uploadProfilePicture(file, uid, prevImgUrl) {
  try {
    // Delete previous image if exists
    if (prevImgUrl) {
      try {
        // Extract the path from the URL
        const baseUrl = `https://firebasestorage.googleapis.com/v0/b/`;
        const bucket = storage.app.options.storageBucket;
        const prefix = `${baseUrl}${bucket}/o/`;
        if (prevImgUrl.startsWith(prefix)) {
          const pathWithToken = decodeURIComponent(prevImgUrl.substring(prefix.length));
          const path = pathWithToken.split("?")[0];
          const prevRef = ref(storage, path);
          await deleteObject(prevRef);
        }
      } catch (err) {
        console.warn("Failed to delete previous profile picture:", err);
      }
    }
    // Upload new image
    const storageRef = ref(storage, `profile-pictures/${uid}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading profile picture:", error);
  }
} 

export async function getShelterWorkers(shelterId) {
  const q = query(collection(db, "Users"), where("shelterId", "==", shelterId), where("user type", "==", "worker"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => userConverter.fromFirestore(doc));
}

// Register a worker using secondary Firebase app to avoid auth state change
export async function registerWorker(email, password, name, shelterId) {
  try {
    // Create secondary app (unique name)
    const secondaryApp = initializeApp(primaryApp.options, `worker-app-${Date.now()}`);
    const secondaryAuth = getAuth(secondaryApp);

    // Create auth user in secondary app
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    const uid = userCredential.user.uid;

    // Add to Users collection
    await addDoc(collection(db, "Users"), {
      UID: uid,
      "user type": "worker",
      name: name,
      "img url": "",
      email: email,
      shelterId: shelterId
    });

    // Clean up secondary app
    await deleteApp(secondaryApp);

    return uid;
  } catch (error) {
    console.error("Error registering worker (secondary app):", error);
    throw error;
  }
} 

export async function deleteWorker(uid, shelterId) {
  const q = query(collection(db, "Users"), where("UID", "==", uid), where("shelterId", "==", shelterId), where("user type", "==", "worker"));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    await deleteDoc(doc(db, "Users", querySnapshot.docs[0].id));
  }
}

export async function getWorkerShelter(uid) {
  const q = query(collection(db, "Users"), where("UID", "==", uid), where("user type", "==", "worker"));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const shelterId = querySnapshot.docs[0].get("shelterId");
    const shelter = await getShelter(shelterId);
    return shelter;
  }
  return null;
}