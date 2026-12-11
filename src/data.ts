import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore"
import type { User } from "firebase/auth"
import { db } from "./firebase"
import { byDateDesc } from "./lib/dates"
import type { MeasureEntry, UserProfile, WeightEntry } from "./types"

// Os campos e coleções são os mesmos de antes, para os dados já salvos continuarem valendo.
// weights:  { date: "AAAA-MM-DD", value: number, userId }
// measures: { value: string, date: "AAAA-MM-DD", part, userId }

// ---------------- Peso ----------------
export async function fetchWeights(userId: string): Promise<WeightEntry[]> {
  const snap = await getDocs(query(collection(db, "weights"), where("userId", "==", userId)))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WeightEntry, "id">) })).sort(byDateDesc)
}

export async function addWeight(userId: string, value: number, date: string): Promise<WeightEntry> {
  const entry = { date, value, userId }
  const ref = await addDoc(collection(db, "weights"), entry)
  return { id: ref.id, ...entry }
}

export async function updateWeight(id: string, value: number, date: string) {
  await updateDoc(doc(db, "weights", id), { date, value })
}

export async function deleteWeight(id: string) {
  await deleteDoc(doc(db, "weights", id))
}

// ---------------- Medidas ----------------
export async function fetchMeasures(userId: string): Promise<MeasureEntry[]> {
  const snap = await getDocs(query(collection(db, "measures"), where("userId", "==", userId)))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MeasureEntry, "id">) })).sort(byDateDesc)
}

export async function addMeasure(userId: string, part: string, value: string, date: string): Promise<MeasureEntry> {
  const entry = { value, date, part, userId }
  const ref = await addDoc(collection(db, "measures"), entry)
  return { id: ref.id, ...entry }
}

export async function updateMeasure(id: string, value: string, date: string) {
  await updateDoc(doc(db, "measures", id), { value, date })
}

export async function deleteMeasure(id: string) {
  await deleteDoc(doc(db, "measures", id))
}

export function groupByPart(measures: MeasureEntry[]): Record<string, MeasureEntry[]> {
  const out: Record<string, MeasureEntry[]> = {}
  for (const m of measures) {
    ;(out[m.part] ||= []).push(m)
  }
  for (const part of Object.keys(out)) out[part].sort(byDateDesc)
  return out
}

// ---------------- Perfil ----------------
/**
 * Cria ou atualiza users/{uid} com nome, e-mail e foto.
 * Nunca grava "role": quem vira admin é definido só pelo console do Firebase.
 */
export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const ref = doc(db, "users", user.uid)
  const base = {
    email: user.email ?? null,
    displayName: user.displayName ?? null,
    photoURL: user.photoURL ?? null,
  }
  const snap = await getDoc(ref)
  if (snap.exists()) {
    await setDoc(ref, { ...base, lastLogin: serverTimestamp() }, { merge: true })
  } else {
    await setDoc(ref, { ...base, createdAt: serverTimestamp(), lastLogin: serverTimestamp() })
  }
  const role = snap.exists() ? (snap.data().role as string | undefined) : undefined
  return { uid: user.uid, ...base, role }
}

// ---------------- Admin ----------------
export async function fetchAllUsers(): Promise<UserProfile[]> {
  const snap = await getDocs(collection(db, "users"))
  return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<UserProfile, "uid">) }))
}

export async function fetchAllWeights(): Promise<WeightEntry[]> {
  const snap = await getDocs(collection(db, "weights"))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WeightEntry, "id">) })).sort(byDateDesc)
}

export async function fetchAllMeasures(): Promise<MeasureEntry[]> {
  const snap = await getDocs(collection(db, "measures"))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MeasureEntry, "id">) })).sort(byDateDesc)
}
