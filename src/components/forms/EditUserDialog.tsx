import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { updateUser, UpdateUserInput, User } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onUserUpdated?: (user: User) => void;
}

const EditUserDialog = ({ open, onOpenChange, user, onUserUpdated }: EditUserDialogProps) => {
  const { token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    division: "",
    role: "" as "MR" | "ABM" | "ZM" | "",
    status: "ACTIVE" as "ACTIVE" | "BLOCKED" | "SUSPENDED",
    joiningDate: ""
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        division: user.division || "",
        role: user.role,
        status: user.status,
        joiningDate: user.joiningDate
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;

    setIsLoading(true);

    try {
      // Convert date from YYYY-MM-DD to DD/MM/YYYY if it's in that format
      let formattedDate = formData.joiningDate;
      if (formData.joiningDate.includes('-')) {
        const [year, month, day] = formData.joiningDate.split('-');
        formattedDate = `${day}/${month}/${year}`;
      }

      const updateInput: UpdateUserInput = {
        id: user.id,
        name: formData.name,
        division: formData.division,
        role: formData.role as "MR" | "ABM" | "ZM",
        status: formData.status,
        joiningDate: formattedDate
      };

      const response = await updateUser(updateInput, token!);

      if (response.success && response.data) {
        toast({
          title: "Success",
          description: response.message || "User updated successfully",
        });

        onOpenChange(false);
        onUserUpdated?.(response.data);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to update user",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred while updating user",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] bg-card border-border animate-fade-in flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit User</DialogTitle>
          <DialogDescription>
            Update user information and permissions
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="space-y-4 overflow-y-auto pr-2 flex-1">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              value={user.email}
              disabled
              className="bg-muted"
            />
          </div>

          <div className="space-y-2">
            <Label>Phone</Label>
            <Input
              value={user.phone}
              disabled
              className="bg-muted"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Enter name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="division">Division</Label>
            <Input
              id="division"
              placeholder="Enter division"
              value={formData.division}
              onChange={(e) => setFormData({ ...formData, division: e.target.value })}
              className="bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="joiningDate">Joining Date (DD/MM/YYYY)</Label>
            <Input
              id="joiningDate"
              placeholder="31/12/2024"
              value={formData.joiningDate}
              onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
              className="bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value as "MR" | "ABM" | "ZM" })}>
              <SelectTrigger className="bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="MR">Medical Representative (MR)</SelectItem>
                <SelectItem value="ABM">Area Business Manager (ABM)</SelectItem>
                <SelectItem value="ZM">Zonal Manager (ZM)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as "ACTIVE" | "BLOCKED" | "SUSPENDED" })}>
              <SelectTrigger className="bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="BLOCKED">Blocked</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={isLoading}>
              {isLoading ? "Updating..." : "Update User"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditUserDialog;
