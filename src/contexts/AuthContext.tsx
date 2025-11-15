import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { Company, WorkingArea, getWorkingAreasByCompanyId } from "@/services/graphql";

interface DashboardStats {
  totalUser?: number;
  totalDoc?: number;
  totalChemist?: number;
  totalPro?: number;
}

interface AssignmentData {
  workingAreaId: number | null;
  userIds: number[];
  doctorCompanyIds: number[];
  chemistCompanyIds: number[];
}

interface AuthContextType {
  isAuthenticated: boolean;
  company: Company | null;
  token: string | null;
  dashboardStats: DashboardStats | null;
  workingAreas: WorkingArea[] | null;
  assignmentData: AssignmentData;
  setAssignmentData: (data: AssignmentData) => void;
  clearAssignmentData: () => void;
  fetchWorkingAreas: (token?: string) => Promise<void>;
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
  const [workingAreas, setWorkingAreas] = useState<WorkingArea[] | null>(() => {
    const storedWorkingAreas = localStorage.getItem("working_areas");
    return storedWorkingAreas ? JSON.parse(storedWorkingAreas) : null;
  });
  const [assignmentData, setAssignmentDataState] = useState<AssignmentData>(() => {
    const stored = localStorage.getItem("assignment_data");
    return stored ? JSON.parse(stored) : {
      workingAreaId: null,
      userIds: [],
      doctorCompanyIds: [],
      chemistCompanyIds: [],
    };
  });

  const setAssignmentData = (data: AssignmentData) => {
    setAssignmentDataState(data);
    localStorage.setItem("assignment_data", JSON.stringify(data));
  };

  const clearAssignmentData = () => {
    const emptyData: AssignmentData = {
      workingAreaId: null,
      userIds: [],
      doctorCompanyIds: [],
      chemistCompanyIds: [],
    };
    setAssignmentDataState(emptyData);
    localStorage.removeItem("assignment_data");
  };

  const fetchWorkingAreas = useCallback(async (providedToken?: string) => {
    const currentToken = providedToken || token || localStorage.getItem("auth_token");
    if (!currentToken) return;

    try {
      // Fetch all working areas with a high limit to get all at once
      const response = await getWorkingAreasByCompanyId(currentToken, 1, 1000);
      if (response.success && response.data) {
        setWorkingAreas(response.data);
        localStorage.setItem("working_areas", JSON.stringify(response.data));
      }
    } catch (error) {
      console.error("Error fetching working areas:", error);
    }
  }, [token]);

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
    localStorage.removeItem("working_areas");
    localStorage.removeItem("assignment_data");
    setToken(null);
    setCompany(null);
    setDashboardStats(null);
    setWorkingAreas(null);
    clearAssignmentData();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      company, 
      token, 
      dashboardStats, 
      workingAreas, 
      assignmentData,
      setAssignmentData,
      clearAssignmentData,
      fetchWorkingAreas, 
      login, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
};