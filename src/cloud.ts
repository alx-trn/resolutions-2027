// Chargé à part : l'app démarre sans attendre Firebase.
import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider, connectAuthEmulator, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, type User,
} from 'firebase/auth'
import {
  clearIndexedDbPersistence, collection, connectFirestoreEmulator, deleteField, doc, getDocsFromServer, initializeFirestore, onSnapshot, persistentLocalCache, persistentMultipleTabManager,
  terminate, waitForPendingWrites, writeBatch, type QuerySnapshot,
} from 'firebase/firestore'
import type { Data, DayLog, Resolution } from './logic'
import type { Op } from './merge'
import { attach, detach, forget, linkedTo, receive } from './store'
import type { SyncState } from './sync'

// Identifiants publics de l'app web : l'accès aux données est protégé par firestore.rules.
const app = initializeApp({
  apiKey: 'AIzaSyAGK2sCr6ggOjL6-uX_dfK-Lw96DckgrJE', authDomain: 'resolutions-2027.firebaseapp.com', projectId: 'resolutions-2027',
  storageBucket: 'resolutions-2027.firebasestorage.app', messagingSenderId: '441270728695', appId: '1:441270728695:web:51f789e94ef7af2adba0f2',
})
const auth = getAuth(app)
auth.languageCode = 'fr'
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
if (import.meta.env.MODE === 'emulateur') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

const toData = (rs: QuerySnapshot, ds: QuerySnapshot): Data => ({
  resolutions: Object.fromEntries(rs.docs.map(d => [d.id, d.data() as Resolution])),
  days: Object.fromEntries(ds.docs.map(d => [d.id, { marks: {}, plein: false, ...d.data() } as DayLog])),
})

let stop = () => {}

export function start(report: (s: Partial<SyncState>) => void) {
  const fail = (e: unknown) => report({ status: 'erreur', error: messageOf(e) })

  const sender = (uid: string) => (ops: Op[]) => {
    for (let i = 0; i < ops.length; i += 400) {
      const batch = writeBatch(db)
      for (const op of ops.slice(i, i + 400)) {
        if (op.type === 'resolution') batch.set(doc(db, 'users', uid, 'resolutions', op.value.id), op.value)
        else if (op.type === 'suppression') batch.delete(doc(db, 'users', uid, 'resolutions', op.id))
        else if (op.type === 'carnet') batch.set(doc(db, 'users', uid, 'jours', op.key), { mood: op.mood ?? deleteField(), note: op.note || deleteField() }, { merge: true })
        else batch.set(doc(db, 'users', uid, 'jours', op.key), { marks: { [op.id]: op.mark ?? deleteField() }, plein: op.plein }, { merge: true })
      }
      batch.commit().catch(fail) // hors-ligne, l'envoi attend le retour du réseau
    }
  }

  const follow = (user: User) => {
    const seen: { r?: QuerySnapshot; d?: QuerySnapshot } = {}
    const update = () => {
      const { r, d } = seen
      if (!r || !d) return
      // Un cache vide ne dit rien du compte : on garde l'affichage de l'appareil.
      if (r.metadata.fromCache && d.metadata.fromCache && r.empty && d.empty) return report({ status: 'attente' })
      receive(toData(r, d))
      const pending = r.metadata.hasPendingWrites || d.metadata.hasPendingWrites
      report({ status: pending || r.metadata.fromCache || d.metadata.fromCache ? 'attente' : 'a-jour', error: '' })
    }
    const opts = { includeMetadataChanges: true }
    const a = onSnapshot(collection(db, 'users', user.uid, 'resolutions'), opts, s => { seen.r = s; update() }, fail)
    const b = onSnapshot(collection(db, 'users', user.uid, 'jours'), opts, s => { seen.d = s; update() }, fail)
    stop = () => { a(); b() }
  }

  onAuthStateChanged(auth, async user => {
    stop(); stop = () => {}; detach()
    if (!user) return report({ email: null, status: 'deconnecte' })
    report({ email: user.email ?? 'Compte connecté', status: 'attente', error: '' })
    try {
      if (linkedTo() === user.uid) attach(user.uid, sender(user.uid))
      else {
        const [r, d] = await Promise.all(['resolutions', 'jours'].map(c => getDocsFromServer(collection(db, 'users', user.uid, c))))
        if (auth.currentUser?.uid !== user.uid) return
        attach(user.uid, sender(user.uid), toData(r, d))
      }
      follow(user)
    } catch (e) { fail(e) }
  })
}

export const google = () => signInWithPopup(auth, new GoogleAuthProvider())
export const login = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password)
export const signup = (email: string, password: string) => createUserWithEmailAndPassword(auth, email, password)
export const reset = (email: string) => sendPasswordResetEmail(auth, email)

/** Quitte le compte et vide l'appareil, seulement une fois que tout est bien envoyé. */
export async function logout() {
  if (!navigator.onLine) throw { code: 'app/hors-ligne' }
  await Promise.race([waitForPendingWrites(db), new Promise((_, no) => setTimeout(() => no({ code: 'app/envoi' }), 8000))])
  stop(); detach()
  await signOut(auth)
  forget()
  await terminate(db); await clearIndexedDbPersistence(db).catch(() => {})
  location.reload()
}

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Adresse e-mail ou mot de passe incorrect.',
  'auth/invalid-email': 'Cette adresse e-mail n’est pas valide.',
  'auth/email-already-in-use': 'Un compte existe déjà avec cette adresse. Connecte-toi plutôt.',
  'auth/weak-password': 'Choisis un mot de passe d’au moins 6 caractères.',
  'auth/password-does-not-meet-requirements': 'Choisis un mot de passe plus long et plus varié.',
  'auth/missing-password': 'Entre ton mot de passe.',
  'auth/too-many-requests': 'Trop d’essais. Attends quelques minutes puis réessaie.',
  'auth/network-request-failed': 'Pas de connexion internet. Réessaie une fois en ligne.',
  'auth/popup-blocked': 'La fenêtre Google a été bloquée. Autorise-la, ou utilise ton e-mail.',
  'auth/unauthorized-domain': 'Cette adresse web n’est pas autorisée dans Firebase.',
  'auth/operation-not-allowed': 'Ce mode de connexion n’est pas activé dans Firebase.',
  'permission-denied': 'Le compte refuse l’accès aux données. Vérifie les règles Firestore.',
  unavailable: 'Impossible de joindre la synchronisation. Réessaie une fois en ligne.',
  'app/hors-ligne': 'Tu es hors-ligne. Reconnecte-toi à internet avant de te déconnecter.',
  'app/envoi': 'Des modifications ne sont pas encore envoyées. Réessaie dans un instant.',
}
export const messageOf = (e: unknown) => {
  const code = (e as { code?: string })?.code ?? ''
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return ''
  return MESSAGES[code] ?? 'Quelque chose n’a pas fonctionné. Réessaie dans un instant.'
}
