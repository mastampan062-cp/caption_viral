import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, getDocFromServer, collection, getDocs, addDoc, updateDoc, deleteDoc, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

let finalDb: any = null;
let finalAuth: any = null;
let isFirebaseAvailable = false;

// Determine if config is initialized and is not full of empty strings
if (firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey.length > 5) {
  try {
    const app = initializeApp(firebaseConfig);
    // Explicitly fallback firestoreDatabaseId if not provided in JSON
    finalDb = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
    finalAuth = getAuth(app);
    isFirebaseAvailable = true;

    // Validate connection is online as instructed by Firestore guides
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(finalDb, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. Currently offline.");
        }
      }
    };
    testConnection();
  } catch (err) {
    console.warn("Firebase initialization failed. Operating in highly optimized Local Simulation Mode.", err);
  }
} else {
  console.log("Firebase is not fully configured yet. Running in highly optimized Local Simulation Mode.");
}

export const db = finalDb;
export const auth = finalAuth;
export const hasFirebase = isFirebaseAvailable;

// Re-write error handers to meet the specifications exactly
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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: finalAuth?.currentUser?.uid || null,
      email: finalAuth?.currentUser?.email || null,
      emailVerified: finalAuth?.currentUser?.emailVerified || null,
      isAnonymous: finalAuth?.currentUser?.isAnonymous || null,
      tenantId: finalAuth?.currentUser?.tenantId || null,
      providerInfo: finalAuth?.currentUser?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  
  console.error('Firestore Error Detailed Info: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Dedicated Auth operations
export const loginWithGoogle = async (): Promise<User | null> => {
  if (!isFirebaseAvailable || !finalAuth) return null;
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(finalAuth, provider);
    return result.user;
  } catch (error) {
    console.error("Google login failed:", error);
    throw error;
  }
};

export const logoutUser = async (): Promise<void> => {
  if (!isFirebaseAvailable || !finalAuth) return;
  try {
    await signOut(finalAuth);
  } catch (error) {
    console.error("Sign out failed:", error);
    throw error;
  }
};
