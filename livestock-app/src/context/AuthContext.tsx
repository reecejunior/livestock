import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut as firebaseSignOut, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { collection, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

export type UserRole = 'manager' | 'worker' | 'viewer';

type AuthContextValue = {
  user: User | null;
  userRole: UserRole | null;
  initializing: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, role: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [initializing, setInitializing] = useState<boolean>(true);

  const fetchRole = useCallback(async (uid: string) => {
    const ref = doc(collection(db, 'users'), uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as { role?: UserRole };
      if (data.role) setUserRole(data.role);
    } else {
      setUserRole(null);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchRole(firebaseUser.uid);
      } else {
        setUserRole(null);
      }
      setInitializing(false);
    });
    return () => unsub();
  }, [fetchRole]);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const signUp = useCallback(async (email: string, password: string, role: UserRole) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: role });
    const userRef = doc(collection(db, 'users'), cred.user.uid);
    await setDoc(userRef, {
      email,
      role,
      createdAt: serverTimestamp(),
    });
    setUserRole(role);
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setUserRole(null);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({ user, userRole, initializing, signIn, signUp, signOut }), [user, userRole, initializing, signIn, signUp, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

