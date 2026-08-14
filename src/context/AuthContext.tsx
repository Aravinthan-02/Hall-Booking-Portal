import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
  } from "react";
  
  import {
    User,
    onAuthStateChanged,
    signOut,
  } from "firebase/auth";
  
  import {
    doc,
    getDoc,
  } from "firebase/firestore";
  
  import { auth, db } from "../lib/firebase";
  
  interface UserProfile {
    uid: string;
    name: string;
    email: string;
    team: string;
    role: "user" | "admin";
  }
  
  interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    loading: boolean;
    isAdmin: boolean;
    logout: () => Promise<void>;
  }
  
  const AuthContext = createContext<AuthContextType | undefined>(
    undefined
  );
  
  export function AuthProvider({
    children,
  }: {
    children: ReactNode;
  }) {
    const [user, setUser] = useState<User | null>(null);
  
    const [userProfile, setUserProfile] =
      useState<UserProfile | null>(null);
  
    const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      const unsubscribe = onAuthStateChanged(
        auth,
        async (firebaseUser) => {
          setUser(firebaseUser);
  
          if (firebaseUser) {
            try {
              const userDocRef = doc(
                db,
                "users",
                firebaseUser.uid
              );
  
              const userDoc = await getDoc(userDocRef);
  
              if (userDoc.exists()) {
                setUserProfile(
                  userDoc.data() as UserProfile
                );
              } else {
                setUserProfile(null);
              }
            } catch (error) {
              console.error(
                "Error loading user profile:",
                error
              );
  
              setUserProfile(null);
            }
          } else {
            setUserProfile(null);
          }
  
          setLoading(false);
        }
      );
  
      return () => unsubscribe();
    }, []);
  
    const logout = async () => {
      await signOut(auth);
    };
  
    const isAdmin =
      userProfile?.role === "admin";
  
    return (
      <AuthContext.Provider
        value={{
          user,
          userProfile,
          loading,
          isAdmin,
          logout,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }
  
  export function useAuth() {
    const context = useContext(AuthContext);
  
    if (!context) {
      throw new Error(
        "useAuth must be used inside AuthProvider"
      );
    }
  
    return context;
  }