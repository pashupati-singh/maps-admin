import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { WorkingArea } from "@/services/graphql";

interface ViewWorkingAreaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workingArea: WorkingArea | null;
}

const ViewWorkingAreaDialog = ({ open, onOpenChange, workingArea }: ViewWorkingAreaDialogProps) => {
  if (!workingArea) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Working Location Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-muted-foreground">ID</label>
            <p className="text-foreground">{workingArea.id}</p>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-muted-foreground">State</label>
            <p className="text-foreground">{workingArea.state || "N/A"}</p>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-muted-foreground">City</label>
            <p className="text-foreground">{workingArea.city || "N/A"}</p>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-muted-foreground">District</label>
            <p className="text-foreground">{workingArea.district || "N/A"}</p>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-muted-foreground">Working Area</label>
            <p className="text-foreground">{workingArea.workingArea || "N/A"}</p>
          </div>

          <div className="flex justify-end pt-4">
            <Button onClick={() => onOpenChange(false)}>Close</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewWorkingAreaDialog;
