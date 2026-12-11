import { initializeApp } from "firebase/app"
import { getAnalytics, isSupported } from "firebase/analytics"
import { getAuth, GoogleAuthProvider } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyADhWfT0EGHTS-lLKPN_H4Hef9WFsApSPQ",
  authDomain: "acadimia-1994.firebaseapp.com",
  projectId: "acadimia-1994",
  storageBucket: "acadimia-1994.firebasestorage.app",
  messagingSenderId: "384160023675",
  appId: "1:384160023675:web:d303056a17bdcb63004ede",
  measurementId: "G-VBX1RJHXVL",
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
auth.languageCode = "pt-BR"
export const db = getFirestore(app)

export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: "select_account" })

// Analytics só onde o navegador suporta (evita erro em alguns celulares e no modo privado).
isSupported()
  .then((ok) => {
    if (ok) getAnalytics(app)
  })
  .catch(() => {})
