import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, Timestamp, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export type Animal = {
  id?: string;
  species: string; // pig, chicken, goat, etc.
  count: number;
  breed: string;
  age: number; // months
  healthStatus: string; // healthy, sick, vaccinated, etc.
  weight: number; // average kg per batch
  lastUpdated?: Timestamp;
};

const animalsCol = collection(db, 'animals');

export const listenAnimals = (onChange: (animals: Animal[]) => void) => {
  const q = query(animalsCol, orderBy('species'));
  return onSnapshot(q, (snapshot) => {
    const list: Animal[] = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    onChange(list);
  });
};

export const addAnimal = async (a: Omit<Animal, 'id' | 'lastUpdated'>) => {
  const speciesId = a.species.toLowerCase();
  await setDoc(doc(animalsCol, speciesId), { ...a, lastUpdated: serverTimestamp() });
};

export const updateAnimal = async (id: string, changes: Partial<Animal>) => {
  const ref = doc(animalsCol, id);
  await updateDoc(ref, { ...changes, lastUpdated: serverTimestamp() });
};

export const deleteAnimal = async (id: string) => {
  const ref = doc(animalsCol, id);
  await deleteDoc(ref);
};

