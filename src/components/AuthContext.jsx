import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { loginUser, registerUser, logoutUser } from "../services/auth";

// Authentication Context
const AuthContext = createContext(null);

// Authentication Provider
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // Check if a sesison already exists
    async function initializeAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.log(error.message);
      }

      setUser(data?.session?.user ?? null);
      setLoading(false);
    }

    initializeAuth();

    // Cleanup subscription
    return () => {
      subscription.unsubscribe()
    };
  }, [])

  // Values available throught the application
  const value = {
    user,
    loading,
    login: loginUser,
    register: registerUser,
    logout: logoutUser
  };

  return (
    <AuthContext.Provider value={value} >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
}
