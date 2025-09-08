import { query, collection, where, getDocs, addDoc, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { getAnimal } from "./animalDb";
import { addAlert } from "./alertDB";

class Appointment {
  constructor(apptId, shelterId, animalId, uid, date, time, name, phone, status) {
    this.apptId = apptId;
    this.shelterId = shelterId;
    this.animalId = animalId;
    this.uid = uid;
    this.date = date;
    this.time = time;
    this.name = name;
    this.phone = phone;
    this.status = status;
  }
}

const appointmentConverter = {
  toFirestore: (appt) => {
    return {
      "shelter id": appt.shelterId,
      "animal id": appt.animalId,
      "date": appt.date,
      "time": appt.time,
      "name": appt.name,
      "phone": appt.phone,
      "uid": appt.uid,
      "status": appt.status
    }
  },
  fromFirestore: (doc) => {
    return new Appointment(doc.id, doc.get("shelter id"), doc.get("animal id"), doc.get("uid"), doc.get("date"), doc.get("time"), doc.get("name"), doc.get("phone"), doc.get("status"));
  }
}

const appointmentCollection = collection(db, "Appointments");

function toDateString(dateObj) {
  // If Firestore Timestamp, convert to JS Date
  if (dateObj && typeof dateObj.toDate === "function") {
    dateObj = dateObj.toDate();
  }
  // Now dateObj is a JS Date
  if (dateObj instanceof Date) {
    return dateObj.toISOString().split("T")[0]; // "YYYY-MM-DD"
  }
  // If already a string, return as is
  return dateObj;
}

export async function getAppointments(uid) {
  const q = query(appointmentCollection, where("uid", "==", uid));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => appointmentConverter.fromFirestore(doc));
}

export async function hasAppointment(uid, shelterId, animalId) {
  const q = query(appointmentCollection, where("uid", "==", uid), where("shelter id", "==", shelterId), where("animal id", "==", animalId));
  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty;
}

export async function bookAppointment(uid, shelterId, animalId, date, time, name, phone) {
  // Convert date to "YYYY-MM-DD" string
  const dateString = toDateString(date);
  console.log("shelterID", shelterId);

  try {
    const newDoc = {
      "shelter id": shelterId,
      "animal id": animalId,
      "date": dateString,
      "time": time,
      "name": name,
      "phone": phone,
      "uid": uid,
      "status": "pending"
    };
    await addDoc(appointmentCollection, newDoc);
  } catch (error) {
    console.error("Error booking appointment:", error);
    throw error;
  }
}

export async function cancelAppointment(appt, owner = false, reason = "") {
  try {
    // Directly reference the document by its ID and delete it
    const docRef = doc(appointmentCollection.firestore, appointmentCollection.path, appt.apptId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error canceling appointment:", error);
    throw error;
  }
  if (owner) {
    const animal = await getAnimal(appt.animalId);
    await addAlert(appt.uid, "danger", "Your appointment with " + animal.name + " has been cancelled. Reason: " + reason);
  }
}

// Get all appointments for a specific shelter
export async function getAppointmentsByShelter(shelterId) {
  const q = query(appointmentCollection, where("shelter id", "==", shelterId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => appointmentConverter.fromFirestore(doc));
}

export async function acceptAppointment(appt) {
  const docRef = doc(appointmentCollection.firestore, appointmentCollection.path, appt.apptId);
  await updateDoc(docRef, { status: "accepted" });
  const animal = await getAnimal(appt.animalId);
  await addAlert(appt.uid, "success", "Your appointment with " + animal.name + " has been accepted. Please be at the shelter on time.");
}

export async function completeAppointment(appt) {
  const docRef = doc(appointmentCollection.firestore, appointmentCollection.path, appt.apptId);
  await deleteDoc(docRef);
}