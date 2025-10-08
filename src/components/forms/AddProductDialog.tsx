import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Plus, X } from "lucide-react";

interface AddProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CustomField {
  key: string;
  value: string;
}

const AddProductDialog = ({ open, onOpenChange }: AddProductDialogProps) => {
  const [formData, setFormData] = useState({
    productName: "",
    genericName: "",
    manufacturer: "",
    category: "",
    dosageForm: "",
    strength: "",
    packSize: "",
    mrp: "",
    ptr: "",
    pts: "",
    hsnCode: "",
    batchNumber: "",
    manufacturingDate: "",
    expiryDate: "",
    description: ""
  });

  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.productName || !formData.genericName || !formData.manufacturer || !formData.category) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    // Construct details object with all form data and custom fields
    const details: Record<string, any> = {
      productName: formData.productName,
      genericName: formData.genericName,
      manufacturer: formData.manufacturer,
      category: formData.category,
      dosageForm: formData.dosageForm,
      strength: formData.strength,
      packSize: formData.packSize,
      mrp: formData.mrp,
      ptr: formData.ptr,
      pts: formData.pts,
      hsnCode: formData.hsnCode,
      batchNumber: formData.batchNumber,
      manufacturingDate: formData.manufacturingDate,
      expiryDate: formData.expiryDate,
      description: formData.description
    };

    // Add custom fields to details
    customFields.forEach(field => {
      if (field.key && field.value) {
        details[field.key] = field.value;
      }
    });

    console.log("Product details:", details);

    toast({
      title: "Success",
      description: "Product added successfully",
    });

    // Reset form
    setFormData({
      productName: "",
      genericName: "",
      manufacturer: "",
      category: "",
      dosageForm: "",
      strength: "",
      packSize: "",
      mrp: "",
      ptr: "",
      pts: "",
      hsnCode: "",
      batchNumber: "",
      manufacturingDate: "",
      expiryDate: "",
      description: ""
    });
    setCustomFields([]);
    
    onOpenChange(false);
  };

  const addCustomField = () => {
    setCustomFields([...customFields, { key: "", value: "" }]);
  };

  const removeCustomField = (index: number) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const updateCustomField = (index: number, field: "key" | "value", value: string) => {
    const updated = [...customFields];
    updated[index][field] = value;
    setCustomFields(updated);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto bg-card border-border animate-fade-in">
        <DialogHeader>
          <DialogTitle className="text-2xl">Add New Product</DialogTitle>
          <DialogDescription>
            Add a new pharmaceutical product to your inventory
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="productName">Product Name *</Label>
              <Input
                id="productName"
                placeholder="Paracetamol"
                value={formData.productName}
                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                className="bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="genericName">Generic Name *</Label>
              <Input
                id="genericName"
                placeholder="Acetaminophen"
                value={formData.genericName}
                onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
                className="bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="manufacturer">Manufacturer *</Label>
              <Input
                id="manufacturer"
                placeholder="PharmaCorp Ltd"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                className="bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="analgesics">Analgesics</SelectItem>
                  <SelectItem value="antibiotics">Antibiotics</SelectItem>
                  <SelectItem value="cardiovascular">Cardiovascular</SelectItem>
                  <SelectItem value="dermatology">Dermatology</SelectItem>
                  <SelectItem value="respiratory">Respiratory</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dosageForm">Dosage Form *</Label>
              <Select value={formData.dosageForm} onValueChange={(value) => setFormData({ ...formData, dosageForm: value })}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select dosage form" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="tablet">Tablet</SelectItem>
                  <SelectItem value="capsule">Capsule</SelectItem>
                  <SelectItem value="syrup">Syrup</SelectItem>
                  <SelectItem value="injection">Injection</SelectItem>
                  <SelectItem value="cream">Cream</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="strength">Strength *</Label>
              <Input
                id="strength"
                placeholder="500mg"
                value={formData.strength}
                onChange={(e) => setFormData({ ...formData, strength: e.target.value })}
                className="bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="packSize">Pack Size</Label>
              <Input
                id="packSize"
                placeholder="10 tablets"
                value={formData.packSize}
                onChange={(e) => setFormData({ ...formData, packSize: e.target.value })}
                className="bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mrp">MRP (₹) *</Label>
              <Input
                id="mrp"
                type="number"
                step="0.01"
                placeholder="25.50"
                value={formData.mrp}
                onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                className="bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ptr">PTR (₹) *</Label>
              <Input
                id="ptr"
                type="number"
                step="0.01"
                placeholder="20.40"
                value={formData.ptr}
                onChange={(e) => setFormData({ ...formData, ptr: e.target.value })}
                className="bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pts">PTS (₹) *</Label>
              <Input
                id="pts"
                type="number"
                step="0.01"
                placeholder="18.36"
                value={formData.pts}
                onChange={(e) => setFormData({ ...formData, pts: e.target.value })}
                className="bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="hsnCode">HSN Code</Label>
              <Input
                id="hsnCode"
                placeholder="30049099"
                value={formData.hsnCode}
                onChange={(e) => setFormData({ ...formData, hsnCode: e.target.value })}
                className="bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="batchNumber">Batch Number</Label>
              <Input
                id="batchNumber"
                placeholder="PC001"
                value={formData.batchNumber}
                onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                className="bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="manufacturingDate">Manufacturing Date (DD/MM/YYYY)</Label>
              <Input
                id="manufacturingDate"
                placeholder="31/12/2024"
                value={formData.manufacturingDate}
                onChange={(e) => setFormData({ ...formData, manufacturingDate: e.target.value })}
                className="bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expiryDate">Expiry Date (DD/MM/YYYY)</Label>
              <Input
                id="expiryDate"
                placeholder="31/12/2025"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="bg-background"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Product description..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="bg-background min-h-[80px]"
            />
          </div>

          {/* Custom Fields Section */}
          <div className="space-y-3 pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <Label>Additional Fields</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCustomField}
                className="gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Field
              </Button>
            </div>

            {customFields.map((field, index) => (
              <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <Input
                  placeholder="Key (e.g., Manufacturing Date)"
                  value={field.key}
                  onChange={(e) => updateCustomField(index, "key", e.target.value)}
                  className="bg-background"
                />
                <Input
                  placeholder="Value (e.g., 10 Aug 2025)"
                  value={field.value}
                  onChange={(e) => updateCustomField(index, "value", e.target.value)}
                  className="bg-background"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeCustomField(index)}
                  className="text-destructive hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
              Add Product
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddProductDialog;
