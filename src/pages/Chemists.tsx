import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Users, UserCheck, UserX, ShieldAlert, Eye, Pencil, Trash2, Edit, RotateCcw } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { getChemists, ChemistListItem } from "@/services/graphql";
import { useAuth } from "@/contexts/AuthContext";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useDebounce } from "@/hooks/useDebounce";
import AddChemistDialog from "@/components/forms/AddChemistDialog";
import ViewChemistDialog from "@/components/forms/ViewChemistDialog";
import EditChemistDialog from "@/components/forms/EditChemistDialog";

const Chemists = () => {
  useScrollToTop();
  const { token, workingAreas, fetchWorkingAreas } = useAuth();
  const [chemists, setChemists] = useState<ChemistListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const [workingAreaFilter, setWorkingAreaFilter] = useState<string>("all");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedChemistId, setSelectedChemistId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  const [isLoading, setIsLoading] = useState(false);

  const fetchChemists = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    try {
      const search = debouncedSearchQuery.trim() || undefined;
      const workingAreaId = workingAreaFilter !== "all" ? Number(workingAreaFilter) : undefined;
      
      const response = await getChemists(token, currentPage, limit, search, workingAreaId);
      
      if (response.success && response.data) {
        setChemists(response.data);
        setTotalPages(response.lastPage || 1);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to fetch chemists",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch chemists",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, currentPage, limit, debouncedSearchQuery, workingAreaFilter]);

  useEffect(() => {
    setCurrentPage(1); // Reset to first page when filters change
  }, [debouncedSearchQuery, workingAreaFilter]);

  useEffect(() => {
    fetchChemists();
  }, [fetchChemists]);

  // Check and fetch working areas if not present
  useEffect(() => {
    if (token && !workingAreas) {
      fetchWorkingAreas();
    }
  }, [token, workingAreas, fetchWorkingAreas]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setWorkingAreaFilter("all");
  };

  const stats = {
    total: chemists.length,
    active: chemists.filter(item => item.chemist.status === "ACTIVE").length,
    inactive: chemists.filter(item => item.chemist.status === "INACTIVE").length,
    blocked: chemists.filter(item => item.chemist.status === "BLOCKED").length,
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "INACTIVE":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "BLOCKED":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Chemist Management</h1>
          <p className="text-muted-foreground mt-1">Manage and monitor all chemists</p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Chemist
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Chemists</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <UserCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inactive</CardTitle>
            <UserX className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inactive}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked</CardTitle>
            <ShieldAlert className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.blocked}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chemists Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>DOB</TableHead>
                  <TableHead>Anniversary</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : chemists.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No chemists found
                    </TableCell>
                  </TableRow>
                ) : (
                  chemists.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.chemist.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {item.chemist.titles.join(", ")}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{item.email}</TableCell>
                      <TableCell>{item.phone}</TableCell>
                      <TableCell>{item.dob || "N/A"}</TableCell>
                      <TableCell>{item.anniversary || "N/A"}</TableCell>
                      <TableCell>{item.approxTarget || "N/A"}</TableCell>
                      <TableCell>
                        {item.chemist.address ? `${item.chemist.address.address}, ${item.chemist.address.city}` : "N/A"}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={getStatusColor(item.chemist.status)}
                        >
                          {item.chemist.status}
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
                            <DropdownMenuItem onClick={() => {
                              setSelectedChemistId(item.id);
                              setViewDialogOpen(true);
                            }}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              setSelectedChemistId(item.id);
                              setEditDialogOpen(true);
                            }}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => console.log("Delete", item.id)}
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
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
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
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <AddChemistDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onChemistAdded={fetchChemists}
      />

      <ViewChemistDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        chemistId={selectedChemistId}
      />

      <EditChemistDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        chemistId={selectedChemistId}
        onChemistUpdated={fetchChemists}
      />
    </div>
  );
};

export default Chemists;
