import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard,
  Users,
  Building2,
  Stethoscope,
  FlaskConical,
  Package,
  TrendingUp,
  User,
  LogOut,
  Stethoscope as PharmaLogo,
  MapPin,
  Calendar,
  CalendarDays,
} from "lucide-react";

const sidebarItems = [
  { 
    title: "Dashboard", 
    url: "/dashboard", 
    icon: LayoutDashboard,
  },
  { 
    title: "User Management", 
    url: "/users", 
    icon: Users,
  },
  { 
    title: "Organization Structure", 
    url: "/organization", 
    icon: Building2,
  },
  { 
    title: "Doctors", 
    url: "/doctors", 
    icon: Stethoscope,
  },
  { 
    title: "Chemists", 
    url: "/chemists", 
    icon: FlaskConical,
  },
  { 
    title: "Products", 
    url: "/products", 
    icon: Package,
  },
    { 
    title: "Locations", 
    url: "/locations", 
    icon: MapPin,
  },
  { 
    title: "Company Calendar", 
    url: "/calendar", 
    icon: Calendar,
  },
  { 
    title: "Daily Plans", 
    url: "/daily-plans", 
    icon: CalendarDays,
  },
  { 
    title: "Sales & Analytics", 
    url: "/analytics", 
    icon: TrendingUp,
  },
  { 
    title: "Profile", 
    url: "/profile", 
    icon: User,
  },
];

export function AppSidebar() {
  const { open, setOpen } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const { company, logout } = useAuth();
  const currentPath = location.pathname;

  // Track if component has mounted to avoid infinite loops
  const isInitialized = useRef(false);

  // Initialize sidebar state only once on mount
  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    const savedState = sessionStorage.getItem("sidebarOpen");
    if (savedState === null) {
      // First load after hard refresh - set to open
      setOpen(true);
      sessionStorage.setItem("sidebarOpen", "true");
    } else {
      // Restore previous state
      setOpen(savedState === "true");
    }
  }, []);

  // Save sidebar state whenever it changes (after initialization)
  useEffect(() => {
    if (isInitialized.current) {
      sessionStorage.setItem("sidebarOpen", String(open));
    }
  }, [open]);

  const isActive = (path: string) => currentPath === path;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleMouseEnter = () => {
    if (!open) {
      setOpen(true);
    }
    // Prevent body scroll when mouse is over sidebar
    document.body.style.overflow = "hidden";
  };

  const handleMouseLeave = () => {
    if (open) {
      setOpen(false);
    }
    // Restore body scroll when mouse leaves sidebar
    document.body.style.overflow = "auto";
  };

  return (
    <Sidebar 
      className="transition-all duration-300 bg-card border-r shadow-sm sticky top-0 h-screen w-auto" 
      collapsible="icon"
      style={{
        width: open ? "280px" : "80px",
        transition: "width 0.3s ease-in-out"
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 justify-center">
          <div className="p-2 rounded-lg bg-primary flex-shrink-0">
            <PharmaLogo className="h-5 w-5 text-white" />
          </div>
          {open && (
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-black truncate">Pharma Admin</h2>
              <p className="text-xs text-black/70">Medical Portal</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className={!open ? "sr-only" : "text-black/70"}>
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.url);
                
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild className="group">
                      <NavLink
                        to={item.url}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                          active
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "hover:bg-accent"
                        }`}
                      >
                        <Icon className="h-4 w-4 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />
                        {open && (
                          <span className="font-medium truncate">{item.title}</span>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-4">
        {/* Company Profile */}
        {company && (
          <div className={`flex items-center gap-3 p-3 rounded-lg bg-accent border ${!open ? 'justify-center' : ''}`}>
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarImage src={company.logoUrl} />
              <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-xs">
                {company.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            {open && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-black truncate">{company.name}</p>
                <p className="text-xs text-black/70 truncate">{company.email}</p>
                <p className="text-xs text-primary font-medium">{company.status}</p>
              </div>
            )}
          </div>
        )}

        {/* Logout Button */}
        <Button
          variant="outline"
          onClick={handleLogout}
          className={`${
            !open ? "w-full h-9 p-0 justify-center" : "w-full"
          } border-destructive/20 text-destructive hover:bg-destructive hover:text-white transition-colors`}
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          {open && <span className="ml-2">Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}