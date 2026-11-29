// GadgetLoop backend on Firebase (Authentication + Firestore). Free Spark plan is enough.
// STEP 1: replace the values below with your own Firebase web app config
// (Firebase console > Project settings > Your apps > Web app > Config).
const firebaseConfig = {
  apiKey: "AIzaSyCDro5QbYwleDXm7C_J3UBF5ouNLUiTifw",
  authDomain: "ecebaadhithulam.firebaseapp.com",
  projectId: "ecebaadhithulam",
  appId: "1:474454764249:web:09552493db1896e82e6cc8"
};

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup,
         GoogleAuthProvider, updateProfile, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, collection, onSnapshot, addDoc, updateDoc, doc, writeBatch, getDocs, query, where }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const BAD = 'Gmail or password is incorrect. If you are new, create an account first.';
const MSG = {
  'auth/email-already-in-use': 'This Gmail already has an account. Log in instead.',
  'auth/invalid-credential': BAD, 'auth/wrong-password': BAD, 'auth/user-not-found': BAD, 'auth/invalid-login-credentials': BAD,
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/network-request-failed': 'Network problem. Check your connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was closed before it finished.',
  'auth/unauthorized-domain': 'This website’s domain is not authorised in Firebase. Add it under Authentication, Settings, Authorized domains.',
  'auth/operation-not-allowed': 'This sign-in method is not turned on in Firebase yet.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'The Firebase config in backend.js is not filled in correctly.',
  'permission-denied': 'Not allowed. Use a Gmail account and make sure the Firestore rules are published.'
};
const fe = x => new Error(MSG[x && x.code] || 'Something went wrong. Please try again.');
const toUser = u => ({ id: u.uid, name: u.displayName || (u.email || 'user').split('@')[0] });
let emit = () => {};

export default {
  onAuth(cb) { emit = cb; onAuthStateChanged(auth, u => cb(u ? toUser(u) : null)); },
  async signup(name, email, pw) {
    try {
      const c = await createUserWithEmailAndPassword(auth, email, pw);
      await updateProfile(c.user, { displayName: name });
      emit(toUser(auth.currentUser));
    } catch (x) { throw fe(x); }
  },
  async login(email, pw) { try { await signInWithEmailAndPassword(auth, email, pw); } catch (x) { throw fe(x); } },
  async google() {
    try {
      const c = await signInWithPopup(auth, new GoogleAuthProvider());
      if (!/@gmail\.com$/i.test(c.user.email || '')) { await signOut(auth); throw new Error('Please use a Gmail account.'); }
    } catch (x) { throw x.code ? fe(x) : x; }
  },
  logout: () => signOut(auth),
  watch(cb) {
    let I = [], R = [];
    const push = () => cb({ items: [...I].sort((a, b) => b.ts - a.ts), reviews: [...R].sort((a, b) => a.ts - b.ts) });
    const err = x => cb(null, fe(x).message);
    const u1 = onSnapshot(collection(db, 'items'), s => { I = s.docs.map(d => ({ ...d.data(), id: d.id })); push(); }, err);
    const u2 = onSnapshot(collection(db, 'reviews'), s => { R = s.docs.map(d => ({ ...d.data(), id: d.id })); push(); }, err);
    return () => { u1(); u2(); };
  },
  async add(it) {
    const u = auth.currentUser;
    try { await addDoc(collection(db, 'items'), { ...it, owner: u.uid, ownerName: toUser(u).name, avail: true, ts: Date.now() }); }
    catch (x) { throw fe(x); }
  },
  async setAvail(id, v) { try { await updateDoc(doc(db, 'items', id), { avail: v }); } catch (x) { throw fe(x); } },
  async remove(id) {
    try {
      const b = writeBatch(db), s = await getDocs(query(collection(db, 'reviews'), where('itemId', '==', id)));
      s.forEach(d => b.delete(d.ref));
      b.delete(doc(db, 'items', id));
      await b.commit();
    } catch (x) { throw fe(x); }
  },
  async review(r) {
    const u = auth.currentUser;
    try { await addDoc(collection(db, 'reviews'), { ...r, by: u.uid, byName: toUser(u).name, ts: Date.now() }); }
    catch (x) { throw fe(x); }
  }
};
