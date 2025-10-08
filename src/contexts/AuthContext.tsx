import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { Company } from "@/services/graphql";

interface DashboardStats {
  totalUser?: number;
  totalDoc?: number;
  totalChemist?: number;
  totalPro?: number;
}

interface AuthContextType {
  isAuthenticated: boolean;
  company: Company | null;
  token: string | null;
  dashboardStats: DashboardStats | null;
  login: (token: string, company: Company, stats?: DashboardStats) => void;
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
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(() => {
    const storedStats = localStorage.getItem("dashboard_stats");
    return storedStats ? JSON.parse(storedStats) : null;
  });

  const login = (authToken: string, companyData: Company, stats?: DashboardStats) => {
    localStorage.setItem("auth_token", authToken);
    localStorage.setItem("company_data", JSON.stringify(companyData));
    if (stats) {
      localStorage.setItem("dashboard_stats", JSON.stringify(stats));
      setDashboardStats(stats);
    }
    setToken(authToken);
    setCompany(companyData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("company_data");
    localStorage.removeItem("dashboard_stats");
    setToken(null);
    setCompany(null);
    setDashboardStats(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, company, token, dashboardStats, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};