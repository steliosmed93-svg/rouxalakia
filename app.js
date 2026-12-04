// Ρουχαλάκια: κοινός κώδικας για είσοδο και λογαριασμό.
// Βάλε εδώ τα στοιχεία από το Firebase (Project settings > Your apps > Config).
// Αν το κάνεις null, το site δείχνει μόνο «δείγμα» λογαριασμού, χωρίς πραγματική σύνδεση.
// (Αυτά τα στοιχεία είναι φτιαγμένα για να φαίνονται δημόσια. Την ασφάλεια την κάνουν οι κανόνες στο firestore.rules.)
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDHieidc5LkwNpK_WB3VaLWpJIhilanWfE",
  authDomain: "rouxalakia.firebaseapp.com",
  projectId: "rouxalakia",
  storageBucket: "rouxalakia.firebasestorage.app",
  messagingSenderId: "566703371637",
  appId: "1:566703371637:web:1715c21a375496b2b14f3c",
};

const V = "11.10.0";
let fb = null;

export async function firebase() {
  if (!FIREBASE_CONFIG) return null;
  if (fb) return fb;
  const [app, A, F] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  const a = app.initializeApp(FIREBASE_CONFIG);
  const auth = A.getAuth(a);
  auth.languageCode = "el";
  fb = { auth, db: F.getFirestore(a), A, F };
  return fb;
}

export const ROLE_NAME = { poulitis: "Δίνω ρούχα", agorastis: "Αγοράζω" };
export const param = (n) => new URLSearchParams(location.search).get(n);
export const $ = (s) => document.querySelector(s);
export const euro = (n) => n.toLocaleString("el-GR", { style: "currency", currency: "EUR" });

export async function saveRole(fb, user, role, name) {
  const { F, db } = fb;
  await F.setDoc(
    F.doc(db, "users", user.uid),
    { name: name || user.displayName || "", email: user.email, roles: F.arrayUnion(role), updated: F.serverTimestamp() },
    { merge: true }
  );
}

// Πού βρίσκεται ένα κομμάτι που δεν έχει πουληθεί ακόμα (βλ. «Αν δεν πουληθεί»).
export function stage(item) {
  if (item.status === "sold") return { label: "Πουλήθηκε", cls: "sold", factor: 1 };
  if (item.status === "checking") return { label: "Σε έλεγχο", cls: "", factor: 1 };
  if (item.decision) return { label: { back: "Επιστρέφεται σε εσένα", credit: "Πίστωση 1 €", donate: "Για δωρεά" }[item.decision], cls: "", factor: 0 };
  const months = (Date.now() - new Date(item.listedAt).getTime()) / (30 * 864e5);
  if (months >= 6) return { label: "Περιμένει την απόφασή σου", cls: "wait", factor: 0.6, decide: true };
  if (months >= 3) return { label: "Έκπτωση 40%", cls: "sale", factor: 0.6 };
  if (months >= 2) return { label: "Έκπτωση 20%", cls: "sale", factor: 0.8 };
  return { label: "Στο κατάστημα", cls: "", factor: 1 };
}

export function errText(e) {
  const c = (e && e.code) || "";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "Λάθος email ή κωδικός.";
  if (c.includes("email-already-in-use")) return "Υπάρχει ήδη λογαριασμός με αυτό το email. Πάτα «Έχω ήδη λογαριασμό».";
  if (c.includes("weak-password")) return "Ο κωδικός θέλει τουλάχιστον 6 γράμματα ή αριθμούς.";
  if (c.includes("invalid-email")) return "Το email δεν φαίνεται σωστό.";
  if (c.includes("popup-closed")) return "Έκλεισε το παράθυρο της Google. Δοκίμασε ξανά.";
  return "Κάτι δεν πήγε καλά. Δοκίμασε ξανά σε λίγο.";
}
