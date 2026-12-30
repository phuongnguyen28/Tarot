import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  FIELD_LIMITS,
  type DrawnCardSelection,
  type SavedReading,
  type TarotReadingResult,
  type UserProfileDoc,
} from '../types/tarot';

const USERS_COL = 'users';
const READINGS_COL = 'readings';

function clamp(str: string, max: number): string {
  return (str || '').trim().slice(0, max);
}

export async function loadUserProfile(uid: string): Promise<UserProfileDoc | null> {
  const path = `${USERS_COL}/${uid}`;
  try {
    const snap = await getDoc(doc(db, USERS_COL, uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid || uid),
      displayName: String(d.displayName || ''),
      email: String(d.email || ''),
      photoURL: typeof d.photoURL === 'string' ? d.photoURL : undefined,
      defaultBirthDate: typeof d.defaultBirthDate === 'string' ? d.defaultBirthDate : undefined,
      defaultJob: typeof d.defaultJob === 'string' ? d.defaultJob : undefined,
      defaultMaritalStatus: typeof d.defaultMaritalStatus === 'string' ? d.defaultMaritalStatus : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(profile: {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  defaultBirthDate?: string;
  defaultJob?: string;
  defaultMaritalStatus?: string;
}): Promise<void> {
  const path = `${USERS_COL}/${profile.uid}`;
  try {
    const ref = doc(db, USERS_COL, profile.uid);
    const snap = await getDoc(ref);

    const safeDisplayName = clamp(profile.displayName || 'Người tìm đường', FIELD_LIMITS.DISPLAY_NAME_MAX);
    const safeEmail = clamp(profile.email, FIELD_LIMITS.EMAIL_MAX);
    const safePhoto = clamp(profile.photoURL || '', FIELD_LIMITS.PHOTO_URL_MAX);
    const safeBirth = clamp(profile.defaultBirthDate || '', FIELD_LIMITS.BIRTH_DATE_MAX);
    const safeJob = clamp(profile.defaultJob || '', FIELD_LIMITS.JOB_MAX);
    const safeMarital = clamp(profile.defaultMaritalStatus || '', FIELD_LIMITS.MARITAL_MAX);

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: profile.uid,
        displayName: safeDisplayName,
        email: safeEmail,
        ...(safePhoto ? { photoURL: safePhoto } : {}),
        ...(safeBirth ? { defaultBirthDate: safeBirth } : {}),
        ...(safeJob ? { defaultJob: safeJob } : {}),
        ...(safeMarital ? { defaultMaritalStatus: safeMarital } : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: safeDisplayName,
        ...(safePhoto ? { photoURL: safePhoto } : {}),
        defaultBirthDate: safeBirth,
        defaultJob: safeJob,
        defaultMaritalStatus: safeMarital,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listUserReadings(uid: string): Promise<SavedReading[]> {
  try {
    const q = query(
      collection(db, READINGS_COL),
      where('ownerId', '==', uid),
      limit(40)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const createdAtVal = d.createdAt;
      const createdAtMs =
        createdAtVal instanceof Timestamp
          ? createdAtVal.toMillis()
          : typeof createdAtVal === 'number'
            ? createdAtVal
            : Date.now();
      return {
        id: docSnap.id,
        ownerId: String(d.ownerId || uid),
        spreadId: String(d.spreadId || 'past-present-future'),
        spreadName: String(d.spreadName || ''),
        question: String(d.question || ''),
        seekerName: String(d.seekerName || ''),
        birthDate: String(d.birthDate || ''),
        zodiac: String(d.zodiac || ''),
        lifePath: Number(d.lifePath || 0),
        job: String(d.job || ''),
        maritalStatus: String(d.maritalStatus || ''),
        cards: Array.isArray(d.cards) ? (d.cards as DrawnCardSelection[]) : [],
        reading: d.reading as TarotReadingResult,
        createdAtMs,
      };
    });
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, READINGS_COL);
  }
}

export async function saveTarotReading(payload: {
  ownerId: string;
  spreadId: string;
  spreadName: string;
  question: string;
  seekerName: string;
  birthDate: string;
  zodiac: string;
  lifePath: number;
  job: string;
  maritalStatus: string;
  cards: DrawnCardSelection[];
  reading: TarotReadingResult;
}): Promise<SavedReading> {
  const newId = `rd_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `${READINGS_COL}/${newId}`;

  const safeCards = payload.cards.slice(0, 3).map((c, idx) => ({
    cardId: clamp(c.cardId, FIELD_LIMITS.CARD_ID_MAX),
    orientation: c.orientation === 'reversed' ? ('reversed' as const) : ('upright' as const),
    positionIndex: idx as 0 | 1 | 2,
    positionLabel: clamp(c.positionLabel || `Lá ${idx + 1}`, 80),
  }));

  const safeReading: TarotReadingResult = {
    opening: clamp(payload.reading.opening, 1450),
    cardReadings: payload.reading.cardReadings.slice(0, 3).map((cr) => ({
      positionLabel: clamp(cr.positionLabel, 80),
      cardName: clamp(cr.cardName, 100),
      orientation: cr.orientation === 'reversed' ? 'reversed' : 'upright',
      interpretation: clamp(cr.interpretation, 2000),
      connectionToSeeker: clamp(cr.connectionToSeeker, 1200),
    })),
    synthesis: clamp(payload.reading.synthesis, 2900),
    directAnswer: clamp(payload.reading.directAnswer, 1450),
    advice: payload.reading.advice.slice(0, 5).map((a) => clamp(a, 500)).filter(Boolean),
    oracleTitle: clamp(payload.reading.oracleTitle, 155),
    oracleMessage: clamp(payload.reading.oracleMessage, 780),
    oracleMantra: clamp(payload.reading.oracleMantra, 290),
    artPrompt: clamp(payload.reading.artPrompt, 1150),
  };

  const docData = {
    ownerId: clamp(payload.ownerId, FIELD_LIMITS.UID_MAX),
    spreadId: clamp(payload.spreadId, FIELD_LIMITS.SPREAD_ID_MAX),
    spreadName: clamp(payload.spreadName, FIELD_LIMITS.SPREAD_NAME_MAX),
    question: clamp(payload.question, FIELD_LIMITS.QUESTION_MAX),
    seekerName: clamp(payload.seekerName, FIELD_LIMITS.DISPLAY_NAME_MAX),
    birthDate: clamp(payload.birthDate, FIELD_LIMITS.BIRTH_DATE_MAX),
    zodiac: clamp(payload.zodiac, FIELD_LIMITS.ZODIAC_MAX),
    lifePath: Math.max(0, Math.min(33, Math.round(payload.lifePath || 0))),
    job: clamp(payload.job, FIELD_LIMITS.JOB_MAX),
    maritalStatus: clamp(payload.maritalStatus, FIELD_LIMITS.MARITAL_MAX),
    cards: safeCards,
    reading: safeReading,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, READINGS_COL, newId), docData);
    return {
      id: newId,
      ownerId: docData.ownerId,
      spreadId: docData.spreadId,
      spreadName: docData.spreadName,
      question: docData.question,
      seekerName: docData.seekerName,
      birthDate: docData.birthDate,
      zodiac: docData.zodiac,
      lifePath: docData.lifePath,
      job: docData.job,
      maritalStatus: docData.maritalStatus,
      cards: safeCards,
      reading: safeReading,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteTarotReading(readingId: string): Promise<void> {
  const path = `${READINGS_COL}/${readingId}`;
  try {
    await deleteDoc(doc(db, READINGS_COL, readingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
