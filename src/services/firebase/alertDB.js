import { query, collection, where, getDocs, addDoc, deleteDoc, doc, updateDoc, orderBy } from "firebase/firestore";
import { db } from "./firebase";

class Alert {
  constructor(alertId, target, variant, content) {
    this.id = alertId;
    this.target = target;
    this.variant = variant; 
    this.content = content;
  }
}

const alertConverter = {
  toFirestore: (alert) => {
    return {
      "target": alert.target,
      "variant": alert.variant,
      "content": alert.content,
    }
  },
  fromFirestore: (doc) => {
    return new Alert(doc.id, doc.get("target"), doc.get("variant"), doc.get("content"));
  }
}

const alertCollection = collection(db, "Alerts");

export async function addAlert(target, variant, content) {
  // Check if an alert with the same target exists
  const q = query(alertCollection, where("target", "==", target));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    // Update the first matching alert (could be extended to update all)
    const alertDoc = querySnapshot.docs[0];
    await updateDoc(doc(alertCollection, alertDoc.id), {
      "variant": variant,
      "content": content,
    });
  } else {
    const newAlert = new Alert(null, target, variant, content);
    await addDoc(alertCollection, alertConverter.toFirestore(newAlert));
  }
}

export async function getAlertByTarget(target) {
  const q = query(alertCollection, where("target", "==", target));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    return alertConverter.fromFirestore(querySnapshot.docs[0]);
  }
  return null;
}

export async function deleteTargetAlert(target) {
  const q = query(alertCollection, where("target", "==", target));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    await deleteDoc(doc(alertCollection, querySnapshot.docs[0].id));
  }
}

