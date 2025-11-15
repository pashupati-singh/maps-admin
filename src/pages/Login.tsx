import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { Stethoscope, Mail, Phone, Lock } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { loginCompany } from "@/services/graphql";

const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const { isAuthenticated, login, fetchWorkingAreas } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const type = activeTab === "email" ? "EMAIL" : "PHONE";
      let emailOrPhone = "";
      
      if (type === "EMAIL") {
        emailOrPhone = email;
      } else {
        // Format phone with +91 country code
        const cleanPhone = phone.replace(/\D/g, "");
        emailOrPhone = `+91${cleanPhone}`;
      }

      const response = await loginCompany(type, password, emailOrPhone);
      
      if (response.success && response.data) {
        const stats = {
          totalUser: response.data.totalUser,
          totalDoc: response.data.totalDoc,
          totalChemist: response.data.totalChemist,
          totalPro: response.data.totalPro
        };
        login(response.data.token, response.data.company, stats);
        
        // Fetch working areas after login
        try {
          await fetchWorkingAreas(response.data.token);
        } catch (error) {
          console.error("Error fetching working areas:", error);
          // Don't show error to user as this is a background operation
        }
        
        toast({
          title: "Login Successful",
          description: response.message || "Welcome to Pharma Admin Portal",
        });
      } else {
        toast({
          title: "Login Failed",
          description: response.message || "Invalid credentials",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Login Error",
        description: error.message || "An error occurred during login",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dark flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-50" style={{
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Ccircle cx='30' cy='30' r='1.5'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")"
      }} />
      
      <Card className="w-full max-w-md bg-card/80 backdrop-blur-lg border-border/50 shadow-card animate-scale-in">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center shadow-glow">
            <Stethoscope className="h-8 w-8 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-foreground">Sign In</CardTitle>
            <CardDescription className="text-muted-foreground mt-2">
              Access your pharmaceutical admin panel
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-muted/50">
              <TabsTrigger value="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </TabsTrigger>
              <TabsTrigger value="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone
              </TabsTrigger>
            </TabsList>
            
            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              <TabsContent value="email" className="space-y-4 mt-0">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      className="pl-10 bg-background/50 border-border/50 focus:border-primary/50"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="phone" className="space-y-4 mt-0">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <div className="flex">
                      <div className="flex items-center px-3 bg-muted/50 border border-r-0 border-border/50 rounded-l-md">
                        <span className="text-sm text-muted-foreground">+91</span>
                      </div>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="Enter 10 digit number"
                        className="rounded-l-none bg-background/50 border-border/50 focus:border-primary/50"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        maxLength={10}
                        pattern="[0-9]{10}"
                        required
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    className="pl-10 bg-background/50 border-border/50 focus:border-primary/50"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <Button
                type="submit"
                variant="default"
                className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300 font-semibold"
                disabled={isLoading}
              >
                {isLoading ? "Signing In..." : `Sign In with ${activeTab === "email" ? "Email" : "Phone"}`}
              </Button>
            </form>
          </Tabs>
          
          <div className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <button className="text-primary hover:text-primary-glow transition-colors font-medium">
              Register your company
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;