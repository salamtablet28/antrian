
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { initializeFirebase } from './index';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

interface FirebaseInstances {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}

// Create contexts
const FirebaseAppContext = createContext<FirebaseApp | null>(null);
const AuthContext = createContext<Auth | null>(null);
const FirestoreContext = createContext<Firestore | null>(null);

// Provider component
export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [instances, setInstances] = useState<FirebaseInstances | null>(null);

  useEffect(() => {
    // Initialize Firebase only on the client side
    if (typeof window !== 'undefined') {
      const { firebaseApp, auth, firestore } = initializeFirebase();
      setInstances({ firebaseApp, auth, firestore });
    }
  }, []);

  if (!instances) {
    return (
       <div className="space-y-4">
        <Skeleton className="h-16" />
        <div className="container mx-auto p-4 md:p-8">
            <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }
  
  const { firebaseApp, auth, firestore } = instances;

  return (
    <FirebaseAppContext.Provider value={firebaseApp}>
      <AuthContext.Provider value={auth}>
        <FirestoreContext.Provider value={firestore}>
          {children}
        </FirestoreContext.Provider>
      </AuthContext.Provider>
    </FirebaseAppContext.Provider>
  );
}

// Hooks to use the contexts
export const useFirebaseApp = () => {
    const context = useContext(FirebaseAppContext);
    if (!context) {
        throw new Error('useFirebaseApp must be used within a FirebaseProvider');
    }
    return context;
};
export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuthContext must be used within a FirebaseProvider');
    }
    return context;
};
export const useFirestore = () => {
    const context = useContext(FirestoreContext);
     if (!context) {
        throw new Error('useFirestore must be used within a FirebaseProvider');
    }
    return context;
};
