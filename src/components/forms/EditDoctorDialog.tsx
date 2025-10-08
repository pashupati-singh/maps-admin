import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { getDoctorById, updateDoctor, UpdateDoctorInput, Doctor } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Plus, X } from "lucide-react";

interface EditDoctorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorId: number | null;
  onDoctorUpdated: (doctor: Doctor) => void;
}

const EditDoctorDialog = ({ open, onOpenChange, doctorId, onDoctorUpdated }: EditDoctorDialogProps) => {
  const { token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [titles, setTitles] = useState<string[]>([]);
  const [currentTitle, setCurrentTitle] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    status: "ACTIVE" as "ACTIVE" | "INACTIVE" | "BLOCKED",
    email: "",
    phone: "",
    dob: "",
    anniversary: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    country: "India",
    landmark: "",
    latitude: "",
    longitude: ""
  });

  useEffect(() => {
    if (open && doctorId && token) {
      fetchDoctorDetails();
    }
  }, [open, doctorId]);

  const fetchDoctorDetails = async () => {
    if (!doctorId || !token) return;

    setIsFetching(true);
    try {
      const response = await getDoctorById(doctorId, token);
      
      if (response.success && response.data) {
        const doctorData = response.data;

        setFormData({
          name: doctorData.doctor.name || "",
          status: doctorData.doctor.status || "ACTIVE",
          email: doctorData.email || "",
          phone: doctorData.phone || "",
          dob: doctorData.dob || "",
          anniversary: doctorData.anniversary || "",
          address: doctorData.doctor.address?.address || "",
          city: doctorData.doctor.address?.city || "",
          state: doctorData.doctor.address?.state || "",
          pinCode: doctorData.doctor.address?.pinCode || "",
          country: doctorData.doctor.address?.country || "India",
          landmark: doctorData.doctor.address?.landmark || "",
          latitude: doctorData.doctor.address?.latitude?.toString() || "",
          longitude: doctorData.doctor.address?.longitude?.toString() || ""
        });
        setTitles(doctorData.doctor.titles || []);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to load doctor details",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load doctor details",
        variant: "destructive",
      });
    } finally {
      setIsFetching(false);
    }
  };

  const addTitle = () => {
    if (currentTitle.trim() && !titles.includes(currentTitle.trim())) {
      setTitles([...titles, currentTitle.trim()]);
      setCurrentTitle("");
    }
  };

  const removeTitle = (titleToRemove: string) => {
    setTitles(titles.filter(t => t !== titleToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!doctorId || !token) return;

    if (!formData.name || !formData.email || !formData.phone || titles.length === 0) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      const updateInput: UpdateDoctorInput = {
        doctorId,
        name: formData.name,
        titles,
        status: formData.status,
        address: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pinCode: formData.pinCode,
          country: formData.country,
          landmark: formData.landmark,
          latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
          longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
        },
        email: formData.email,
        phone: formData.phone,
        dob: formData.dob || undefined,
        anniversary: formData.anniversary || undefined,
      };

      const response = await updateDoctor(updateInput, token);

      if (response.success && response.data) {
        toast({
          title: "Success",
          description: response.message || "Doctor updated successfully",
        });

        onDoctorUpdated(response.data);
        onOpenChange(false);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to update doctor",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred while updating doctor",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto bg-card border-border animate-fade-in">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Doctor</DialogTitle>
          <DialogDescription>
            Update doctor information
          </DialogDescription>
        </DialogHeader>

        {isFetching ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Doctor Name *</Label>
                <Input
                  id="name"
                  placeholder="Dr. John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-background"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as "ACTIVE" | "INACTIVE" | "BLOCKED" })}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                    <SelectItem value="BLOCKED">Blocked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Titles *</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add title (e.g., MBBS, MD)"
                  value={currentTitle}
                  onChange={(e) => setCurrentTitle(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTitle())}
                  className="bg-background"
                />
                <Button type="button" onClick={addTitle} variant="outline" size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {titles.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {titles.map((title, index) => (
                    <div key={index} className="bg-primary/10 text-primary px-3 py-1 rounded-md flex items-center gap-2">
                      {title}
                      <button type="button" onClick={() => removeTitle(title)} className="hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="doctor@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="bg-background"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  placeholder="+918888888888"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="bg-background"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth (DD/MM/YYYY)</Label>
                <Input
                  id="dob"
                  placeholder="31/12/1990"
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="anniversary">Anniversary (DD/MM/YYYY)</Label>
                <Input
                  id="anniversary"
                  placeholder="01/01/2020"
                  value={formData.anniversary}
                  onChange={(e) => setFormData({ ...formData, anniversary: e.target.value })}
                  className="bg-background"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                placeholder="123 Medical Center Dr"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="bg-background"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  placeholder="New Delhi"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  placeholder="Delhi"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pinCode">Pin Code</Label>
                <Input
                  id="pinCode"
                  placeholder="110001"
                  value={formData.pinCode}
                  onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                  className="bg-background"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  placeholder="India"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="landmark">Landmark</Label>
                <Input
                  id="landmark"
                  placeholder="Near City Hospital"
                  value={formData.landmark}
                  onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                  className="bg-background"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">Latitude</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  placeholder="28.6139"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="longitude">Longitude</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  placeholder="77.2090"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  className="bg-background"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Doctor"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EditDoctorDialog;
