import { useState, useEffect, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar as CalendarIcon, X, Stethoscope, FlaskConical, User as UserIcon, MapPin } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getDailyPlansByCompanyId, getDailyPlanById, DailyPlan, DailyPlanCompanyFilter, DailyPlanDetail } from "@/services/graphql";
import { getUsers, User } from "@/services/graphql";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useScrollToTop } from "@/hooks/useScrollToTop";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function DailyPlans() {
  useScrollToTop();
  const { token, workingAreas } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedMemberId, setSelectedMemberId] = useState<string>("all");
  const [selectedWorkingAreaId, setSelectedWorkingAreaId] = useState<string>("all");
  const [dailyPlans, setDailyPlans] = useState<DailyPlan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDateForDetails, setSelectedDateForDetails] = useState<Date | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<DailyPlan | null>(null);
  const [selectedPlanDetail, setSelectedPlanDetail] = useState<DailyPlanDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!token) return;
      try {
        const response = await getUsers(token, 1, 1000);
        if (response.success && response.data) {
          setUsers(response.data);
        }
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };
    fetchUsers();
  }, [token]);
  const fetchDailyPlans = useCallback(async () => {
    if (!token) return;
    
    setIsLoading(true);
    try {
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const formatDate = (date: Date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
      };

      const filter: DailyPlanCompanyFilter = {
        startDate: formatDate(startOfMonth),
        endDate: formatDate(endOfMonth),
      };

      if (selectedMemberId !== "all") {
        const selectedUser = users.find(u => u.id.toString() === selectedMemberId);
        if (selectedUser) {
          filter.memberId = selectedUser.id;
          filter.memberRole = selectedUser.role;
        }
      }

      if (selectedWorkingAreaId !== "all") {
        filter.workingAreaId = Number(selectedWorkingAreaId);
      }

      const response = await getDailyPlansByCompanyId(token, filter);
      if (response.success && response.data) {
        setDailyPlans(response.data);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to fetch daily plans",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch daily plans",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, currentDate, selectedMemberId, selectedWorkingAreaId, users]);

  useEffect(() => {
    fetchDailyPlans();
  }, [fetchDailyPlans]);

  const getDaysInMonth = useCallback((date: Date): (Date | null)[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    // Add days from previous month to fill the first week
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const prevMonthLastDay = new Date(prevYear, prevMonth + 1, 0).getDate();
    
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push(new Date(prevYear, prevMonth, prevMonthLastDay - i));
    }
    
    // Add all days of the current month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    // Add days from next month to complete the last week (only fill to end of week)
    const totalCellsUsed = days.length;
    const remainingCells = totalCellsUsed % 7;
    const cellsToAdd = remainingCells === 0 ? 0 : 7 - remainingCells;
    
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    
    for (let day = 1; day <= cellsToAdd; day++) {
      days.push(new Date(nextYear, nextMonth, day));
    }
    
    return days;
  }, []);

  const days = useMemo(() => getDaysInMonth(currentDate), [currentDate, getDaysInMonth]);

  const getPlansForDate = useCallback((date: Date): DailyPlan[] => {
    if (!date) return [];
    return dailyPlans.filter(plan => {
      // planDate is an ISO date string (e.g., "2025-12-17T00:00:00.000Z"), convert to Date
      const planDate = new Date(plan.planDate);
      // Compare dates (ignore time)
      return planDate.getFullYear() === date.getFullYear() &&
             planDate.getMonth() === date.getMonth() &&
             planDate.getDate() === date.getDate();
    });
  }, [dailyPlans]);


  const getEventColor = useCallback((plan: DailyPlan): string => {
    if (plan.isRejected) return "bg-red-100 text-red-800 border-red-200";
    if (plan.isApproved) return "bg-blue-100 text-blue-800 border-blue-200";
    if (plan.workTogether) return "bg-purple-100 text-purple-800 border-purple-200";
    return "bg-green-100 text-green-800 border-green-200";
  }, []);

  const getStatusColor = useCallback((status: string): { bg: string; button: string } => {
    switch (status.toLowerCase()) {
      case "pending":
        return { bg: "bg-yellow-50", button: "bg-orange-500 text-white" };
      case "completed":
        return { bg: "bg-green-50", button: "bg-green-500 text-white" };
      case "failed":
        return { bg: "bg-red-50", button: "bg-red-500 text-white" };
      case "missed":
        return { bg: "bg-red-50", button: "bg-red-500 text-white" };
      default:
        return { bg: "bg-gray-50", button: "bg-gray-500 text-white" };
    }
  }, []);

  const handlePlanClick = useCallback(async (plan: DailyPlan) => {
    if (!token || !plan.id) return;
    
    setSelectedPlan(plan);
    setIsDetailModalOpen(true);
    setIsLoadingDetail(true);
    setSelectedPlanDetail(null);
    
    try {
      const response = await getDailyPlanById(token, plan.id);
      if (response.success && response.data) {
        setSelectedPlanDetail(response.data);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to fetch plan details",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch plan details",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDetail(false);
    }
  }, [token]);


  return (
    <div className="p-3 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4 md:mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2 md:gap-3">
            <CalendarIcon className="h-6 w-6 md:h-8 md:w-8 text-primary" />
            Daily Plans
          </h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1 md:mt-2">View and manage daily plans and schedules</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 md:gap-1">
        <div className="lg:col-span-3 space-y-1 order-2 lg:order-1">
          <Card className="h-[200px] md:h-[calc(50vh-1rem)] flex flex-col">
            <CardHeader className="flex-shrink-0 p-3 md:p-6">
              <CardTitle className="text-sm md:text-base">Member</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden flex flex-col">
              <div className="overflow-y-auto flex-1">
                <div
                  onClick={() => setSelectedMemberId("all")}
                  className={cn(
                    "p-2 rounded-md cursor-pointer mb-1 transition-colors border border-gray-200",
                    selectedMemberId === "all"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-accent"
                  )}
                >
                  <div className="text-sm font-medium">All Members</div>
                </div>
                {users.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => setSelectedMemberId(user.id.toString())}
                    className={cn(
                      "p-2 rounded-md cursor-pointer mb-1 transition-colors border border-gray-200",
                      selectedMemberId === user.id.toString()
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-accent"
                    )}
                  >
                    <div className="text-sm font-medium">{user.name || user.email}</div>
                    <div className={cn(
                      "text-xs",
                      selectedMemberId === user.id.toString()
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    )}>
                      {user.role}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Working Area Filter - Second Half */}
          <Card className="h-[200px] md:h-[calc(50vh-3rem)] flex flex-col">
            <CardHeader className="flex-shrink-0 p-3 md:p-6">
              <CardTitle className="text-sm md:text-base">Working Area</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden flex flex-col">
              <div className="overflow-y-auto flex-1">
                <div
                  onClick={() => setSelectedWorkingAreaId("all")}
                  className={cn(
                    "p-2 rounded-md cursor-pointer mb-1 transition-colors border border-gray-200",
                    selectedWorkingAreaId === "all"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-accent"
                  )}
                >
                  <div className="text-sm font-medium">All Working Areas</div>
                </div>
                {workingAreas?.map((area) => (
                  <div
                    key={area.id}
                    onClick={() => setSelectedWorkingAreaId(area.id.toString())}
                    className={cn(
                      "p-2 rounded-md cursor-pointer mb-1 transition-colors border border-gray-200",
                      selectedWorkingAreaId === area.id.toString()
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-accent"
                    )}
                  >
                    <div className="text-sm font-medium">{area.workingArea || "N/A"}</div>
                    <div className={cn(
                      "text-xs",
                      selectedWorkingAreaId === area.id.toString()
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    )}>
                      {[area.district, area.city, area.state].filter(Boolean).join(", ") || "No location details"}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Calendar - Center */}
        <div className={cn(
          "transition-all order-1 lg:order-2",
          selectedDateForDetails 
            ? "lg:col-span-6 col-span-1" 
            : "lg:col-span-9 col-span-1"
        )}>
          {/* Calendar Header */}
          <Card>
        <CardHeader className="p-3 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg md:text-2xl">
                {MONTH_NAMES[currentDate.getMonth()]}, {currentDate.getFullYear()}
              </CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-10 md:py-20">
              <div className="text-sm md:text-base text-muted-foreground">Loading...</div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 pt-2 md:pt-4 px-2 md:px-4 pb-2 md:pb-4">
              <div className="grid grid-cols-7 gap-0.5 md:gap-1 mb-1 md:mb-2">
                {DAY_NAMES.map(day => (
                  <div key={day} className="text-center text-xs md:text-sm font-medium text-gray-600 py-1 md:py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-0.5 md:gap-1">
                {days.map((date, index) => {
                  if (!date) {
                    return <div key={index} className="min-h-[80px] md:min-h-[150px]" />;
                  }

                  const plansForDate = getPlansForDate(date);
                  const isToday = date.toDateString() === new Date().toDateString();
                  const isCurrentMonth = date.getMonth() === currentDate.getMonth();

                  return (
                    <div
                      key={index}
                      onClick={() => {
                        if (isCurrentMonth && plansForDate.length > 0) {
                          setSelectedDateForDetails(date);
                        }
                      }}
                      className={cn(
                        "min-h-[80px] md:min-h-[150px] border border-gray-200 rounded p-1 md:p-2 transition-colors",
                        !isCurrentMonth && "bg-gray-50 opacity-50 pointer-events-none cursor-not-allowed",
                        isCurrentMonth && plansForDate.length > 0 && "bg-white cursor-pointer hover:bg-gray-50",
                        isCurrentMonth && plansForDate.length === 0 && "bg-white",
                        isToday && "ring-1 md:ring-2 ring-blue-500"
                      )}
                    >
                      <div className={cn(
                        "text-xs md:text-sm font-medium mb-0.5 md:mb-1",
                        isToday && "text-blue-600 font-bold",
                        !isCurrentMonth && "text-gray-400"
                      )}>
                        {date.getDate()}
                      </div>
                      {isCurrentMonth && (
                        <div className="space-y-0.5 md:space-y-1">
                          {plansForDate.slice(0, 2).map((plan, planIndex) => {
                            const displayName = plan.createdBy === "ABM" && plan.abm 
                              ? plan.abm.name 
                              : plan.mr?.name || 'N/A';
                            const displayRole = plan.createdBy === "ABM" && plan.abm 
                              ? plan.abm.role 
                              : plan.mr?.role || 'N/A';
                            return (
                              <div
                                key={planIndex}
                                className={cn(
                                  "text-[10px] md:text-xs px-1 md:px-1.5 py-0.5 rounded truncate border mt-0.5 md:mt-1",
                                  getEventColor(plan)
                                )}
                                title={`${displayName} (${displayRole}) - ${plan?.notes || 'No notes'}`}
                              >
                                {displayName}
                              </div>
                            );
                          })}
                          {plansForDate.length > 2 && (
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDateForDetails(date);
                              }}
                              className="text-[10px] md:text-xs text-blue-600 hover:text-blue-800 cursor-pointer px-1 font-medium"
                            >
                              +{plansForDate.length - 2} More
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
          </Card>
        </div>

        {/* Details Sidebar - Right Side */}
        {selectedDateForDetails && (
          <div className="lg:col-span-3 col-span-1 order-3">
            <Card className="h-[400px] md:h-[500px] lg:h-[calc(100vh-12rem)] flex flex-col">
              <CardHeader className="flex-shrink-0 p-3 md:p-6">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm md:text-base">
                    {selectedDateForDetails.toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 md:h-8 md:w-8"
                    onClick={() => setSelectedDateForDetails(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden flex flex-col">
                <div className="overflow-y-auto flex-1">
                  {(() => {
                    const plansForSelectedDate = getPlansForDate(selectedDateForDetails);
                    if (plansForSelectedDate.length === 0) {
                      return (
                        <div className="text-center py-8 text-muted-foreground">
                          <p>No plans for this date</p>
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-2">
                        {plansForSelectedDate.map((plan, index) => (
                          <div
                            key={index}
                            onClick={() => handlePlanClick(plan)}
                            className={cn(
                              "p-3 rounded-lg border cursor-pointer transition-all hover:shadow-sm",
                              getEventColor(plan)
                            )}
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  {(() => {
                                    const isCreatedByABM = plan.createdBy === "ABM";
                                    const displayMember = isCreatedByABM && plan.abm ? plan.abm : plan.mr;
                                    const otherMember = isCreatedByABM ? plan.mr : plan.abm;
                                    return (
                                      <>
                                        <div className="font-medium text-sm">
                                          {displayMember?.name || 'N/A'}
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                          Role: {displayMember?.role || 'N/A'}
                                        </div>
                                        {otherMember && (
                                          <div className="text-xs text-muted-foreground mt-1">
                                            {isCreatedByABM ? 'MR' : 'ABM'}: {otherMember.name || 'N/A'}
                                          </div>
                                        )}
                                        {plan.workTogether && plan.isWorkTogetherConfirmed && (
                                          <div className="text-xs text-purple-700 font-medium mt-1">
                                            MR working with ABM
                                          </div>
                                        )}
                                      </>
                                    );
                                  })()}
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  {plan.isApproved && (
                                    <Badge variant="outline" className="text-xs bg-green-100 text-green-800">
                                      Approved
                                    </Badge>
                                  )}
                                  {plan.isRejected && (
                                    <Badge variant="outline" className="text-xs bg-red-100 text-red-800">
                                      Rejected
                                    </Badge>
                                  )}
                                  {plan.workTogether && plan.isWorkTogetherConfirmed && (
                                    <Badge variant="outline" className="text-xs bg-purple-100 text-purple-800">
                                      Work Together
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              {plan?.notes && (
                                <div className="text-sm mt-2 p-2 bg-white/50 rounded">
                                  <span className="font-medium">Notes: </span>
                                  {plan.notes}
                                </div>
                              )}
                              {plan?.WorkingArea && (
                                <div className="text-xs text-muted-foreground mt-2">
                                  <span className="font-medium">Location: </span>
                                  {plan.WorkingArea.workingArea}, {plan.WorkingArea.district}, {plan.WorkingArea.city}, {plan.WorkingArea.state}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

      {/* Plan Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-[95vw] md:max-w-4xl max-h-[90vh] overflow-y-auto p-4 md:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg md:text-xl font-semibold">
              Plan Details
            </DialogTitle>
          </DialogHeader>
          
          {isLoadingDetail ? (
            <div className="flex items-center justify-center py-8 md:py-12">
              <div className="text-sm text-muted-foreground">Loading plan details...</div>
            </div>
          ) : selectedPlan && selectedPlanDetail ? (
            <div className="space-y-3 md:space-y-4 mt-2 md:mt-4">
              {/* MR/ABM Header Section */}
              {(() => {
                const isCreatedByABM = selectedPlan.createdBy === "ABM";
                const displayMember = isCreatedByABM && selectedPlan.abm ? selectedPlan.abm : selectedPlan.mr;
                const memberId = displayMember?.phone || displayMember?.name || "N/A";
                return (
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pb-3 border-b">
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="p-1.5 md:p-2 bg-gray-100 rounded-full">
                        <UserIcon className="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-sm md:text-base text-foreground">
                          {displayMember?.name || 'N/A'}
                        </div>
                        <div className="text-xs md:text-sm text-muted-foreground">
                          {displayMember?.role || 'N/A'} • {memberId}
                        </div>
                      </div>
                    </div>
                    {selectedPlanDetail.WorkingArea && (
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="p-1.5 md:p-2 bg-gray-100 rounded-full">
                          <MapPin className="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
                        </div>
                        <div className="text-left sm:text-right">
                          <div className="font-semibold text-sm md:text-base text-foreground">
                            {selectedPlanDetail.WorkingArea.workingArea}
                          </div>
                          <div className="text-xs md:text-sm text-muted-foreground">
                            {selectedPlanDetail.WorkingArea.district}, {selectedPlanDetail.WorkingArea.city}, {selectedPlanDetail.WorkingArea.state}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Summary Section */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-4 p-2 md:p-3 bg-gray-50 rounded-lg border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {selectedPlanDetail.doctors?.length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Total Doctors</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {selectedPlanDetail.chemists?.length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Total Chemists</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {(selectedPlanDetail.doctors?.filter(d => d.status.toLowerCase() === 'completed').length || 0) + (selectedPlanDetail.chemists?.filter(c => c.status.toLowerCase() === 'completed').length || 0)}
                  </div>
                  <div className="text-xs text-green-600 mt-1">Complete Calls</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {(selectedPlanDetail.doctors?.filter(d => d.status.toLowerCase() === 'missed').length || 0) + (selectedPlanDetail.chemists?.filter(c => c.status.toLowerCase() === 'missed').length || 0)}
                  </div>
                  <div className="text-xs text-red-600 mt-1">Missed Calls</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {(selectedPlanDetail.doctors?.filter(d => d.status.toLowerCase() === 'pending').length || 0) + (selectedPlanDetail.chemists?.filter(c => c.status.toLowerCase() === 'pending').length || 0)}
                  </div>
                  <div className="text-xs text-orange-600 mt-1">Pending DCR</div>
                </div>
              </div>

              {/* Doctors Section */}
              {selectedPlanDetail.doctors && selectedPlanDetail.doctors.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Stethoscope className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-base font-semibold text-foreground">
                      Doctors ({selectedPlanDetail.doctors.length})
                    </h3>
                  </div>
                  <div className="space-y-1.5">
                    {selectedPlanDetail.doctors.map((doctor, index) => {
                      const statusColors = getStatusColor(doctor.status);
                      return (
                        <div
                          key={index}
                          className={cn(
                            "rounded-lg p-3 border transition-colors",
                            statusColors.bg
                          )}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <div className="font-semibold text-sm text-foreground">
                                  {doctor.DoctorCompany.doctor.name}
                                </div>
                                {doctor.DoctorCompany.doctor.titles && doctor.DoctorCompany.doctor.titles.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {doctor.DoctorCompany.doctor.titles.map((title, idx) => (
                                      <Badge key={idx} variant="outline" className="text-xs font-normal bg-white px-1.5 py-0">
                                        {title}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5">
                                {doctor.DoctorCompany.email}
                              </div>
                            </div>
                            <Button
                              size="sm"
                              className={cn("font-medium text-xs px-3 py-1.5 shrink-0", statusColors.button)}
                              disabled
                            >
                              {doctor.status.charAt(0).toUpperCase() + doctor.status.slice(1)}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Chemists Section */}
              {selectedPlanDetail.chemists && selectedPlanDetail.chemists.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <FlaskConical className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-base font-semibold text-foreground">
                      Chemists ({selectedPlanDetail.chemists.length})
                    </h3>
                  </div>
                  <div className="space-y-1.5">
                    {selectedPlanDetail.chemists.map((chemist, index) => {
                      const statusColors = getStatusColor(chemist.status);
                      return (
                        <div
                          key={index}
                          className={cn(
                            "rounded-lg p-3 border transition-colors",
                            statusColors.bg
                          )}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm text-foreground">
                                {chemist.ChemistCompany.chemist.name}
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5 space-y-0.5">
                                <div>{chemist.ChemistCompany.email}</div>
                                {chemist.ChemistCompany.phone && (
                                  <div>{chemist.ChemistCompany.phone}</div>
                                )}
                              </div>
                            </div>
                            <Button
                              size="sm"
                              className={cn("font-medium text-xs px-3 py-1.5 shrink-0", statusColors.button)}
                              disabled
                            >
                              {chemist.status.charAt(0).toUpperCase() + chemist.status.slice(1)}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {(!selectedPlanDetail.doctors || selectedPlanDetail.doctors.length === 0) && 
               (!selectedPlanDetail.chemists || selectedPlanDetail.chemists.length === 0) && (
                <div className="text-center py-8 text-sm text-muted-foreground border rounded-lg">
                  <p>No doctors or chemists assigned to this plan</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-sm text-muted-foreground">
              <p>No plan details available</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
    </div>
  );
}

