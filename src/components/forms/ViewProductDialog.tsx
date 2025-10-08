import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Package } from "lucide-react";

interface ViewProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: any;
}

const ViewProductDialog = ({ open, onOpenChange, product }: ViewProductDialogProps) => {
  if (!product) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "In Stock": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "Low Stock": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "Out of Stock": return "bg-red-500/10 text-red-500 border-red-500/20";
      default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto bg-card border-border animate-fade-in">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            <Package className="h-6 w-6 text-primary" />
            Product Details
          </DialogTitle>
          <DialogDescription>
            Complete information about {product.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Header Section */}
          <div className="flex items-start justify-between pb-4 border-b border-border">
            <div>
              <h3 className="text-xl font-semibold text-foreground">{product.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">Product ID: {product.id}</p>
            </div>
            <Badge variant="outline" className={getStatusColor(product.status)}>
              {product.status}
            </Badge>
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Category</label>
                <p className="text-foreground mt-1">{product.category}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Manufacturer</label>
                <p className="text-foreground mt-1">{product.manufacturer}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Batch Number</label>
                <p className="text-foreground mt-1 font-mono">{product.batchNumber}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Price</label>
                <p className="text-foreground mt-1 text-lg font-semibold">{product.price}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Stock Quantity</label>
                <p className={`mt-1 text-lg font-semibold ${
                  product.stock === 0 ? 'text-red-500' : 
                  product.stock < 50 ? 'text-yellow-500' : 
                  'text-green-500'
                }`}>
                  {product.stock} units
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Expiry Date</label>
                <p className="text-foreground mt-1">
                  {new Date(product.expiryDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Additional Details (if any exist in details field) */}
          {product.details && (
            <div className="pt-4 border-t border-border">
              <h4 className="text-lg font-semibold text-foreground mb-4">Additional Information</h4>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(product.details).map(([key, value]) => (
                  <div key={key}>
                    <label className="text-sm font-medium text-muted-foreground capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </label>
                    <p className="text-foreground mt-1">{String(value)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewProductDialog;
