import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Users, Stethoscope, FlaskConical } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { 
  assignEntitiesToWorkingArea,
  getWorkingAreaData,
  WorkingAreaUser,
  WorkingAreaDoctorCompany,
  WorkingAreaChemistCompany
} from "@/services/graphql";

interface AssignEntitiesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AssignEntitiesModal({ open, onOpenChange }: AssignEntitiesModalProps) {
  const { token, workingAreas, assignmentData, setAssignmentData, clearAssignmentData } = useAuth();
  
  const [selectedWorkingAreaId, setSelectedWorkingAreaId] = useState<number | null>(
    assignmentData.workingAreaId
  );
  const [activeTab, setActiveTab] = useState<"users" | "doctors" | "chemists">("users");
  
  // Users state - using WorkingAreaUser format
  const [users, setUsers] = useState<WorkingAreaUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersSearchTerm, setUsersSearchTerm] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  
  // Doctors state - using WorkingAreaDoctorCompany format
  const [doctors, setDoctors] = useState<WorkingAreaDoctorCompany[]>([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [doctorsSearchTerm, setDoctorsSearchTerm] = useState("");
  const [selectedDoctorIds, setSelectedDoctorIds] = useState<number[]>([]);
  
  // Chemists state - using WorkingAreaChemistCompany format
  const [chemists, setChemists] = useState<WorkingAreaChemistCompany[]>([]);
  const [chemistsLoading, setChemistsLoading] = useState(false);
  const [chemistsSearchTerm, setChemistsSearchTerm] = useState("");
  const [selectedChemistIds, setSelectedChemistIds] = useState<number[]>([]);
  
  const [saving, setSaving] = useState(false);

  // Fetch working area data when working area is selected
  useEffect(() => {
    if (selectedWorkingAreaId && token) {
      setUsersLoading(true);
      setDoctorsLoading(true);
      setChemistsLoading(true);
      
      const fetchWorkingAreaData = async (workingAreaId: number) => {
        try {
          const response = await getWorkingAreaData(token, workingAreaId);
          if (response.success && response.data) {
            // Update users, doctors, and chemists from the response
            setUsers(response.data.user || []);
            setDoctors(response.data.doctorCompany || []);
            setChemists(response.data.chemistCompany || []);
            
            // Pre-check items based on isInWorkingArea
            const userIdsToCheck = (response.data.user || [])
              .filter(user => user.isInWorkingArea === true && user.id !== undefined)
              .map(user => user.id!);
            setSelectedUserIds(userIdsToCheck);

            const doctorIdsToCheck = (response.data.doctorCompany || [])
              .filter(doctor => doctor.isInWorkingArea === true && doctor.id !== undefined)
              .map(doctor => doctor.id!);
            setSelectedDoctorIds(doctorIdsToCheck);

            const chemistIdsToCheck = (response.data.chemistCompany || [])
              .filter(chemist => chemist.isInWorkingArea === true && chemist.id !== undefined)
              .map(chemist => chemist.id!);
            setSelectedChemistIds(chemistIdsToCheck);
          } else {
            toast({
              title: "Error",
              description: response.message || "Failed to fetch working area data",
              variant: "destructive",
            });
          }
        } catch (error) {
          toast({
            title: "Error",
            description: "Failed to fetch working area data",
            variant: "destructive",
          });
        } finally {
          setUsersLoading(false);
          setDoctorsLoading(false);
          setChemistsLoading(false);
        }
      };
      fetchWorkingAreaData(selectedWorkingAreaId);
    } else {
      setUsers([]);
      setDoctors([]);
      setChemists([]);
      // Clear selections when no working area is selected
      setSelectedUserIds([]);
      setSelectedDoctorIds([]);
      setSelectedChemistIds([]);
    }
  }, [selectedWorkingAreaId, token]);

  // Sync with context data only on initial open (before working area is selected)
  useEffect(() => {
    if (open && !selectedWorkingAreaId) {
      setSelectedWorkingAreaId(assignmentData.workingAreaId);
    }
  }, [open]);


  const handleUserToggle = (userId: number | undefined) => {
    if (!userId) return;
    setSelectedUserIds(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleDoctorToggle = (doctorId: number | undefined) => {
    if (!doctorId) return;
    setSelectedDoctorIds(prev => 
      prev.includes(doctorId) 
        ? prev.filter(id => id !== doctorId)
        : [...prev, doctorId]
    );
  };

  const handleChemistToggle = (chemistId: number | undefined) => {
    if (!chemistId) return;
    setSelectedChemistIds(prev => 
      prev.includes(chemistId) 
        ? prev.filter(id => id !== chemistId)
        : [...prev, chemistId]
    );
  };

  const handleSave = async () => {
    if (!selectedWorkingAreaId) {
      toast({
        title: "Error",
        description: "Please select a working area",
        variant: "destructive",
      });
      return;
    }

    if (!token) {
      toast({
        title: "Error",
        description: "Authentication required",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const response = await assignEntitiesToWorkingArea(token, {
        workingAreaId: selectedWorkingAreaId,
        userIds: selectedUserIds,
        doctorCompanyIds: selectedDoctorIds,
        chemistCompanyIds: selectedChemistIds,
      });

      if (response.success) {
        toast({
          title: "Success",
          description: response.message || "Entities assigned successfully",
        });
        clearAssignmentData();
        onOpenChange(false);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to assign entities",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleWorkingAreaChange = (value: string) => {
    const areaId = value === "none" ? null : Number(value);
    setSelectedWorkingAreaId(areaId);
    // Update context immediately
    setAssignmentData({
      workingAreaId: areaId,
      userIds: selectedUserIds,
      doctorCompanyIds: selectedDoctorIds,
      chemistCompanyIds: selectedChemistIds,
    });
  };

  // Update context when selections change
  useEffect(() => {
    if (open) {
      setAssignmentData({
        workingAreaId: selectedWorkingAreaId,
        userIds: selectedUserIds,
        doctorCompanyIds: selectedDoctorIds,
        chemistCompanyIds: selectedChemistIds,
      });
    }
  }, [selectedUserIds, selectedDoctorIds, selectedChemistIds, selectedWorkingAreaId, open]);

  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(usersSearchTerm.toLowerCase()) ||
    user.phone.toLowerCase().includes(usersSearchTerm.toLowerCase())
  );

  const filteredDoctors = doctors.filter(doctor =>
    doctor.doctor.name.toLowerCase().includes(doctorsSearchTerm.toLowerCase()) ||
    doctor.email.toLowerCase().includes(doctorsSearchTerm.toLowerCase())
  );

  const filteredChemists = chemists.filter(chemist =>
    chemist.chemist.name.toLowerCase().includes(chemistsSearchTerm.toLowerCase()) ||
    chemist.phone.toLowerCase().includes(chemistsSearchTerm.toLowerCase())
  );

  const totalSelected = selectedUserIds.length + selectedDoctorIds.length + selectedChemistIds.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Entities to Working Area</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Working Area Selector */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Working Area</label>
            <Select 
              value={selectedWorkingAreaId?.toString() || "none"} 
              onValueChange={handleWorkingAreaChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a working area" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {workingAreas?.map((area) => (
                  <SelectItem key={area.id} value={area.id.toString()}>
                    <div className="flex flex-col">
                      <span className="font-bold text-black">{area.workingArea || "N/A"}</span>
                      <span className="text-xs text-gray-500 font-normal">
                        {[area.district, area.city, area.state].filter(Boolean).join(", ") || "No location details"}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Show message if no working area selected */}
          {!selectedWorkingAreaId ? (
            <div className="flex items-center justify-center py-12 text-center">
              <div className="space-y-2">
                <p className="text-lg font-medium text-muted-foreground">Please select a working area first</p>
                <p className="text-sm text-muted-foreground">Select a working area above to view and assign entities</p>
              </div>
            </div>
          ) : (
            /* Tabs - only show when working area is selected */
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "users" | "doctors" | "chemists")}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="users" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Users ({selectedUserIds.length})
                </TabsTrigger>
                <TabsTrigger value="doctors" className="flex items-center gap-2">
                  <Stethoscope className="h-4 w-4" />
                  Doctors ({selectedDoctorIds.length})
                </TabsTrigger>
                <TabsTrigger value="chemists" className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4" />
                  Chemists ({selectedChemistIds.length})
                </TabsTrigger>
              </TabsList>

              {/* Users Tab */}
              <TabsContent value="users" className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={usersSearchTerm}
                    onChange={(e) => setUsersSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="border rounded-md max-h-[400px] overflow-y-auto">
                  {usersLoading ? (
                    <div className="p-8 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">No users found</div>
                  ) : (
                    <div className="divide-y">
                      {filteredUsers.map((user, index) => (
                        <div key={user.id || `user-${index}`} className="flex items-center space-x-3 p-3 hover:bg-muted/50">
                          <Checkbox
                            checked={user.id ? selectedUserIds.includes(user.id) : false}
                            onCheckedChange={() => handleUserToggle(user.id)}
                            disabled={!user.id}
                          />
                          <div className="flex-1">
                            <p className="font-medium">{user.name || "N/A"}</p>
                            <p className="text-sm text-muted-foreground">{user.phone}</p>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">{user.role}</Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Doctors Tab */}
              <TabsContent value="doctors" className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search doctors..."
                    value={doctorsSearchTerm}
                    onChange={(e) => setDoctorsSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="border rounded-md max-h-[400px] overflow-y-auto">
                  {doctorsLoading ? (
                    <div className="p-8 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                    </div>
                  ) : filteredDoctors.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">No doctors found</div>
                  ) : (
                    <div className="divide-y">
                      {filteredDoctors.map((doctor, index) => (
                        <div key={doctor.id || `doctor-${index}`} className="flex items-center space-x-3 p-3 hover:bg-muted/50">
                          <Checkbox
                            checked={doctor.id ? selectedDoctorIds.includes(doctor.id) : false}
                            onCheckedChange={() => handleDoctorToggle(doctor.id)}
                            disabled={!doctor.id}
                          />
                          <div className="flex-1">
                            <p className="font-medium">{doctor.doctor.name}</p>
                            <p className="text-sm text-muted-foreground">{doctor.email}</p>
                            <div className="flex gap-2 mt-1">
                              {doctor.doctor.titles.map((title, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">{title}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Chemists Tab */}
              <TabsContent value="chemists" className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search chemists..."
                    value={chemistsSearchTerm}
                    onChange={(e) => setChemistsSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="border rounded-md max-h-[400px] overflow-y-auto">
                  {chemistsLoading ? (
                    <div className="p-8 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                    </div>
                  ) : filteredChemists.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">No chemists found</div>
                  ) : (
                    <div className="divide-y">
                      {filteredChemists.map((chemist, index) => (
                        <div key={chemist.id || `chemist-${index}`} className="flex items-center space-x-3 p-3 hover:bg-muted/50">
                          <Checkbox
                            checked={chemist.id ? selectedChemistIds.includes(chemist.id) : false}
                            onCheckedChange={() => handleChemistToggle(chemist.id)}
                            disabled={!chemist.id}
                          />
                          <div className="flex-1">
                            <p className="font-medium">{chemist.chemist.name}</p>
                            <p className="text-sm text-muted-foreground">{chemist.phone}</p>
                            <div className="flex gap-2 mt-1">
                              {chemist.chemist.titles.map((title, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">{title}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}

          {/* Summary and Save Button */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              <p>Selected: <span className="font-semibold text-foreground">{totalSelected}</span> entities</p>
              <p className="text-xs">
                Users: {selectedUserIds.length} | Doctors: {selectedDoctorIds.length} | Chemists: {selectedChemistIds.length}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving || !selectedWorkingAreaId}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

