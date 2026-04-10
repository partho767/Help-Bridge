import { createContext, useContext, useState, useEffect, ReactNode } from "react";

const STORAGE_KEY = "helpbridge_user_id";

type UserContextType = {
  currentUserId: number | null;
  setCurrentUserId: (id: number) => void;
  logout: () => void;
  isLoaded: boolean;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [currentUserId, setCurrentUserIdState] = useState<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = Number(stored);
      if (!isNaN(parsed) && parsed > 0) {
        setCurrentUserIdState(parsed);
      }
    }
    setIsLoaded(true);
  }, []);

  const setCurrentUserId = (id: number) => {
    setCurrentUserIdState(id);
    localStorage.setItem(STORAGE_KEY, String(id));
  };

  const logout = () => {
    setCurrentUserIdState(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <UserContext.Provider value={{ currentUserId, setCurrentUserId, logout, isLoaded }}>
      {children}
    </UserContext.Provider>
  );
}

export function useCurrentUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useCurrentUser must be used within a UserProvider");
  }
  return context;
}
