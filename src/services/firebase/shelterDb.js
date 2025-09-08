import { getDocs, collection, query, where, limit, addDoc, updateDoc, doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import { storage } from "./firebase";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { getAuth } from "firebase/auth";

const shelterConverter = {
    fromFirestore: (doc) => {
        return new Shelter(doc.get("owner"), doc.get("name"), doc.get("lat"), doc.get("lng"), doc.get("address"), doc.get("desc"), doc.get("imgUrl"), doc.get("foodStock"), doc.get("fundsBalance"), doc.get("workers"), doc.id);
    },
    toFirestore: (sh) => {
        return {"owner": sh.owner, "name": sh.name, "lat": sh.position.lat, "lng": sh.position.lng, 
            "address": sh.address, "desc":sh.description, "imgUrl": sh.imgUrl, "foodStock": sh.foodStock, "fundsBalance": sh.fundsBalance, "workers": sh.workers};
    }
}

export class Shelter {
    constructor(_owner, _name, _lat, _lng, _address, _description, _imgUrl = '', _foodStock = 0, _fundsBalance = 0, _workers = [], _id = null) {
        this.owner = _owner;
        this.name = _name;
        this.position = {lat: _lat, lng: _lng};
        this.address = _address
        this.description = _description
        this.imgUrl = _imgUrl;
        this.foodStock = _foodStock;
        this.fundsBalance = _fundsBalance;
        this.workers = _workers;
        this.id = _id;
    }

    static async getAllShelters() {
        const querySnapshot = await getDocs(collection(db, "Shelters"));
        const shelters = querySnapshot.docs.map(doc => shelterConverter.fromFirestore(doc));
        return shelters;
    }

    static async getOwnerShelter(uid) {
        const q = query(collection(db, "Shelters"), where("owner", "==", uid), limit(1))
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const shelter = shelterConverter.fromFirestore(querySnapshot.docs[0]);
            return shelter;
        }
        return null;
    }

    async register() {
        const newDoc = shelterConverter.toFirestore(this);
        await addDoc(collection(db, "Shelters"), newDoc);
    }
}

export async function getShelter(shelterId) {
  const shelterDocRef = doc(db, "Shelters", shelterId);
  const shelterDoc = await getDoc(shelterDocRef);
  return shelterConverter.fromFirestore(shelterDoc);
}

export async function updateShelterDetails(shelter) {
  try {
    const sheltersRef = collection(db, "Shelters");
    const q = query(sheltersRef, where("owner", "==", shelter.owner));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      console.error("No shelter found for owner:", shelter.owner);
      return;
    }
    const shelterDocRef = doc(db, "Shelters", querySnapshot.docs[0].id);
    await updateDoc(shelterDocRef, {
      "name": shelter.name,
      "desc": shelter.description,
      "address": shelter.address,
      "lat": shelter.position.lat,
      "lng": shelter.position.lng,
      "imgUrl": shelter.imgUrl || ''
    });
    console.log("Shelter updated successfully.");
  } catch (error) {
    console.error("Error updating shelter:", error);
  }
}

export async function uploadShelterImage(file, shelterId, prevImgUrl) {
  try {
    // Check if user is authenticated
    const auth = getAuth();
    if (!auth.currentUser) {
      throw new Error("User not authenticated");
    }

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
        console.warn("Failed to delete previous shelter image:", err);
      }
    }
    // Upload new image
    const storageRef = ref(storage, `shelter-images/${shelterId}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading shelter image:", error);
    throw error; // Re-throw to handle in the calling function
  }
}
