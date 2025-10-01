import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  FlaskConical, 
  Search, 
  Plus, 
  MapPin,
  Building2,
  Award,
  Users
} from "lucide-react";
import AddChemistDialog from "@/components/forms/AddChemistDialog";

const mockChemists = [
  {
    id: 1,
    name: "Robert Wilson",
    email: "robert.wilson@example.com",
    phone: "+1 234 567 8901",
    shopName: "Wilson Pharmacy",
    licenseNumber: "PH12345",
    assignedCompany: "PharmaCorp Ltd",
    location: "New York, NY",
    status: "Active"
  },
  {
    id: 2,
    name: "Maria Garcia",
    email: "maria.garcia@example.com", 
    phone: "+1 234 567 8902",
    shopName: "Garcia Medical Store",
    licenseNumber: "PH12346",
    assignedCompany: "MediCare Inc",
    location: "Los Angeles, CA",
    status: "Active"
  },
  {
    id: 3,
    name: "David Lee", 
    email: "david.lee@example.com",
    phone: "+1 234 567 8903",
    shopName: "Lee's Health Pharmacy",
    licenseNumber: "PH12347",
    assignedCompany: "HealthPlus",
    location: "Chicago, IL",
    status: "Inactive"
  },
  {
    id: 4,
    name: "Jennifer Taylor",
    email: "jennifer.taylor@example.com",
    phone: "+1 234 567 8904",
    shopName: "Taylor Drug Store",
    licenseNumber: "PH12348",
    assignedCompany: "PharmaCorp Ltd", 
    location: "Houston, TX",
    status: "Active"
  }
];

export default function Chemists() {
  const [searchTerm, setSearchTerm] = useState("");
  const [chemists] = useState(mockChemists);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const filteredChemists = chemists.filter(chemist =>
    chemist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chemist.shopName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chemist.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddChemist = () => {
    setIsAddDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    return status === "Active" 
      ? "bg-green-500/10 text-green-500 border-green-500/20"
      : "bg-red-500/10 text-red-500 border-red-500/20";
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <FlaskConical className="h-8 w-8 text-primary" />
            Chemists Management
          </h1>
          <p className="text-muted-foreground mt-2">Manage chemist profiles and pharmacy details</p>
        </div>
        <Button onClick={handleAddChemist} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Add Chemist
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Chemists</p>
                <p className="text-2xl font-bold text-foreground">{chemists.length}</p>
              </div>
              <FlaskConical className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Chemists</p>
                <p className="text-2xl font-bold text-green-500">
                  {chemists.filter(c => c.status === "Active").length}
                </p>
              </div>
              <Award className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Pharmacies</p>
                <p className="text-2xl font-bold text-blue-500">
                  {chemists.length}
                </p>
              </div>
              <Building2 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Companies</p>
                <p className="text-2xl font-bold text-purple-500">
                  {new Set(chemists.map(c => c.assignedCompany)).size}
                </p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chemists List */}
      <Card>
        <CardHeader>
          <CardTitle>Chemists Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search chemists..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Chemists Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Chemist</TableHead>
                  <TableHead>Shop Name</TableHead>
                  <TableHead>License</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredChemists.map((chemist) => (
                  <TableRow key={chemist.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src="" />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {chemist.name.split(' ').map(n => n[0]).join('').slice(0,2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-foreground">{chemist.name}</p>
                          <p className="text-sm text-muted-foreground">{chemist.email}</p>
                          <p className="text-sm text-muted-foreground">{chemist.phone}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Building2 className="h-4 w-4 mr-2 text-primary" />
                        <span className="font-medium">{chemist.shopName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20 font-mono">
                        {chemist.licenseNumber}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {chemist.assignedCompany}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-2" />
                        {chemist.location}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(chemist.status)}>
                        {chemist.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AddChemistDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
    </div>
  );
}
