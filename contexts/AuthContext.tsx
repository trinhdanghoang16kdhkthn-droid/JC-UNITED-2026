
import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  auth, 
  db, 
  onAuthStateChanged, 
  signOut, 
  signInWithEmailAndPassword, 
  doc, 
  getDoc, 
  onSnapshot 
} from '../firebase';
import { User } from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  role: 'admin' | 'viewer' | null;
  loading: boolean;
  viewerPassword: string;
  loginAdmin: (email: string, pass: string) => Promise<void>;
  loginViewer: (password: string) => boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'admin' | 'viewer' | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewerPassword, setViewerPassword] = useState("123456"); // Default/Fallback password

  // 1. GUEST SYNC: Listen for shared password changes in Firestore
  useEffect(() => {
    const unsubSettings = onSnapshot(doc(db, 'settings', 'system'), (docSnap) => {
      if (docSnap.exists()) {
        setViewerPassword(docSnap.data().viewerPassword || "123456");
      }
    });
    return () => unsubSettings();
  }, []);

  // 2. AUTH STATE LISTENER: Persistent session handling
  useEffect(() => {
    // Check local session storage for guest access
    const isGuest = sessionStorage.getItem('jc_guest_access') === 'true';
    if (isGuest) setRole('viewer');

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // ADMIN VERIFICATION: Check Firestore collection "users" for role
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists() && userDoc.data().role === 'admin') {
            setUser(firebaseUser);
            setRole('admin');
            sessionStorage.removeItem('jc_guest_access'); // Admin takes precedence
          } else {
            // Logged in but not an admin in DB -> Logout
            await signOut(auth);
            if (!isGuest) setRole(null);
          }
        } catch (e) {
          console.error("Role check failed:", e);
          await signOut(auth);
          if (!isGuest) setRole(null);
        }
      } else if (!isGuest) {
        // No Firebase User and no Guest session
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /**
   * ADMIN FLOW: Authenticate with Firebase and verify Admin Role
   */
  const loginAdmin = async (email: string, pass: string) => {
    const result = await signInWithEmailAndPassword(auth, email, pass);
    const userDoc = await getDoc(doc(db, 'users', result.user.uid));
    
    // Security check: Role must exist in Firestore
    if (!userDoc.exists() || userDoc.data().role !== 'admin') {
      await signOut(auth);
      throw new Error("PERMISSION_DENIED");
    }
  };

  /**
   * GUEST FLOW: Validate against shared cloud password
   */
  const loginViewer = (password: string): boolean => {
    if (password === viewerPassword) {
      setRole('viewer');
      sessionStorage.setItem('jc_guest_access', 'true');
      return true;
    }
    return false;
  };

  const logout = async () => {
    await signOut(auth);
    setRole(null);
    setUser(null);
    sessionStorage.removeItem('jc_guest_access');
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, viewerPassword, loginAdmin, loginViewer, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
