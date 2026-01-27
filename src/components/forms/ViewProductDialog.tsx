import React from "react";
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
  const formatKey = (key: string): string => {
    return key
      .replace(/([A-Z])/g, ' $1') 
      .replace(/^./, str => str.toUpperCase()) 
      .trim();
  };
  const formatValue = (key: string, value: any): React.ReactNode => {
    if (value === null || value === undefined || value === '') return "N/A";
    
    if (typeof value === 'object' && !Array.isArray(value)) {
      return (
        <pre className="text-xs font-mono bg-muted p-2 rounded mt-1 overflow-x-auto">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }
    if (Array.isArray(value)) {
      return (
        <div className="mt-1 space-y-1">
          {value.map((item, index) => (
            <Badge key={index} variant="outline" className="mr-1">
              {String(item)}
            </Badge>
          ))}
        </div>
      );
    }
    if (key.toLowerCase().includes('mrp') || key.toLowerCase().includes('price')) {
      return (
        <span className="text-lg font-semibold text-green-600">
          ₹{value}
        </span>
      );
    }
    if (key.toLowerCase().includes('date')) {
      try {
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
        }
      } catch (e) {
      }
    }

    return String(value);
  };
  const detailsKeys = product.details ? Object.keys(product.details) : [];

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
          <div className="flex items-start justify-between pb-4 border-b border-border">
            <div>
              <h3 className="text-xl font-semibold text-foreground">{product.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">Product ID: {product.id}</p>
            </div>
            <div className="flex flex-col gap-2 items-end">
              {product.type && (
                <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                  {product.type}
                </Badge>
              )}
              {product.salt && (
                <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20">
                  {product.salt}
                </Badge>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Product Name</label>
                <p className="text-foreground mt-1 font-semibold">{product.name}</p>
              </div>
              {product.type && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Type</label>
                  <p className="text-foreground mt-1">{product.type}</p>
                </div>
              )}
              {product.salt && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Salt</label>
                  <p className="text-foreground mt-1">{product.salt}</p>
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Product ID</label>
                <p className="text-foreground mt-1 font-mono">{product.id}</p>
              </div>
            </div>
          </div>
          {detailsKeys.length > 0 && (
            <div className="pt-4 border-t border-border">
              <h4 className="text-lg font-semibold text-foreground mb-4">Product Details</h4>
              <div className="grid grid-cols-2 gap-6">
                {detailsKeys.map((key) => {
                  const value = product.details[key];
                  if (value === null || value === undefined || value === '') return null;

                  return (
                    <div key={key} className="space-y-1">
                      <label className="text-sm font-medium text-muted-foreground">
                        {formatKey(key)}
                      </label>
                      <div className="mt-1">
                        {formatValue(key, value)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {detailsKeys.length === 0 && (
            <div className="pt-4 border-t border-border">
              <p className="text-muted-foreground text-center py-4">No additional details available</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewProductDialog;
