import { doc, getDoc, setDoc, addDoc, collection, query, getDocs, where, orderBy, updateDoc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

class FoodStockTx {
  constructor(shelterId, action, amount, timestamp) {
    this.shelterId = shelterId;
    this.action = action;
    this.amount = amount;
    this.timestamp = timestamp;
  }
  
}

const foodStockTxConverter = {
  toFirestore: (foodStockTx) => {
    return {
      "shelterId": foodStockTx.shelterId,
      "action": foodStockTx.action,
      "amount": foodStockTx.amount,
      "timestamp": foodStockTx.timestamp,
    };
  },
  fromFirestore: (doc) => {
    return new FoodStockTx(doc.get("shelterId"), doc.get("action"), doc.get("amount"), doc.get("timestamp").toDate());
  }
};

export async function realTimeFoodStockListening(shelterId, onFoodStock) {
  const docRef = doc(db, "Shelters", shelterId);
  const unsubscribe = onSnapshot(docRef, (snapshot) => {
    const foodStock = snapshot.get("foodStock");
    onFoodStock(foodStock);
  });
  return unsubscribe;
}

export async function getFoodStockByShelterId(shelterId) {
  const docRef = doc(db, "Shelters", shelterId);
  const snapshot = await getDoc(docRef);
  if (!snapshot.exists()) {
    return null;
  }
  return snapshot.get("foodStock");
}

export async function updateFoodStock(shelterId, foodStock) {
  const docRef = doc(db, "Shelters", shelterId);
  await updateDoc(docRef, { foodStock });
}

export async function getFoodStockTransactions(shelterId) {
  const q = query(collection(db, "FoodStockTransactions"), where("shelterId", "==", shelterId), orderBy("timestamp", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => foodStockTxConverter.fromFirestore(doc))
  .filter(tx => tx.timestamp > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
}

export async function addFoodStockTx(shelterId, action, amount) {
  const numericAmount = typeof amount === "number" ? amount : parseFloat(amount);
  if (isNaN(numericAmount)) {
    throw new Error("addFoodStockTx: 'amount' must be a valid number");
  }

  const tx = new FoodStockTx(shelterId, action, numericAmount, new Date());
  await addDoc(
    collection(db, "FoodStockTransactions"),
    foodStockTxConverter.toFirestore(tx)
  );

  const prevFoodStock = await getFoodStockByShelterId(shelterId);
  let prevFoodStockNum = prevFoodStock;
  if (typeof prevFoodStock !== "number") {
    prevFoodStockNum = parseFloat(prevFoodStock);
  }
  if (action === "use") {
    prevFoodStockNum -= numericAmount;
  } else {
    prevFoodStockNum += numericAmount;
  }
  await updateFoodStock(shelterId, prevFoodStockNum);
}

export async function realTimeTxListening(shelterId, onTx) {
  const q = query(collection(db, "FoodStockTransactions"), where("shelterId", "==", shelterId), orderBy("timestamp", "desc"));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const txs = snapshot.docs.map(doc => foodStockTxConverter.fromFirestore(doc));
    onTx(txs);
  });
  return unsubscribe;
}