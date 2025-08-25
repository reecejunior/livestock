import { collection, doc, onSnapshot, orderBy, query, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

export type TransactionType = 'sale' | 'purchase';

export type LivestockTransaction = {
  id?: string;
  type: TransactionType; // sale or purchase
  species: string;
  quantity: number;
  pricePerAnimal: number;
  totalAmount: number; // calculated
  buyerOrSeller: string;
  timestamp?: any;
};

const transactionsCol = collection(db, 'transactions');
const animalsCol = collection(db, 'animals');

export const listenTransactions = (onChange: (transactions: LivestockTransaction[]) => void) => {
  const q = query(transactionsCol, orderBy('timestamp', 'desc'));
  return onSnapshot(q, (snap) => {
    onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
  });
};

export const recordTransaction = async (t: Omit<LivestockTransaction, 'id' | 'totalAmount' | 'timestamp'>) => {
  const totalAmount = t.quantity * t.pricePerAnimal;
  await runTransaction(db, async (trx) => {
    const speciesId = t.species.toLowerCase();
    const animalRef = doc(animalsCol, speciesId);
    const animalSnap = await trx.get(animalRef as any);
    const current = animalSnap.exists() ? (animalSnap.data() as any) : undefined;
    const currentCount = current?.count || 0;
    const delta = t.type === 'purchase' ? t.quantity : -t.quantity;
    const newCount = Math.max(0, currentCount + delta);

    if (animalSnap.exists()) {
      trx.update(animalRef, { count: newCount, lastUpdated: serverTimestamp() });
    } else {
      trx.set(animalRef, {
        species: t.species,
        count: newCount,
        breed: current?.breed ?? '',
        age: current?.age ?? 0,
        healthStatus: current?.healthStatus ?? 'healthy',
        weight: current?.weight ?? 0,
        lastUpdated: serverTimestamp(),
      });
    }

    const txRef = doc(transactionsCol);
    trx.set(txRef, {
      ...t,
      totalAmount,
      timestamp: serverTimestamp(),
    });
  });
};

