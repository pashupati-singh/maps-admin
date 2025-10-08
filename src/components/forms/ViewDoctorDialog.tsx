import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { getDoctorById, DoctorDetail } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Mail, Phone, Calendar, MapPin } from "lucide-react";

interface ViewDoctorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorId: number | null;
}

const ViewDoctorDialog = ({ open, onOpenChange, doctorId }: ViewDoctorDialogProps) => {
  const { token } = useAuth();
  const [doctor, setDoctor] = useState<DoctorDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open && doctorId && token) {
      fetchDoctorDetails();
    }
  }, [open, doctorId]);

  const fetchDoctorDetails = async () => {
    if (!doctorId || !token) return;

    setIsLoading(true);
    try {
      const response = await getDoctorById(doctorId, token);
      
      if (response.success && response.data) {
        setDoctor(response.data);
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
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "INACTIVE":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "BLOCKED":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto bg-card border-border animate-fade-in">
        <DialogHeader>
          <DialogTitle className="text-2xl">Doctor Details</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : doctor ? (
          <div className="space-y-6 mt-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-foreground">{doctor.doctor.name}</h3>
                <div className="flex gap-2 mt-2">
                  {doctor.doctor.titles.map((title, index) => (
                    <Badge key={index} variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                      {title}
                    </Badge>
                  ))}
                </div>
              </div>
              <Badge variant="outline" className={getStatusColor(doctor.doctor.status)}>
                {doctor.doctor.status}
              </Badge>
            </div>

            <div className="space-y-3 border-t pt-4">
              <Label className="text-base font-semibold">Contact Information</Label>
              <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </div>
                  <p className="text-foreground">{doctor.email}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>Phone</span>
                  </div>
                  <p className="text-foreground">{doctor.phone}</p>
                </div>
                {doctor.dob && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Date of Birth</span>
                    </div>
                    <p className="text-foreground">{doctor.dob}</p>
                  </div>
                )}
                {doctor.anniversary && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Anniversary</span>
                    </div>
                    <p className="text-foreground">{doctor.anniversary}</p>
                  </div>
                )}
                {doctor.approxTarget && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>Approx Target</span>
                    </div>
                    <p className="text-foreground">{doctor.approxTarget}</p>
                  </div>
                )}
              </div>
            </div>

            {doctor.doctor.address && (
              <div className="space-y-3 border-t pt-4">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Address
                </Label>
                <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                  <p className="text-foreground">{doctor.doctor.address.address}</p>
                  <p className="text-muted-foreground">
                    {doctor.doctor.address.city}, {doctor.doctor.address.state} - {doctor.doctor.address.pinCode}
                  </p>
                  <p className="text-muted-foreground">{doctor.doctor.address.country}</p>
                  {doctor.doctor.address.landmark && (
                    <p className="text-sm text-muted-foreground">Landmark: {doctor.doctor.address.landmark}</p>
                  )}
                </div>
              </div>
            )}

            {doctor.doctorChemist && doctor.doctorChemist.length > 0 && (
              <div className="space-y-3 border-t pt-4">
                <Label className="text-base font-semibold">Associated Chemists</Label>
                <div className="space-y-3">
                  {doctor.doctorChemist.map((item, index) => (
                    <div key={index} className="bg-muted/50 p-4 rounded-lg">
                      <div className="font-medium text-foreground mb-2">
                        {item.chemistCompany.chemist.name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {item.chemistCompany.chemist.titles.join(", ")}
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Email: </span>
                          {item.chemistCompany.email}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Phone: </span>
                          {item.chemistCompany.phone}
                        </div>
                        {item.chemistCompany.dob && (
                          <div>
                            <span className="text-muted-foreground">DOB: </span>
                            {item.chemistCompany.dob}
                          </div>
                        )}
                        {item.chemistCompany.anniversary && (
                          <div>
                            <span className="text-muted-foreground">Anniversary: </span>
                            {item.chemistCompany.anniversary}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No doctor details available
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViewDoctorDialog;
