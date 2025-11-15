import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { 
  FileText, 
  MapPin, 
  Phone, 
  Building, 
  Scale,
  CheckCircle,
  UserCircle
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { updateCompany, CompanyInput, CompanyContact } from "@/services/graphql";
import { useScrollToTop } from "@/hooks/useScrollToTop";

export default function Profile() {
  useScrollToTop();
  const { company, token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  const [profileData, setProfileData] = useState({
    name: "",
    legalName: "",
    size: "",
    website: "",
    logoUrl: "",
    status: "ACTIVE",
    gstNumber: "",
    registrationNo: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    country: "India",
    landmark: "",
    phone: "",
    email: "",
    employees: 0,
    contactName: "",
    contactEmail: "",
    contactPhone: "",
  });

  useEffect(() => {
    if (company) {
      setProfileData({
        name: company.name || "",
        legalName: company.legalName || "",
        size: company.size || "",
        website: company.website || "",
        logoUrl: company.logoUrl || "",
        status: company.status || "ACTIVE",
        gstNumber: company.gstNumber || "",
        registrationNo: company.registrationNo || "",
        address: company.address?.address || "",
        city: company.address?.city || "",
        state: company.address?.state || "",
        pinCode: company.address?.pinCode || "",
        country: company.address?.country || "India",
        landmark: company.address?.landmark || "",
        phone: company.phone || "",
        email: company.email || "",
        employees: company.employees || 0,
        contactName: company.contacts?.[0]?.name || "",
        contactEmail: company.contacts?.[0]?.email || "",
        contactPhone: company.contacts?.[0]?.phone || "",
      });
    }
  }, [company]);

  const requiredFields = [
    "name",
    "legalName",
    "registrationNo",
    "address",
    "city",
    "state",
    "pinCode",
    "phone",
    "email",
  ];
  
  const completedFields = requiredFields.filter(
    field => profileData[field as keyof typeof profileData]?.toString().trim() !== ""
  ).length;
  const totalFields = requiredFields.length;
  const completionPercentage = Math.round((completedFields / totalFields) * 100);

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUpdateProfile = async () => {
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "Please login again to update your profile.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const companyInput: CompanyInput = {
        name: profileData.name,
        legalName: profileData.legalName,
        size: profileData.size,
        website: profileData.website || undefined,
        logoUrl: profileData.logoUrl || undefined,
        status: profileData.status,
        gstNumber: profileData.gstNumber || undefined,
        registrationNo: profileData.registrationNo,
        address: {
          address: profileData.address,
          city: profileData.city,
          state: profileData.state,
          pinCode: profileData.pinCode,
          country: profileData.country,
          landmark: profileData.landmark || undefined,
        },
        employees: profileData.employees,
        contacts: profileData.contactName ? [{
          name: profileData.contactName,
          email: profileData.contactEmail,
          phone: profileData.contactPhone,
        }] : undefined,
      };

      const response = await updateCompany(companyInput, token);

      if (response.success) {
        toast({
          title: "Profile Updated",
          description: response.message || "Company profile has been successfully updated.",
        });
      } else {
        toast({
          title: "Update Failed",
          description: response.message || "Failed to update company profile.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Update Error",
        description: error.message || "An error occurred while updating the profile.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Company Profile</h1>
          <p className="text-muted-foreground">Complete your company profile to unlock all features</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-primary">{completionPercentage}%</div>
          <div className="text-sm text-muted-foreground">Complete</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <Progress value={completionPercentage} className="h-2" />
      </div>

      {/* Basic Information Section */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <FileText className="h-5 w-5 text-primary" />
            Basic Information
          </CardTitle>
          <p className="text-sm text-muted-foreground">Essential company details</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">Company Name *</Label>
              <Input
                id="name"
                placeholder="Enter company name"
                value={profileData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="legalName" className="text-foreground">Legal Name *</Label>
              <Input
                id="legalName"
                placeholder="Enter legal name"
                value={profileData.legalName}
                onChange={(e) => handleInputChange("legalName", e.target.value)}
                className="bg-background border-border"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="registrationNo" className="text-foreground">Registration Number *</Label>
              <Input
                id="registrationNo"
                placeholder="Company registration number"
                value={profileData.registrationNo}
                onChange={(e) => handleInputChange("registrationNo", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="size" className="text-foreground">Company Size</Label>
              <Select value={profileData.size} onValueChange={(value) => handleInputChange("size", value)}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Select company size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employees</SelectItem>
                  <SelectItem value="11-50">11-50 employees</SelectItem>
                  <SelectItem value="51-200">51-200 employees</SelectItem>
                  <SelectItem value="201-500">201-500 employees</SelectItem>
                  <SelectItem value="500+">500+ employees</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="website" className="text-foreground">Website</Label>
              <Input
                id="website"
                placeholder="https://www.company.com"
                value={profileData.website}
                onChange={(e) => handleInputChange("website", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logoUrl" className="text-foreground">Logo URL</Label>
              <Input
                id="logoUrl"
                placeholder="https://www.company.com/logo.png"
                value={profileData.logoUrl}
                onChange={(e) => handleInputChange("logoUrl", e.target.value)}
                className="bg-background border-border"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Address Information Section */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <MapPin className="h-5 w-5 text-primary" />
            Address Information
          </CardTitle>
          <p className="text-sm text-muted-foreground">Company location details</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="address" className="text-foreground">Address *</Label>
            <Textarea
              id="address"
              placeholder="Enter complete address"
              value={profileData.address}
              onChange={(e) => handleInputChange("address", e.target.value)}
              className="bg-background border-border min-h-[100px]"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="city" className="text-foreground">City *</Label>
              <Input
                id="city"
                placeholder="City"
                value={profileData.city}
                onChange={(e) => handleInputChange("city", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state" className="text-foreground">State *</Label>
              <Input
                id="state"
                placeholder="State"
                value={profileData.state}
                onChange={(e) => handleInputChange("state", e.target.value)}
                className="bg-background border-border"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="pinCode" className="text-foreground">Pin Code *</Label>
              <Input
                id="pinCode"
                placeholder="Pin Code"
                value={profileData.pinCode}
                onChange={(e) => handleInputChange("pinCode", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="landmark" className="text-foreground">Landmark</Label>
              <Input
                id="landmark"
                placeholder="Nearby landmark"
                value={profileData.landmark}
                onChange={(e) => handleInputChange("landmark", e.target.value)}
                className="bg-background border-border"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="country" className="text-foreground">Country</Label>
            <Input
              id="country"
              placeholder="Country"
              value={profileData.country}
              onChange={(e) => handleInputChange("country", e.target.value)}
              className="bg-background border-border"
            />
          </div>
        </CardContent>
      </Card>

      {/* Contact Information Section */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Phone className="h-5 w-5 text-primary" />
            Contact Information
          </CardTitle>
          <p className="text-sm text-muted-foreground">How to reach your company</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-foreground">Phone Number *</Label>
              <Input
                id="phone"
                placeholder="Contact number with country code"
                value={profileData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="company@example.com"
                value={profileData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="bg-background border-border"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Information Section */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Building className="h-5 w-5 text-primary" />
            Business Information
          </CardTitle>
          <p className="text-sm text-muted-foreground">Additional business details</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="employees" className="text-foreground">Number of Employees</Label>
              <Input
                id="employees"
                type="number"
                placeholder="Number of employees"
                value={profileData.employees}
                onChange={(e) => handleInputChange("employees", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status" className="text-foreground">Company Status</Label>
              <Select value={profileData.status} onValueChange={(value) => handleInputChange("status", value)}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Person Section */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <UserCircle className="h-5 w-5 text-primary" />
            Contact Person
          </CardTitle>
          <p className="text-sm text-muted-foreground">Primary contact details</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="contactName" className="text-foreground">Name</Label>
              <Input
                id="contactName"
                placeholder="Contact person name"
                value={profileData.contactName}
                onChange={(e) => handleInputChange("contactName", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactEmail" className="text-foreground">Email</Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="contact@company.com"
                value={profileData.contactEmail}
                onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactPhone" className="text-foreground">Phone</Label>
              <Input
                id="contactPhone"
                placeholder="Contact phone"
                value={profileData.contactPhone}
                onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                className="bg-background border-border"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Legal Information Section */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Scale className="h-5 w-5 text-primary" />
            Legal Information
          </CardTitle>
          <p className="text-sm text-muted-foreground">Tax and licensing details</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="gstNumber" className="text-foreground">GST Number</Label>
            <Input
              id="gstNumber"
              placeholder="GST registration number (e.g., 22AAAAA0000A1Z5)"
              value={profileData.gstNumber}
              onChange={(e) => handleInputChange("gstNumber", e.target.value)}
              className="bg-background border-border"
            />
          </div>
        </CardContent>
      </Card>

      {/* Update Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleUpdateProfile}
          disabled={isLoading}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-2"
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          {isLoading ? "Updating..." : "Update Profile"}
        </Button>
      </div>
    </div>
  );
}