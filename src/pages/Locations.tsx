import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, MoreVertical, Search, MapPin, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { toast } from "sonner";
import { deleteWorkingArea, WorkingArea } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import AddWorkingAreaDialog from "@/components/forms/AddWorkingAreaDialog";
import EditWorkingAreaDialog from "@/components/forms/EditWorkingAreaDialog";
import ViewWorkingAreaDialog from "@/components/forms/ViewWorkingAreaDialog";
import AssignEntitiesModal from "@/components/forms/AssignEntitiesModal";

const Locations = () => {
  useScrollToTop();
  const { token, workingAreas, fetchWorkingAreas } = useAuth();
  const [filteredLocations, setFilteredLocations] = useState<WorkingArea[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [stateFilter, setStateFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<WorkingArea | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [locationToDelete, setLocationToDelete] = useState<number | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Use working areas from context, fetch if not present
  useEffect(() => {
    if (token && !workingAreas) {
      setLoading(true);
      fetchWorkingAreas().finally(() => setLoading(false));
    }
  }, [token, workingAreas, fetchWorkingAreas]);

  const locations = workingAreas || [];

  useEffect(() => {
    let filtered = [...locations];

    if (searchTerm) {
      filtered = filtered.filter(
        (loc) =>
          loc.state?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loc.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loc.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loc.workingArea?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (stateFilter !== "all") {
      filtered = filtered.filter((loc) => loc.state === stateFilter);
    }

    if (cityFilter !== "all") {
      filtered = filtered.filter((loc) => loc.city === cityFilter);
    }

    if (districtFilter !== "all") {
      filtered = filtered.filter((loc) => loc.district === districtFilter);
    }

    setFilteredLocations(filtered);
  }, [searchTerm, stateFilter, cityFilter, districtFilter, locations]);

  // Paginate filtered locations
  const startIndex = (currentPage - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedLocations = filteredLocations.slice(startIndex, endIndex);
  const lastPage = Math.ceil(filteredLocations.length / limit);

  const handleDelete = async () => {
    if (!token || !locationToDelete) return;

    try {
      const response = await deleteWorkingArea(token, locationToDelete);
      if (response.success) {
        toast.success(response.message || "Location deleted successfully");
        if (token) {
          fetchWorkingAreas();
        }
      } else {
        toast.error(response.message || "Failed to delete location");
      }
    } catch (error) {
      toast.error("An error occurred while deleting location");
      console.error(error);
    } finally {
      setDeleteDialogOpen(false);
      setLocationToDelete(null);
    }
  };

  const uniqueStates = Array.from(new Set(locations.map((l) => l.state).filter(Boolean)));
  const uniqueCities = Array.from(new Set(locations.map((l) => l.city).filter(Boolean)));
  const uniqueDistricts = Array.from(new Set(locations.map((l) => l.district).filter(Boolean)));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <MapPin className="h-8 w-8 text-primary" />
            Working Locations
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your working areas and locations
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsAssignModalOpen(true)} variant="outline" className="gap-2">
            <Users className="h-4 w-4" />
            Assign Entities
          </Button>
          <Button onClick={() => setOpenAddDialog(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Location
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Locations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={stateFilter} onValueChange={setStateFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {uniqueStates.map((state) => (
                    <SelectItem key={state} value={state!}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={cityFilter} onValueChange={setCityFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by City" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {uniqueCities.map((city) => (
                    <SelectItem key={city} value={city!}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={districtFilter} onValueChange={setDistrictFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by District" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Districts</SelectItem>
                  {uniqueDistricts.map((district) => (
                    <SelectItem key={district} value={district!}>
                      {district}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>District</TableHead>
                    <TableHead>Working Area</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : paginatedLocations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        No locations found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedLocations.map((location) => (
                      <TableRow key={location.id}>
                        <TableCell className="font-medium">{location.id}</TableCell>
                        <TableCell>{location.state || "N/A"}</TableCell>
                        <TableCell>{location.city || "N/A"}</TableCell>
                        <TableCell>{location.district || "N/A"}</TableCell>
                        <TableCell>{location.workingArea || "N/A"}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedLocation(location);
                                  setOpenViewDialog(true);
                                }}
                              >
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedLocation(location);
                                  setOpenEditDialog(true);
                                }}
                              >
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => {
                                  setLocationToDelete(location.id);
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Rows per page:</span>
                <Select
                  value={limit.toString()}
                  onValueChange={(value) => {
                    setLimit(Number(value));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-[70px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {lastPage}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.min(lastPage, prev + 1))}
                  disabled={currentPage === lastPage}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <AddWorkingAreaDialog
        open={openAddDialog}
        onOpenChange={setOpenAddDialog}
        onSuccess={() => {
          if (token) {
            fetchWorkingAreas();
          }
        }}
      />

      <EditWorkingAreaDialog
        open={openEditDialog}
        onOpenChange={setOpenEditDialog}
        workingArea={selectedLocation}
        onSuccess={() => {
          if (token) {
            fetchWorkingAreas();
          }
        }}
      />

      <ViewWorkingAreaDialog
        open={openViewDialog}
        onOpenChange={setOpenViewDialog}
        workingArea={selectedLocation}
      />

      <AssignEntitiesModal 
        open={isAssignModalOpen} 
        onOpenChange={setIsAssignModalOpen} 
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the working location.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Locations;
