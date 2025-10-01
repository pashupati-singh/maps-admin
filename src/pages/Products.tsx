import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Package, 
  Search, 
  Plus, 
  DollarSign,
  Boxes,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import AddProductDialog from "@/components/forms/AddProductDialog";

const mockProducts = [
  {
    id: 1,
    name: "Aspirin 500mg",
    category: "Pain Relief",
    manufacturer: "PharmaCorp Ltd",
    price: "$12.99",
    stock: 450,
    batchNumber: "ASP2025001",
    expiryDate: "2026-12-31",
    status: "In Stock"
  },
  {
    id: 2,
    name: "Amoxicillin 250mg",
    category: "Antibiotics",
    manufacturer: "MediCare Inc",
    price: "$24.50",
    stock: 230,
    batchNumber: "AMX2025012",
    expiryDate: "2026-08-15",
    status: "In Stock"
  },
  {
    id: 3,
    name: "Metformin 1000mg",
    category: "Diabetes",
    manufacturer: "HealthPlus",
    price: "$18.75",
    stock: 15,
    batchNumber: "MET2025003",
    expiryDate: "2025-11-20",
    status: "Low Stock"
  },
  {
    id: 4,
    name: "Lisinopril 10mg",
    category: "Cardiovascular",
    manufacturer: "PharmaCorp Ltd",
    price: "$32.00",
    stock: 0,
    batchNumber: "LIS2024089",
    expiryDate: "2025-03-10",
    status: "Out of Stock"
  }
];

export default function Products() {
  const [searchTerm, setSearchTerm] = useState("");
  const [products] = useState(mockProducts);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddProduct = () => {
    setIsAddDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "In Stock": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "Low Stock": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "Out of Stock": return "bg-red-500/10 text-red-500 border-red-500/20";
      default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const totalValue = products.reduce((acc, p) => acc + (parseFloat(p.price.replace('$', '')) * p.stock), 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Package className="h-8 w-8 text-primary" />
            Products Management
          </h1>
          <p className="text-muted-foreground mt-2">Manage inventory and product information</p>
        </div>
        <Button onClick={handleAddProduct} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
                <p className="text-2xl font-bold text-foreground">{products.length}</p>
              </div>
              <Package className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Stock</p>
                <p className="text-2xl font-bold text-green-500">
                  {products.reduce((acc, p) => acc + p.stock, 0)}
                </p>
              </div>
              <Boxes className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inventory Value</p>
                <p className="text-2xl font-bold text-blue-500">
                  ${totalValue.toFixed(0)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Low Stock</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {products.filter(p => p.status === "Low Stock" || p.status === "Out of Stock").length}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Products List */}
      <Card>
        <CardHeader>
          <CardTitle>Product Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Products Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Manufacturer</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Batch Number</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Package className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{product.name}</p>
                          <p className="text-sm text-muted-foreground">ID: {product.id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                        {product.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {product.manufacturer}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-foreground">{product.price}</span>
                    </TableCell>
                    <TableCell>
                      <span className={`font-medium ${
                        product.stock === 0 ? 'text-red-500' : 
                        product.stock < 50 ? 'text-yellow-500' : 
                        'text-green-500'
                      }`}>
                        {product.stock}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-sm">
                      {product.batchNumber}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(product.expiryDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(product.status)}>
                        {product.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AddProductDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
    </div>
  );
}
