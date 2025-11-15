import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createWorkingArea } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";

interface AddWorkingAreaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const AddWorkingAreaDialog = ({ open, onOpenChange, onSuccess }: AddWorkingAreaDialogProps) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    country: "",
    state: "",
    city: "",
    district: "",
    workingArea: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      toast.error("Authentication required");
      return;
    }

    if (!formData.state || !formData.city || !formData.district || !formData.workingArea) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      const response = await createWorkingArea(token, {
        state: formData.state,
        city: formData.city,
        district: formData.district,
        workingArea: formData.workingArea,
      });

      if (response.success) {
        toast.success(response.message || "Working area created successfully");
        setFormData({
          country: "",
          state: "",
          city: "",
          district: "",
          workingArea: "",
        });
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(response.message || "Failed to create working area");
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
          <DialogTitle>New Working Location</DialogTitle>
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
            <Label htmlFor="state">State *</Label>
            <Input
              id="state"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              placeholder="Enter state"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder="Enter city"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="district">District *</Label>
            <Input
              id="district"
              value={formData.district}
              onChange={(e) => setFormData({ ...formData, district: e.target.value })}
              placeholder="Enter district"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workingArea">Working Area *</Label>
            <Input
              id="workingArea"
              value={formData.workingArea}
              onChange={(e) => setFormData({ ...formData, workingArea: e.target.value })}
              placeholder="Enter working area"
              required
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
              {loading ? "Creating..." : "Create Location"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddWorkingAreaDialog;
