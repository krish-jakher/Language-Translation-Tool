import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  doc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

export interface TranslationRecord {
  id: string;
  userId: string;
  sourceLang: string;
  targetLang: string;
  inputText: string;
  translatedText: string;
  timestamp: any; // Firestore serverTimestamp or Date ISO string
  isFavorite: boolean;
}

const LOCAL_HISTORY_KEY = 'translasaas_local_history';

/**
 * Unified data helper writing to Firestore (if active) or localStorage (fallback).
 */

export const saveTranslationRecord = async (
  userId: string,
  sourceLang: string,
  targetLang: string,
  inputText: string,
  translatedText: string,
  isFavorite: boolean = false
): Promise<TranslationRecord> => {
  const newRecord = {
    userId,
    sourceLang,
    targetLang,
    inputText,
    translatedText,
    isFavorite,
  };

  if (isFirebaseConfigured && db) {
    try {
      const docRef = await addDoc(collection(db, 'translations'), {
        ...newRecord,
        timestamp: serverTimestamp(),
      });
      return {
        id: docRef.id,
        ...newRecord,
        timestamp: new Date().toISOString(),
      };
    } catch (e) {
      console.error('Firestore save failed, writing locally instead: ', e);
    }
  }

  // LocalStorage fallback
  const localId = `local_tr_${Date.now()}`;
  const localRecord: TranslationRecord = {
    id: localId,
    ...newRecord,
    timestamp: new Date().toISOString(),
  };

  const currentHistory = getLocalHistory();
  currentHistory.unshift(localRecord);
  saveLocalHistory(currentHistory);

  return localRecord;
};

export const fetchTranslationHistory = async (userId: string): Promise<TranslationRecord[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'translations'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const records: TranslationRecord[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        records.push({
          id: doc.id,
          userId: data.userId,
          sourceLang: data.sourceLang,
          targetLang: data.targetLang,
          inputText: data.inputText,
          translatedText: data.translatedText,
          timestamp: data.timestamp?.toDate ? data.timestamp.toDate().toISOString() : new Date().toISOString(),
          isFavorite: !!data.isFavorite,
        });
      });
      return records;
    } catch (e) {
      console.error('Firestore fetch failed, reading locally instead: ', e);
    }
  }

  // LocalStorage fallback
  return getLocalHistory().filter(r => r.userId === userId);
};

export const toggleFavoriteRecord = async (
  recordId: string,
  isFavorite: boolean
): Promise<void> => {
  if (isFirebaseConfigured && db && !recordId.startsWith('local_tr_')) {
    try {
      const docRef = doc(db, 'translations', recordId);
      await updateDoc(docRef, { isFavorite });
      return;
    } catch (e) {
      console.error('Firestore toggle favorite failed, updating locally instead: ', e);
    }
  }

  // LocalStorage fallback
  const currentHistory = getLocalHistory();
  const index = currentHistory.findIndex((r) => r.id === recordId);
  if (index !== -1) {
    currentHistory[index].isFavorite = isFavorite;
    saveLocalHistory(currentHistory);
  }
};

export const deleteTranslationRecord = async (recordId: string): Promise<void> => {
  if (isFirebaseConfigured && db && !recordId.startsWith('local_tr_')) {
    try {
      const docRef = doc(db, 'translations', recordId);
      await deleteDoc(docRef);
      return;
    } catch (e) {
      console.error('Firestore delete failed, removing locally instead: ', e);
    }
  }

  // LocalStorage fallback
  const currentHistory = getLocalHistory();
  const filtered = currentHistory.filter((r) => r.id !== recordId);
  saveLocalHistory(filtered);
};

// --- LocalStorage Helpers ---
const getLocalHistory = (): TranslationRecord[] => {
  const data = localStorage.getItem(LOCAL_HISTORY_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
};

const saveLocalHistory = (history: TranslationRecord[]) => {
  localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(history));
};
