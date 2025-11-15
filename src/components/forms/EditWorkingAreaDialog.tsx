import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { updateWorkingArea, WorkingArea } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";

interface EditWorkingAreaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workingArea: WorkingArea | null;
  onSuccess?: () => void;
}

const EditWorkingAreaDialog = ({ open, onOpenChange, workingArea, onSuccess }: EditWorkingAreaDialogProps) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    country: "",
    state: "",
    city: "",
    district: "",
    workingArea: "",
  });

  useEffect(() => {
    if (workingArea) {
      setFormData({
        country: "",
        state: workingArea.state || "",
        city: workingArea.city || "",
        district: workingArea.district || "",
        workingArea: workingArea.workingArea || "",
      });
    }
  }, [workingArea]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token || !workingArea) {
      toast.error("Authentication required");
      return;
    }

    setLoading(true);
    try {
      const response = await updateWorkingArea(token, {
        id: workingArea.id,
        state: formData.state || null,
        city: formData.city || null,
        district: formData.district || null,
        workingArea: formData.workingArea || null,
      });

      if (response.success) {
        toast.success(response.message || "Working area updated successfully");
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(response.message || "Failed to update working area");
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Working Location</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input
              id="country"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              placeholder="Enter country"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="state">State</Label>
            <Input
              id="state"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              placeholder="Enter state"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder="Enter city"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="district">District</Label>
            <Input
              id="district"
              value={formData.district}
              onChange={(e) => setFormData({ ...formData, district: e.target.value })}
              placeholder="Enter district"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workingArea">Working Area</Label>
            <Input
              id="workingArea"
              value={formData.workingArea}
              onChange={(e) => setFormData({ ...formData, workingArea: e.target.value })}
              placeholder="Enter working area"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Location"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditWorkingAreaDialog;
