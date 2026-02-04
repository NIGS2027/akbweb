import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

// Validate backend URL is configured
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
if (!BACKEND_URL) {
  console.warn('⚠️ VITE_BACKEND_URL is not configured. Set it in .env or .env.production');
}

// Request timeout in milliseconds
const REQUEST_TIMEOUT = 10000;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper function to fetch with timeout
  const fetchWithTimeout = async (url, options = {}) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
    
    try {
      const res = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(timeout);
      return res;
    } catch (error) {
      clearTimeout(timeout);
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - server took too long to respond');
      }
      throw error;
    }
  };

  const checkAuth = async () => {
    try {
      setError(null);
      const res = await fetchWithTimeout(`${BACKEND_URL}/api/v1/user/profile`,{
        method:'GET',
        credentials:'include'
      })
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      // Don't set error for initial auth check (user might not be logged in)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { checkAuth(); }, []);

  const register = async (fullName, email, phoneNumber, agencyName, address, password, confirmPassword) => {
    try{
      setError(null);
      const res = await fetchWithTimeout(`${BACKEND_URL}/api/v1/user/signup`,{
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({fullName, email, phoneNumber, agencyName, address, password, confirmPassword}),
        credentials: "include",
      })
      const data = await res.json();
      if(!res.ok || !data.success){
        const errorMsg = data.message || "Registration failed";
        setError(errorMsg);
        return { success: false, message: errorMsg };
      }
      setUser(data.user);
      setError(null);
      return { success: data.success, message: data.message };
    }catch(err){
      const errorMsg = err.message || "Registration error";
      console.error('Registration error:', err);
      setError(errorMsg);
      return { success: false, message: errorMsg };
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const res = await fetchWithTimeout(`${BACKEND_URL}/api/v1/user/login`, {
        method: "POST",
        body: JSON.stringify({ email, password }),
        headers: { "Content-Type": "application/json" }, 
        credentials: "include" 
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        const errorMsg = data.message || "Login failed";
        setError(errorMsg);
        return { success: false, message: errorMsg };
      }
      setUser(data.user);
      setError(null);
      return { success: true, message: data.message, role: data.user?.role };
    } catch (err) {
      const errorMsg = err.message || "Login error";
      console.error('Login error:', err);
      setError(errorMsg);
      return { success: false, message: errorMsg };
    }
  };

  const logout = async () => {
    try {
      setError(null);
      await fetchWithTimeout(`${BACKEND_URL}/api/v1/user/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
    } catch (error) {
      console.error('Logout error:', error);
      // Still logout locally even if request fails
    } finally {
      setUser(null);
      setError(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, register, login, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

