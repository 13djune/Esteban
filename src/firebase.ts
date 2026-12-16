import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  collection,
  addDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  limit,
  getDocFromServer,
  Unsubscribe,
  Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Inicialización de Firebase App y Firestore con long-polling forzado para evitar cortes de WebChannel en proxies o redes corporativas
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);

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

// Comprobación inicial de conectividad con Firestore
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('El cliente de Firebase está sin conexión o conectando.');
      return false;
    }
    return true;
  }
}

// Estructura de datos para dedicatorias permanentes en Firestore
export interface CommentData {
  id?: string;
  text: string;
  author: string;
  emoji?: string;
  color?: string;
  createdAt: string;
}

const DEDICATIONS_COLLECTION = 'dedications';

// Suscripción en tiempo real en orden cronológico (primero las más antiguas) con límite de cuota
export function subscribeToComments(
  onData: (comments: CommentData[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, DEDICATIONS_COLLECTION),
    orderBy('createdAt', 'asc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: CommentData[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          text: typeof data.text === 'string' ? data.text : '',
          author: typeof data.author === 'string' ? data.author : 'Equipo',
          emoji: typeof data.emoji === 'string' ? data.emoji : undefined,
          color: typeof data.color === 'string' ? data.color : undefined,
          createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
        });
      });
      onData(list);
    },
    (error) => {
      if (typeof onError === 'function') {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
      handleFirestoreError(error, OperationType.LIST, DEDICATIONS_COLLECTION);
    }
  );
}

// Guardar nueva dedicatoria permanente (sin edición ni borrado posterior)
export async function addComment(
  text: string,
  options: { author: string; emoji?: string; color?: string }
): Promise<string> {
  const cleanAuthor = options.author.trim().slice(0, 60);
  const cleanText = text.trim().slice(0, 600);

  if (!cleanAuthor || !cleanText) {
    throw new Error('Author and text are required.');
  }

  const payload: Record<string, string> = {
    author: cleanAuthor,
    text: cleanText,
    createdAt: new Date().toISOString(),
  };

  if (options.emoji && options.emoji.trim()) {
    payload.emoji = options.emoji.trim().slice(0, 16);
  }
  if (options.color && options.color.trim()) {
    payload.color = options.color.trim().slice(0, 32);
  }

  try {
    const docRef = await addDoc(collection(db, DEDICATIONS_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, DEDICATIONS_COLLECTION);
  }
}
