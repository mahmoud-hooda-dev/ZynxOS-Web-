import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  OAuthProvider,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type AuthProvider,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Keep local auth session persistence across reloads cleanly
void setPersistence(auth, browserLocalPersistence).catch(() => {
  // Ignore persistence fallback in restricted iframes
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function syncUserProfile(user: User): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  const displayName = (
    user.displayName ||
    user.email?.split('@')[0] ||
    'ZynxOS Member'
  ).slice(0, 80);
  const providerId = (
    user.providerData?.[0]?.providerId || 'password'
  ).slice(0, 64);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        providerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        providerId,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    // Non-blocking warning if profile doc sync encounters permission or offline limits
    if (error instanceof Error && error.message.includes('insufficient permissions')) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const appleProvider = new OAuthProvider('apple.com');
appleProvider.addScope('email');
appleProvider.addScope('name');

async function safeSyncUserProfile(user: User) {
  try {
    await syncUserProfile(user);
  } catch (err) {
    console.warn('Non-fatal profile sync warning:', err);
  }
}

export async function completeRedirectSignIn() {
  try {
    const result = await getRedirectResult(auth);
    if (result?.user) {
      await safeSyncUserProfile(result.user);
    }
  } catch {
    // Ignore redirect probe errors when not returning from an auth redirect
  }
}

async function signInWithProviderSmart(provider: AuthProvider) {
  try {
    const result = await signInWithPopup(auth, provider);
    await safeSyncUserProfile(result.user);
    return result.user;
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';

    const isEmbeddedIframe =
      typeof window !== 'undefined' && window.self !== window.top;

    // Outside iframes (e.g. direct Vercel / mobile browser), fall back to redirect if popup is blocked
    if (
      !isEmbeddedIframe &&
      (code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment')
    ) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function signInWithGooglePopup() {
  return signInWithProviderSmart(googleProvider);
}

export async function signInWithApplePopup() {
  return signInWithProviderSmart(appleProvider);
}

export async function signInWithEmail(email: string, password: string) {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  await safeSyncUserProfile(result.user);
  return result.user;
}

export async function createAccountWithEmail(
  name: string,
  email: string,
  password: string
) {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = name.trim().slice(0, 80);
  if (cleanName) {
    await updateProfile(result.user, { displayName: cleanName });
  }
  await safeSyncUserProfile(result.user);
  return result.user;
}

export async function requestPasswordReset(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutAccount() {
  await signOut(auth);
}
