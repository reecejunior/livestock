import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore, initializeFirestore, persistentMultipleTabManager } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Expo recommends using EXPO_PUBLIC_* env vars for public Firebase config
const firebaseConfig = {
	apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY as string,
	authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN as string,
	projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID as string,
	storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET as string,
	messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID as string,
	appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID as string,
	measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID as string | undefined,
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

if (getApps().length === 0) {
	app = initializeApp(firebaseConfig);
} else {
	app = getApps()[0]!;
}

// Use React Native persistence on native, default web auth on web
if (Platform.OS === 'web') {
	auth = getAuth(app);
} else {
	let getReactNativePersistenceFunc: any = null;
	try {
		// eslint-disable-next-line @typescript-eslint/no-var-requires
		const rnAuth = require('firebase/auth/react-native');
		getReactNativePersistenceFunc = rnAuth.getReactNativePersistence;
	} catch (e) {
		// Fallback: will use default auth without persistence
	}
	if (getReactNativePersistenceFunc) {
		auth = initializeAuth(app, {
			persistence: getReactNativePersistenceFunc(AsyncStorage as any),
		});
	} else {
		auth = getAuth(app);
	}
}

// Enable offline persistence for web; RN uses default persistence behind the scenes
if (Platform.OS === 'web') {
	db = initializeFirestore(app, { localCache: persistentMultipleTabManager() as any });
} else {
	db = getFirestore(app);
}

// Web-only Analytics initialization when measurementId is available
if (Platform.OS === 'web' && (firebaseConfig as any).measurementId) {
	import('firebase/analytics').then(({ getAnalytics }) => {
		try {
			getAnalytics(app);
		} catch {}
	});
}

export { app, auth, db };