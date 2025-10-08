import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { getChemistById, updateChemistCompany, UpdateChemistCompanyInput, ChemistDetail } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

interface EditChemistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chemistId: number | null;
  onChemistUpdated?: () => void;
}

const EditChemistDialog = ({ open, onOpenChange, chemistId, onChemistUpdated }: EditChemistDialogProps) => {
  const { token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [chemist, setChemist] = useState<ChemistDetail | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    dob: "",
    anniversary: "",
    approxTarget: 0,
  });

  useEffect(() => {
    if (open && chemistId && token) {
      fetchChemistDetails();
    }
  }, [open, chemistId]);

  const fetchChemistDetails = async () => {
    if (!chemistId || !token) return;

    setIsFetching(true);
    try {
      const response = await getChemistById(chemistId, token);
      
      if (response.success && response.data) {
        setChemist(response.data);
        setFormData({
          email: response.data.email || "",
          phone: response.data.phone || "",
          dob: response.data.dob || "",
          anniversary: response.data.anniversary || "",
          approxTarget: response.data.approxTarget || 0,
        });
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to load chemist details",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load chemist details",
        variant: "destructive",
      });
    } finally {
      setIsFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !chemistId) return;

    setIsLoading(true);
    try {
      const input: UpdateChemistCompanyInput = {
        chemistCompanyId: chemistId,
        email: formData.email,
        phone: formData.phone,
        dob: formData.dob || undefined,
        anniversary: formData.anniversary || undefined,
        approxTarget: formData.approxTarget || undefined,
      };

      const response = await updateChemistCompany(input, token);

      if (response.success && (response.code === 200 || response.code === 201)) {
        toast({
          title: "Success",
          description: "Chemist updated successfully",
        });
        onChemistUpdated?.();
        onOpenChange(false);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to update chemist",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update chemist",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto bg-card border-border animate-fade-in">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Chemist</DialogTitle>
        </DialogHeader>

        {isFetching ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : chemist ? (
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <div className="bg-muted/50 p-4 rounded-lg mb-4">
              <div className="font-semibold text-lg">{chemist.chemist.name}</div>
              <div className="text-sm text-muted-foreground mt-1">
                {chemist.chemist.titles.join(", ")}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                Status: {chemist.chemist.status}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  placeholder="DD/MM/YYYY"
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="anniversary">Anniversary</Label>
                <Input
                  id="anniversary"
                  placeholder="DD/MM/YYYY"
                  value={formData.anniversary}
                  onChange={(e) => setFormData({ ...formData, anniversary: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="approxTarget">Approx Target</Label>
                <Input
                  id="approxTarget"
                  type="number"
                  value={formData.approxTarget}
                  onChange={(e) => setFormData({ ...formData, approxTarget: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Chemist
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No chemist details available
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EditChemistDialog;
