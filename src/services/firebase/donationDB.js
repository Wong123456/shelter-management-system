import { addDoc, collection, getDocs, query, where, orderBy, onSnapshot, doc, updateDoc, increment } from "firebase/firestore";
import { db } from "./firebase";

export class Donation {
  constructor(donorUid, shelterId, amount, donorName, donorEmail, message, timestamp = new Date(), docId = null) {
    this.docId = docId;
    this.donorUid = donorUid;
    this.timestamp = timestamp;
    this.donorName = donorName;
    this.shelterId = shelterId;
    this.donorEmail = donorEmail;
    this.message = message;
    this.amount = amount;
  }
}

const donationConverter = {
  toFirestore: (donation) => {
    return {
      "uid": donation.donorUid,
      "timestamp": donation.timestamp,
      "name": donation.donorName,
      "shelterId": donation.shelterId,
      "email": donation.donorEmail,
      "message": donation.message,
      "amount": donation.amount,
    }
  },
  fromFirestore: (doc) => {
    return new Donation(doc.get("uid"), doc.get("shelterId"), doc.get("amount"), doc.get("name"), doc.get("email"), doc.get("message"), doc.get("timestamp").toDate(), doc.id);
  }
}

export async function addDonation(uid, shelterId, amount, donorName, donorEmail, message) {
  const donation = new Donation(uid, shelterId, amount, donorName, donorEmail, message);
  await addDoc(collection(db, "Donations"), donationConverter.toFirestore(donation));
  const shelterRef = doc(db, "Shelters", shelterId);
  await updateDoc(shelterRef, {
    fundsBalance: increment(amount)
  });
}

export async function getDonationsByShelter(shelterId) {
  const q = query(collection(db, "Donations"), where("shelterId", "==", shelterId), orderBy("timestamp", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => donationConverter.fromFirestore(doc));
}

export async function realTimeGetDonationsByShelter(shelterId, onDataReceived) {
  const q = query(collection(db, "Donations"), where("shelterId", "==", shelterId), orderBy("timestamp", "desc"));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const donations = snapshot.docs.map(doc => {
      return donationConverter.fromFirestore(doc);
    });
    onDataReceived(donations);
  });
  return unsubscribe;
}

class Expense {
  constructor(shelterId, action, amount, timestamp = new Date(), docId = null) {
    this.docId = docId;
    this.shelterId = shelterId;
    this.action = action;
    this.amount = amount;
    this.timestamp = timestamp;
  }
}

const expenseConverter = {
  toFirestore: (expense) => {
    return {
      "shelterId": expense.shelterId,
      "action": expense.action,
      "amount": expense.amount,
      "timestamp": expense.timestamp,
    };
  },
  fromFirestore: (doc) => {return new Expense(doc.get("shelterId"), doc.get("action"), doc.get("amount"), doc.get("timestamp").toDate(), doc.id);}
}

export async function getExpensesByShelter(shelterId) {
  const q = query(collection(db, "Expenses"), where("shelterId", "==", shelterId), orderBy("timestamp", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => expenseConverter.fromFirestore(doc));
}

export async function addExpense(shelterId, action, amount) {
  const expense = new Expense(shelterId, action, amount);
  await addDoc(collection(db, "Expenses"), expenseConverter.toFirestore(expense));
  const shelterRef = doc(db, "Shelters", shelterId);
  await updateDoc(shelterRef, {
    fundsBalance: increment(-amount)
  });
}

export async function realTimeGetExpensesByShelter(shelterId, onDataReceived) {
  const q = query(collection(db, "Expenses"), where("shelterId", "==", shelterId), orderBy("timestamp", "desc"));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const expenses = snapshot.docs.map(doc => expenseConverter.fromFirestore(doc));
    onDataReceived(expenses);
  });
  return unsubscribe;
}

export async function getDonationsAndExpensesByShelter(shelterId) {
 const donations = await getDonationsByShelter(shelterId);
 const expenses = await getExpensesByShelter(shelterId);
 const donationsWithType = donations.map(donation => ({...donation, type: "donation"}));
 const expensesWithType = expenses.map(expense => ({...expense, type: "expense"}));
 return [...donationsWithType, ...expensesWithType].sort((a, b) => b.timestamp - a.timestamp);
}