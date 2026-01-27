import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import AddDoctorDialog from "@/components/forms/AddDoctorDialog";
import EditDoctorDialog from "@/components/forms/EditDoctorDialog";
import ViewDoctorDialog from "@/components/forms/ViewDoctorDialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Stethoscope, 
  Search, 
  Plus,
  Eye,
  Edit,
  Trash2,
  Loader2,
  RotateCcw
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import { getDoctors, DoctorListItem, Doctor } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";
import { useDebounce } from "@/hooks/useDebounce";

export default function Doctors() {
  useScrollToTop();
  const { token, workingAreas, fetchWorkingAreas } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [workingAreaFilter, setWorkingAreaFilter] = useState<string>("all");
  const [doctors, setDoctors] = useState<DoctorListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [lastPage, setLastPage] = useState(1);

  const fetchDoctors = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    try {
      const search = debouncedSearchTerm.trim() || undefined;
      const workingAreaId = workingAreaFilter !== "all" ? Number(workingAreaFilter) : undefined;
      
      const response = await getDoctors(token, currentPage, limit, search, workingAreaId);
      
      if (response.success && response.data) {
        setDoctors(response.data);
        setLastPage(response.lastPage || 1);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to fetch doctors",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch doctors",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, currentPage, limit, debouncedSearchTerm, workingAreaFilter]);

  useEffect(() => {
    setCurrentPage(1); // Reset to first page when filters change
  }, [debouncedSearchTerm, workingAreaFilter]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  // Check and fetch working areas if not present
  useEffect(() => {
    if (token && !workingAreas) {
      fetchWorkingAreas();
    }
  }, [token, workingAreas, fetchWorkingAreas]);

  const handleAddDoctor = () => {
    setIsAddDialogOpen(true);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setWorkingAreaFilter("all");
  };

  const handleDoctorAdded = (doctor: Doctor) => {
    fetchDoctors();
  };

  const handleDoctorUpdated = (doctor: Doctor) => {
    fetchDoctors();
  };

  const handleViewDoctor = (doctorId: number) => {
    setSelectedDoctorId(doctorId);
    setIsViewDialogOpen(true);
  };

  const handleEditDoctor = (doctorId: number) => {
    setSelectedDoctorId(doctorId);
    setIsEditDialogOpen(true);
  };

  const handleDeleteDoctor = (doctorId: number) => {
    toast({
      title: "Delete Doctor",
      description: "Delete functionality will be implemented soon",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "INACTIVE": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "BLOCKED": return "bg-red-500/10 text-red-500 border-red-500/20";
      default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Stethoscope className="h-8 w-8 text-primary" />
            Doctors Management
          </h1>
          <p className="text-muted-foreground mt-2">Manage doctor profiles and information</p>
        </div>
        <Button onClick={handleAddDoctor} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Add Doctor
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Doctors</p>
                <p className="text-2xl font-bold text-foreground">{doctors.length}</p>
              </div>
              <Stethoscope className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-500">
                  {doctors.filter(d => d.doctor.status === "ACTIVE").length}
                </p>
              </div>
              <Stethoscope className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {doctors.filter(d => d.doctor.status === "INACTIVE").length}
                </p>
              </div>
              <Stethoscope className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Blocked</p>
                <p className="text-2xl font-bold text-red-500">
                  {doctors.filter(d => d.doctor.status === "BLOCKED").length}
                </p>
              </div>
              <Stethoscope className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Doctors List */}
      <Card>
        <CardHeader>
          <CardTitle>Doctors Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={workingAreaFilter} onValueChange={setWorkingAreaFilter}>
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="Filter by working area" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Working Areas</SelectItem>
                {workingAreas?.map((area) => (
                  <SelectItem key={area.id} value={area.id.toString()} className="py-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-black leading-tight">{area.workingArea || "N/A"}</span>
                      <span className="text-xs text-gray-500 font-normal leading-tight">
                        {[area.district, area.city, area.state].filter(Boolean).join(", ") || "No location details"}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              variant="outline" 
              onClick={handleResetFilters}
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Doctors Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>DOB</TableHead>
                      <TableHead>Anniversary</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {doctors.length > 0 ? (
                      doctors.map((doctorItem) => (
                        <TableRow key={doctorItem.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-foreground">{doctorItem.doctor.name}</p>
                              <div className="flex gap-1 mt-1 flex-wrap">
                                {doctorItem.doctor.titles.map((title, idx) => (
                                  <Badge key={idx} variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-xs">
                                    {title}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{doctorItem.email}</TableCell>
                          <TableCell className="text-muted-foreground">{doctorItem.phone}</TableCell>
                          <TableCell className="text-muted-foreground">{doctorItem.dob || "-"}</TableCell>
                          <TableCell className="text-muted-foreground">{doctorItem.anniversary || "-"}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {doctorItem.doctor.address ? (
                              <div className="max-w-[200px]">
                                <p className="truncate">{doctorItem.doctor.address.address}</p>
                                <p className="text-xs">{doctorItem.doctor.address.city}</p>
                              </div>
                            ) : "-"}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor(doctorItem.doctor.status)}>
                              {doctorItem.doctor.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Edit className="h-4 w-4 mr-2" />
                                  Actions
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleViewDoctor(doctorItem.id)}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleEditDoctor(doctorItem.id)}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteDoctor(doctorItem.id)}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                          No doctors found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {lastPage > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Rows per page:</span>
                    <Select value={limit.toString()} onValueChange={(value) => {
                      setLimit(Number(value));
                      setCurrentPage(1);
                    }}>
                      <SelectTrigger className="w-[70px] h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      Page {currentPage} of {lastPage}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(lastPage, prev + 1))}
                      disabled={currentPage === lastPage}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <AddDoctorDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen}
        onDoctorAdded={handleDoctorAdded}
      />
      <EditDoctorDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        doctorId={selectedDoctorId}
        onDoctorUpdated={handleDoctorUpdated}
      />
      <ViewDoctorDialog
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        doctorId={selectedDoctorId}
      />
    </div>
  );
}
