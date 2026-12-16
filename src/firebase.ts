import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  getDocFromServer,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Inicialización de Firebase App y Firestore con ID de base de datos
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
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

// Estructura de datos para comentarios personalizados
export interface CommentData {
  id?: string;
  text: string;
  author?: string;
  emoji?: string;
  color?: string;
  createdAt: string;
}

const COMMENTS_COLLECTION = 'comments';

// Suscripción en tiempo real en orden cronológico inverso (el más reciente primero)
export function subscribeToComments(
  onData: (comments: CommentData[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(db, COMMENTS_COLLECTION), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: CommentData[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          text: data.text || '',
          author: data.author || undefined,
          emoji: data.emoji || undefined,
          color: data.color || undefined,
          createdAt: data.createdAt || new Date().toISOString(),
        });
      });
      onData(list);
    },
    (error) => {
      if (typeof onError === 'function') {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
      handleFirestoreError(error, OperationType.GET, COMMENTS_COLLECTION);
    }
  );
}

// Guardar nuevo comentario personalizado sin requerir autenticación
export async function addComment(
  text: string,
  options?: { author?: string; emoji?: string; color?: string }
): Promise<string> {
  const payload: Record<string, string> = {
    text: text.trim().slice(0, 1000),
    createdAt: new Date().toISOString(),
  };

  if (options?.author && options.author.trim()) {
    payload.author = options.author.trim().slice(0, 60);
  }
  if (options?.emoji && options.emoji.trim()) {
    payload.emoji = options.emoji.trim().slice(0, 16);
  }
  if (options?.color && options.color.trim()) {
    payload.color = options.color.trim().slice(0, 32);
  }

  try {
    const docRef = await addDoc(collection(db, COMMENTS_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COMMENTS_COLLECTION);
  }
}

