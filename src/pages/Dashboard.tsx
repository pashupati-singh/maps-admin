import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Building2, 
  Stethoscope, 
  FlaskConical, 
  Package, 
  Calendar,
  Activity,
  Plus,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import AddUserDialog from "@/components/forms/AddUserDialog";
import AddDoctorDialog from "@/components/forms/AddDoctorDialog";
import { Doctor } from "@/services/graphql";
import AddChemistDialog from "@/components/forms/AddChemistDialog";
import AddProductDialog from "@/components/forms/AddProductDialog";
import AddWorkingAreaDialog from "@/components/forms/AddWorkingAreaDialog";
import { useAuth } from "@/contexts/AuthContext";
import { useScrollToTop } from "@/hooks/useScrollToTop";

const Dashboard = () => {
  useScrollToTop();
  const { dashboardStats } = useAuth();
  const [currentDate] = useState(new Date().toLocaleDateString());

  const statsCards = [
    {
      title: "Total Users",
      value: dashboardStats?.totalUser?.toString() || "0",
      change: "+12%",
      changeType: "positive",
      icon: Users,
      color: "text-primary"
    },
    {
      title: "Doctors",
      value: dashboardStats?.totalDoc?.toString() || "0",
      change: "+8%",
      changeType: "positive", 
      icon: Stethoscope,
      color: "text-medical-purple"
    },
    {
      title: "Chemists",
      value: dashboardStats?.totalChemist?.toString() || "0",
      change: "+15%",
      changeType: "positive",
      icon: FlaskConical,
      color: "text-warning"
    },
    {
      title: "Products",
      value: dashboardStats?.totalPro?.toString() || "0",
      change: "+5%",
      changeType: "positive",
      icon: Package,
      color: "text-destructive"
    }
  ];

  const recentActivities = [
    {
      type: "user",
      message: "New MR registered",
      details: "John Doe • 2 hours ago",
      icon: Users
    },
    {
      type: "product",
      message: "Product updated",
      details: "Paracetamol 500mg • 4 hours ago", 
      icon: Package
    },
    {
      type: "visit",
      message: "Doctor visit completed",
      details: "Dr. Smith • 6 hours ago",
      icon: Stethoscope
    },
    {
      type: "company",
      message: "New company registered",
      details: "MedCorp Ltd • 1 day ago",
      icon: Building2
    }
  ];

  const quickActions = [
    { label: "Add User", icon: Users, action: "user" },
    { label: "Add Doctor", icon: Stethoscope, action: "doctor" },
    { label: "Add Chemist", icon: FlaskConical, action: "chemist" },
    { label: "Add Product", icon: Package, action: "product" },
    { label: "New Working Location", icon: Building2, action: "location" }
  ];

  const [openDialog, setOpenDialog] = useState<string | null>(null);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Dashboard Overview</h1>
          <p className="text-muted-foreground text-base">
            Monitor your pharmaceutical operations and key metrics
          </p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-card rounded-lg border shadow-sm">
          <Calendar className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-foreground">{currentDate}</span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-l-4 border-l-primary">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Icon className={`h-7 w-7 ${stat.color}`} />
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={`${
                      stat.changeType === 'positive' 
                        ? 'bg-green-50 text-green-700 border-green-200' 
                        : 'bg-red-50 text-red-700 border-red-200'
                    } flex items-center gap-1`}
                  >
                    {stat.changeType === 'positive' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                    {stat.change}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground mb-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">compared to last month</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-md">
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl">Recent Activities</CardTitle>
                <CardDescription>Latest system updates and actions</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {recentActivities.map((activity, index) => {
                const Icon = activity.icon;
                return (
                  <div key={index} className="flex items-start gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors group">
                    <div className="p-2.5 rounded-lg bg-card shadow-sm group-hover:shadow-md transition-shadow">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground mb-1">{activity.message}</p>
                      <p className="text-sm text-muted-foreground">{activity.details}</p>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize shrink-0">
                      {activity.type}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Plus className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl">Quick Actions</CardTitle>
                <CardDescription>Frequently used operations</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    variant="outline"
                    onClick={() => setOpenDialog(action.action)}
                    className="h-28 flex-col gap-3 bg-card hover:bg-primary hover:text-primary-foreground hover:border-primary hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
                  >
                    <div className="p-3 rounded-full bg-primary/10 group-hover:bg-primary-foreground/20 transition-colors">
                      <Icon className="h-7 w-7" />
                    </div>
                    <span className="text-sm font-semibold">{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dialogs */}
      <AddUserDialog 
        open={openDialog === "user"} 
        onOpenChange={(open) => !open && setOpenDialog(null)} 
      />
      <AddDoctorDialog open={openDialog === "doctor"} onOpenChange={(open) => !open && setOpenDialog(null)} onDoctorAdded={(doctor: Doctor) => {}} />
      <AddChemistDialog open={openDialog === "chemist"} onOpenChange={(open) => !open && setOpenDialog(null)} />
      <AddProductDialog open={openDialog === "product"} onOpenChange={(open) => !open && setOpenDialog(null)} />
      <AddWorkingAreaDialog open={openDialog === "location"} onOpenChange={(open) => !open && setOpenDialog(null)} />
    </div>
  );
};

export default Dashboard;