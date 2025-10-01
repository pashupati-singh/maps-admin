import { NavLink, useLocation, useNavigate } from "react-router-dom";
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
  const { open } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const { company, logout } = useAuth();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <Sidebar 
      className="transition-all duration-300 bg-card border-r shadow-sm" 
      collapsible="icon"
    >
      <SidebarHeader className="p-4">
        {open && (
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary">
              <PharmaLogo className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-black">Pharma Admin</h2>
              <p className="text-xs text-black/70">Medical Portal</p>
            </div>
          </div>
        )}
        {!open && (
          <div className="flex justify-center">
            <div className="p-2 rounded-lg bg-primary">
              <PharmaLogo className="h-6 w-6 text-white" />
            </div>
          </div>
        )}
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
                        <Icon className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                        {open && (
                          <span className="font-medium">{item.title}</span>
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
        {open && company && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-accent border">
            <Avatar className="h-10 w-10">
              <AvatarImage src={company.logoUrl} />
              <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                {company.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-black truncate">{company.name}</p>
              <p className="text-xs text-black/70 truncate">{company.email}</p>
              <p className="text-xs text-primary font-medium">{company.status}</p>
            </div>
          </div>
        )}

        {!open && company && (
          <div className="flex justify-center">
            <Avatar className="h-10 w-10">
              <AvatarImage src={company.logoUrl} />
              <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                {company.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </AvatarFallback>
            </Avatar>
          </div>
        )}

        {/* Logout Button */}
        <Button
          variant="outline"
          onClick={handleLogout}
          className={`${
            !open ? "w-10 h-10 p-0" : "w-full"
          } border-destructive/20 text-destructive hover:bg-destructive hover:text-white transition-colors`}
        >
          <LogOut className="h-4 w-4" />
          {open && <span className="ml-2">Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}