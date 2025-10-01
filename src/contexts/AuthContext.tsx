import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { Company } from "@/services/graphql";

interface AuthContextType {
  isAuthenticated: boolean;
  company: Company | null;
  token: string | null;
  login: (token: string, company: Company) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem("auth_token");
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem("auth_token");
  });
  const [company, setCompany] = useState<Company | null>(() => {
    const storedCompany = localStorage.getItem("company_data");
    return storedCompany ? JSON.parse(storedCompany) : null;
  });

  const login = (authToken: string, companyData: Company) => {
    localStorage.setItem("auth_token", authToken);
    localStorage.setItem("company_data", JSON.stringify(companyData));
    setToken(authToken);
    setCompany(companyData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("company_data");
    setToken(null);
    setCompany(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, company, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};