
import { createContext, useState } from "react";
import type { ReactNode } from "react";
import { jwtDecode } from "jwt-decode";

interface TokenPayload {
  user?: string;
  userId?: string;
  id?: string;
  sub?: string;
  exp?: number;
}

interface AuthContextType {
  token: string | null;
  userId: string | null;
  addDataToken: (tkh: string) => void;
  logout: () => void;
}

export const AuthContext =
  createContext<AuthContextType | null>(null);

interface ContextProps {
  children: ReactNode;
}

function getUserId(token: string | null): string | null {
  if (!token) return null;

  try {
    const decoded = jwtDecode<TokenPayload>(token);

    if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
      return null;
    }

    return (
      decoded.user ??
      decoded.userId ??
      decoded.id ??
      decoded.sub ??
      null
    );
  } catch {
    return null;
  }
}

export default function Context({ children }: ContextProps) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("token")
  );

  const userId = getUserId(token);

  function addDataToken(tkh: string) {
    setToken(tkh);
    localStorage.setItem("token", tkh);
  }

  function logout() {
    setToken(null);
    localStorage.removeItem("token");
  }

  return (
    <AuthContext.Provider
      value={{ token, userId, addDataToken, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
