import { getAuth } from "firebase/auth";
import { addDoc, collection, doc, updateDoc, query, where, getDocs, deleteDoc, getDoc, writeBatch } from "firebase/firestore";
import { ref, deleteObject, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage, db } from "./firebase";

const animalConverter = {
  fromFirestore: (doc) => {
    return new Animal(doc.get("shelter id"), doc.get("name"), doc.get("breed"), doc.get("imgUrl"), doc.get("gender"), doc.get("age"), doc.get("adoption status"), doc.get("vaccination"), doc.get("register date"), doc.get("notes"), doc.get("last fed")?.toDate(), doc.id);
  },
  toFirestore: (an) => {
    return { "shelter id": an.shelterId, "name": an.name, "breed": an.breed, "imgUrl": an.imgUrl, "gender": an.gender, "age": an.age, "adoption status": an.adoptionStatus, "vaccination": an.vaccination, "register date": an.registeredDate, "notes": an.notes, "last fed": null };
  }
};
class Animal {
  constructor(_shelterId, _name, _breed, _imgUrl, _gender, _age, _adoptionStatus, _vaccination,
    _registeredDate, _notes, _lastFed, _docId) {
    this.shelterId = _shelterId;
    this.name = _name;
    this.breed = _breed;
    this.imgUrl = _imgUrl;
    this.gender = _gender;
    this.age = _age;
    this.adoptionStatus = _adoptionStatus;
    this.vaccination = _vaccination;
    this.registeredDate = _registeredDate;
    this.notes = _notes;
    this.lastFed = _lastFed;
    this.docId = _docId;
  }
}

async function uploadAnimalImg(file, shelterId, prevImgUrl) {
  try {
    // Check if user is authenticated
    const auth = getAuth();
    if (!auth.currentUser) {
      throw new Error("User not authenticated");
    }

    // If no file is provided, return the existing image URL
    if (!file) {
      return prevImgUrl || '';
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
        console.warn("Failed to delete previous animal image:", err);
      }
    }
    // Upload new image
    const storageRef = ref(storage, `shelter-images/${shelterId}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading animal image:", error);
    throw error; // Re-throw to handle in the calling function
  }
}

export async function registerAnimal(animal, file, prevImgUrl) {
  try {
    let imgUrl = '';
    if (file) {
      imgUrl = await uploadAnimalImg(file, animal.shelterId, prevImgUrl);
    }
    animal.imgUrl = imgUrl;
    const newDoc = animalConverter.toFirestore(animal);
    await addDoc(collection(db, "Animals"), newDoc);
  } catch (error) {
    console.error("Error registering animal:", error);
    throw error; // Re-throw to handle in the calling function
  }
}

export async function updateAnimal(animal, file, prevImgUrl) {
  try {
    let imgUrl = animal.imgUrl; // Keep existing image URL by default

    if (file) {
      // Only upload new image if a file is provided
      imgUrl = await uploadAnimalImg(file, animal.shelterId, prevImgUrl);
    } else {
      // If no file is provided, keep the existing image URL
      imgUrl = prevImgUrl || animal.imgUrl;
    }

    animal.imgUrl = imgUrl;
    const docRef = doc(db, "Animals", animal.docId);
    await updateDoc(docRef, animalConverter.toFirestore(animal));
  } catch (error) {
    console.error("Error updating animal:", error);
    throw error; // Re-throw to handle in the calling function
  }
}

export async function getAnimal(animalId) {
  const docRef = doc(db, "Animals", animalId);
  const docSnap = await getDoc(docRef);
  return animalConverter.fromFirestore(docSnap);
}

export async function getAllAnimals(shelterId) {
  const q = query(collection(db, "Animals"), where("shelter id", "==", shelterId));
  const querySnapshot = await getDocs(q);
  const animals = querySnapshot.docs.map(doc => animalConverter.fromFirestore(doc));
  return animals;
}

export async function deleteAnimal(animal) {
  if (animal.imgUrl) {
    try {
      const imageRef = ref(storage, animal.imgUrl);
      await deleteObject(imageRef);
    } catch (error) {
      console.warn("Failed to delete animal image, it may not exist in storage.", error);
    }
  }

  const docRef = doc(db, "Animals", animal.docId);
  if (docRef) {
    await deleteDoc(docRef);
  }
  else {
    console.error("Animal deletion failed");
  }
}

export async function feedAnimal(animalIds) {
  const batch = writeBatch(db);
  animalIds.forEach(async (animalId) => {
    const docRef = doc(db, "Animals", animalId);
    batch.update(docRef, { "last fed": new Date() });
  });
  await batch.commit();
}
