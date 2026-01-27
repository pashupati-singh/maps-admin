import { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X, Edit2, Loader2 } from "lucide-react";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { getCompanyCalendar, upsertCompanyCalendars } from "@/services/graphql";
import { toast } from "@/hooks/use-toast";

interface SelectedDate {
  date: Date;
  reason?: string;
  isAutoSelected: boolean;
}

const NATIONAL_HOLIDAYS = [
  { month: 0, day: 26 }, // Republic Day
  { month: 7, day: 15 }, // Independence Day
  { month: 9, day: 2 },  // Gandhi Jayanti
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getDateKey = (date: Date): string => 
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

const isSameDate = (date1: Date, date2: Date): boolean =>
  date1.getDate() === date2.getDate() &&
  date1.getMonth() === date2.getMonth() &&
  date1.getFullYear() === date2.getFullYear();

const isPastDate = (date: Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);
  return checkDate < today;
};

const formatDateForAPI = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const parseDateFromAPI = (dateStr: string): Date => {
  // Handle ISO format (2025-12-21T00:00:00.000Z or 2025-12-21)
  if (dateStr.includes('T') || (dateStr.includes('-') && dateStr.split('-').length === 3)) {
    const date = new Date(dateStr);
    // Reset time to midnight to avoid timezone issues
    date.setHours(0, 0, 0, 0);
    return date;
  }
  // Handle DD/MM/YYYY format
  const [day, month, year] = dateStr.split('/').map(Number);
  return new Date(year, month - 1, day);
};

const CompanyCalendar = () => {
  useScrollToTop();
  const { token } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDates, setSelectedDates] = useState<Map<string, SelectedDate>>(new Map());
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [editingReason, setEditingReason] = useState("");
  const [editingSidebarDate, setEditingSidebarDate] = useState<string | null>(null);
  const [editingSidebarReason, setEditingSidebarReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Start with loading true to prevent showing auto-selected dates before API call
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [unsavedDates, setUnsavedDates] = useState<Set<string>>(new Set());

  // Load calendar data from API when year changes
  useEffect(() => {
    const loadCalendarData = async () => {
      if (!token) return;
      
      setIsLoading(true);
      const year = currentDate.getFullYear();
      
      try {
        const response = await getCompanyCalendar(token, year);
        
        const newSelectedDates = new Map<string, SelectedDate>();
        // Check if API data exists - handle both array and object structures
        let allDates: any[] = [];
        
        if (Array.isArray(response.data)) {
          // If data is an array, collect all DateWiseCalendar arrays from all months
          response.data.forEach((monthData) => {
            if (monthData?.DateWiseCalendar && Array.isArray(monthData.DateWiseCalendar)) {
              allDates = allDates.concat(monthData.DateWiseCalendar);
            }
          });
        } else if (response.data?.DateWiseCalendar && Array.isArray(response.data.DateWiseCalendar)) {
          // If data is an object with DateWiseCalendar array
          allDates = response.data.DateWiseCalendar;
        }
        
        const hasApiData = response.success && allDates.length > 0;
        
        if (hasApiData) {
          // Map all API data to selectedDates for the current year
          allDates.forEach((item) => {
            try {
              const date = parseDateFromAPI(item.date);
              // Only include dates from the current year
              if (date.getFullYear() === year) {
                const key = getDateKey(date);
                newSelectedDates.set(key, {
                  date,
                  reason: item.reason || undefined,
                  isAutoSelected: false,
                });
              }
            } catch (error) {
              console.error("Error parsing date:", item.date, error);
            }
          });
        } else {
          // Only auto-select Sundays and holidays if no API data exists for this year
          const startDate = new Date(year, 0, 1);
          const endDate = new Date(year, 11, 31);
          for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
            if (date.getDay() === 0) {
              const key = getDateKey(date);
              newSelectedDates.set(key, {
                date: new Date(date),
                isAutoSelected: true,
              });
            }
          }

          NATIONAL_HOLIDAYS.forEach(({ month, day }) => {
            const holiday = new Date(year, month, day);
            const key = getDateKey(holiday);
            newSelectedDates.set(key, {
              date: holiday,
              isAutoSelected: true,
            });
          });
        }
        
        // Update local state with API data or auto-selected dates
        // Clear previous year's data and set new year's data
        setSelectedDates(prev => {
          // Keep dates from other years, completely replace current year's data
          const updatedDates = new Map<string, SelectedDate>();
          
          // First, keep dates from other years
          prev.forEach((value, key) => {
            if (value.date.getFullYear() !== year) {
              updatedDates.set(key, value);
            }
          });
          
          // Then, add new year's data (either from API or auto-selected)
          newSelectedDates.forEach((value, key) => {
            updatedDates.set(key, value);
          });
          
          return updatedDates;
        });
        
        // Reset all editing states when new data is loaded
        setEditingDate(null);
        setEditingReason("");
        setEditingSidebarDate(null);
        setEditingSidebarReason("");
        
        // Reset unsaved changes flag when data is loaded
        setHasUnsavedChanges(false);
        setUnsavedDates(new Set());
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to load calendar data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadCalendarData();
  }, [currentDate.getFullYear(), token]);

  const getDaysInMonth = useCallback((date: Date): (Date | null)[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push(new Date(year, month - 1, prevMonthLastDay - i));
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    const remainingDays = 42 - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      days.push(new Date(year, month + 1, day));
    }

    return days;
  }, []);

  const days = useMemo(() => getDaysInMonth(currentDate), [currentDate, getDaysInMonth]);

  // Filter selected dates for current year only
  const currentYearDates = useMemo(() => {
    return Array.from(selectedDates.values()).filter(
      (d) => d.date.getFullYear() === currentDate.getFullYear()
    ).sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [selectedDates, currentDate]);

  const isToday = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    const today = new Date();
    return isSameDate(date, today);
  }, []);

  const isCurrentMonth = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    return date.getMonth() === currentDate.getMonth();
  }, [currentDate]);

  const isSelected = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    return selectedDates.has(getDateKey(date));
  }, [selectedDates]);

  const isSunday = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    return date.getDay() === 0;
  }, []);

  const isNationalHoliday = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    return NATIONAL_HOLIDAYS.some(({ month, day }) =>
      date.getMonth() === month && date.getDate() === day
    );
  }, []);

  const getSelectedDateInfo = useCallback((date: Date | null): SelectedDate | null => {
    if (!date) return null;
    return selectedDates.get(getDateKey(date)) || null;
  }, [selectedDates]);

  const handleDateClick = useCallback((date: Date | null) => {
    if (!date) return;

    if (!isCurrentMonth(date)) {
      setCurrentDate(new Date(date.getFullYear(), date.getMonth(), 1));
      return;
    }

    // Prevent selection of past dates
    if (isPastDate(date)) {
      toast({
        title: "Cannot select past dates",
        description: "You can only select current or future dates",
        variant: "destructive",
      });
      return;
    }

    const key = getDateKey(date);
    const existing = selectedDates.get(key);

    if (existing) {
      const newSelectedDates = new Map(selectedDates);
      newSelectedDates.delete(key);
      setSelectedDates(newSelectedDates);
      setEditingDate(null);
      setEditingReason("");
      setHasUnsavedChanges(true);
      // Remove from unsaved dates if it was there
      setUnsavedDates(prev => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      // Don't make API call - save locally only
    } else {
      const isAuto = isSunday(date) || isNationalHoliday(date);
      const newSelectedDates = new Map(selectedDates);
      newSelectedDates.set(key, {
        date: new Date(date),
        isAutoSelected: isAuto,
      });
      setSelectedDates(newSelectedDates);
      setHasUnsavedChanges(true);
      // Mark this date as unsaved (yellow) until Save All is clicked
      setUnsavedDates(prev => new Set(prev).add(key));
      // Don't make API call - save locally only
    }
  }, [selectedDates, isCurrentMonth, isSunday, isNationalHoliday]);

  const handleStartEditingReason = useCallback((date: Date, e: React.MouseEvent) => {
    e.stopPropagation();
    const key = getDateKey(date);
    const existing = selectedDates.get(key);
    setEditingDate(key);
    setEditingReason(existing?.reason || "");
  }, [selectedDates]);

  const handleSaveReason = useCallback(async (date: Date, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!editingDate) return;

    // Prevent editing past dates
    if (isPastDate(date)) {
      toast({
        title: "Cannot edit past dates",
        description: "Past dates cannot be modified",
        variant: "destructive",
      });
      return;
    }

    const key = getDateKey(date);
    const existing = selectedDates.get(key);
    if (!existing) return;

    // Update local state only - no API call
    const updatedDate: SelectedDate = {
      ...existing,
      reason: editingReason.trim() || undefined,
    };
    const newSelectedDates = new Map(selectedDates);
    newSelectedDates.set(key, updatedDate);
    setSelectedDates(newSelectedDates);
    setEditingDate(null);
    setEditingReason("");
    setHasUnsavedChanges(true);
    // Mark this date as unsaved (yellow) until Save All is clicked
    setUnsavedDates(prev => new Set(prev).add(key));
  }, [selectedDates, editingDate, editingReason]);

  const handleCancelEditing = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingDate(null);
    setEditingReason("");
  }, []);

  const handleStartEditingSidebarReason = useCallback((date: Date, e: React.MouseEvent) => {
    e.stopPropagation();
    const key = getDateKey(date);
    const existing = selectedDates.get(key);
    setEditingSidebarDate(key);
    setEditingSidebarReason(existing?.reason || "");
  }, [selectedDates]);

  const handleSaveSidebarReason = useCallback(async (date: Date, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    // Prevent editing past dates
    if (isPastDate(date)) {
      toast({
        title: "Cannot edit past dates",
        description: "Past dates cannot be modified",
        variant: "destructive",
      });
      return;
    }
    
    const key = getDateKey(date);
    const existing = selectedDates.get(key);
    if (!existing) return;

    // Update local state only - no API call
    const updatedDate: SelectedDate = {
      ...existing,
      reason: editingSidebarReason.trim() || undefined,
    };
    const newSelectedDates = new Map(selectedDates);
    newSelectedDates.set(key, updatedDate);
    setSelectedDates(newSelectedDates);
    setEditingSidebarDate(null);
    setEditingSidebarReason("");
    setHasUnsavedChanges(true);
    // Mark this date as unsaved (yellow) until Save All is clicked
    setUnsavedDates(prev => new Set(prev).add(key));
  }, [selectedDates, editingSidebarReason]);

  const handleCancelSidebarEditing = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingSidebarDate(null);
    setEditingSidebarReason("");
  }, []);

  const handleSidebarDateClick = useCallback((date: Date) => {
    setCurrentDate(new Date(date.getFullYear(), date.getMonth(), 1));
  }, []);

  const navigateMonth = useCallback((direction: "prev" | "next") => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === "next" ? 1 : -1));
      return newDate;
    });
  }, []);

  const handleRemoveDate = useCallback((date: Date) => {
    // Prevent removing past dates
    if (isPastDate(date)) {
      toast({
        title: "Cannot remove past dates",
        description: "Past dates cannot be removed",
        variant: "destructive",
      });
      return;
    }
    
    const key = getDateKey(date);
    const newSelectedDates = new Map(selectedDates);
    newSelectedDates.delete(key);
    setSelectedDates(newSelectedDates);
    setHasUnsavedChanges(true);
    // Remove from unsaved dates
    setUnsavedDates(prev => {
      const newSet = new Set(prev);
      newSet.delete(key);
      return newSet;
    });
    // Don't make API call - save locally only
  }, [selectedDates]);

  const handleSaveAllDates = useCallback(async () => {
    if (!token) return;
    
    setIsSaving(true);
    const year = currentDate.getFullYear();
    
    // Group dates by month
    const monthDataMap = new Map<string, Map<string, SelectedDate>>();
    
    selectedDates.forEach((selectedDate) => {
      // Only include dates from the current year
      if (selectedDate.date.getFullYear() !== year) return;
      
      // Skip past dates
      if (isPastDate(selectedDate.date)) return;
      
      const month = MONTH_NAMES[selectedDate.date.getMonth()].toLowerCase();
      const monthKey = `${month}-${year}`;
      
      if (!monthDataMap.has(monthKey)) {
        monthDataMap.set(monthKey, new Map());
      }
      monthDataMap.get(monthKey)!.set(getDateKey(selectedDate.date), selectedDate);
    });
    
    // Convert to API format
    const data = Array.from(monthDataMap.entries()).map(([monthKey, monthDates]) => {
      const [month, yearStr] = monthKey.split('-');
      return {
        month,
        year: parseInt(yearStr),
        dateWiseCalendar: Array.from(monthDates.values())
          .map(d => ({
            date: formatDateForAPI(d.date),
            type: "off",
            reason: d.reason || undefined,
          })),
      };
    });
    
    if (data.length === 0) {
      toast({
        title: "No dates to save",
        description: "Please select some dates before saving",
        variant: "destructive",
      });
      setIsSaving(false);
      return;
    }
    
    try {
      const response = await upsertCompanyCalendars(token, data);
      if (response.success) {
        toast({
          title: "Success",
          description: "Calendar data saved successfully",
        });
        // Reset unsaved changes flag after successful save
        setHasUnsavedChanges(false);
        // Clear all unsaved dates (remove yellow highlighting)
        setUnsavedDates(new Set());
      } else {
        throw new Error(response.message || "Failed to save calendar data");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save calendar data",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [token, selectedDates, currentDate]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <CalendarIcon className="h-8 w-8 text-primary" />
            Company Calendar
          </h1>
          <p className="text-muted-foreground mt-2">View and manage company events and schedules</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">
                {MONTH_NAMES[currentDate.getMonth()]} {currentDate.getFullYear()}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigateMonth("prev")}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigateMonth("next")}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 pt-4 px-4 pb-0">
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {DAY_NAMES.map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                {days.map((date, index) => {
                  if (!date) return null;
                  
                  const isCurrentMonthDay = isCurrentMonth(date);
                  const isTodayDate = isToday(date);
                  const isSelectedDate = isSelected(date);
                  const selectedInfo = getSelectedDateInfo(date);
                  const dateKey = getDateKey(date);
                  const isEditing = editingDate === dateKey;
                  const isUnsaved = unsavedDates.has(dateKey);

                  return (
                    <div
                      key={index}
                      className={cn(
                        "min-h-[80px] border border-gray-200 rounded p-1 transition-colors relative",
                        !isCurrentMonthDay && "bg-gray-50 opacity-50",
                        isCurrentMonthDay && !isPastDate(date) && "bg-white hover:bg-gray-50 cursor-pointer",
                        isCurrentMonthDay && isPastDate(date) && "bg-gray-100 opacity-60 cursor-not-allowed",
                        isSelectedDate && !isUnsaved && "bg-blue-50",
                        isSelectedDate && isUnsaved && "bg-yellow-100"
                      )}
                      onClick={() => !isPastDate(date) && handleDateClick(date)}
                    >
                      {isSelectedDate && selectedInfo?.reason && isCurrentMonthDay && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-4 w-4 p-0 absolute top-1 right-1"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleStartEditingReason(date, e);
                          }}
                        >
                          <Edit2 className="h-2.5 w-2.5" />
                        </Button>
                      )}

                      <div className="flex items-center justify-center mb-2">
                        <span
                          className={cn(
                            "text-sm font-medium",
                            isTodayDate && "bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center",
                            !isTodayDate && isCurrentMonthDay && "text-gray-900",
                            !isCurrentMonthDay && "text-gray-400"
                          )}
                        >
                          {date.getDate()}
                        </span>
                      </div>

                      {isSelectedDate && selectedInfo && isCurrentMonthDay && (
                        <div className="mb-1 space-y-1 mt-1" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                          {isEditing ? (
                            <div className="space-y-1">
                              <Input
                                value={editingReason}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value.length <= 30) setEditingReason(value);
                                }}
                                placeholder="Enter reason (max 30 chars)..."
                                className="h-6 text-xs px-1.5 py-0.5 w-full"
                                maxLength={30}
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.stopPropagation();
                                    handleSaveReason(date);
                                  } else if (e.key === 'Escape') {
                                    e.stopPropagation();
                                    handleCancelEditing();
                                  }
                                }}
                              />
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-5 text-xs px-1.5 flex-1"
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    handleSaveReason(date, e);
                                  }}
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-5 text-xs px-1.5 flex-1"
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    handleCancelEditing(e);
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : selectedInfo.reason ? (
                            <div className="flex justify-center">
                              <div className={cn(
                                "text-xs px-1.5 py-0.5 rounded truncate text-center",
                                selectedInfo.isAutoSelected
                                  ? "bg-yellow-200 text-yellow-900 font-medium"
                                  : "bg-green-200 text-green-900 font-medium"
                              )}>
                                {selectedInfo.reason.length > 10
                                  ? `${selectedInfo.reason.substring(0, 10)}...`
                                  : selectedInfo.reason}
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-center">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-5 text-xs px-1 py-0.5"
                                onClick={(e: React.MouseEvent) => handleStartEditingReason(date, e)}
                              >
                                + reason
                              </Button>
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

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Selected Dates</CardTitle>
              <Button
                onClick={handleSaveAllDates}
                disabled={isSaving || !hasUnsavedChanges}
                className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground mb-4">
                  {currentYearDates.length} date{currentYearDates.length !== 1 ? 's' : ''} selected
                </div>
                {currentYearDates.length > 0 ? (
                  <div className="space-y-2 max-h-[600px] overflow-y-auto">
                    {currentYearDates.map((selectedDate) => {
                      const key = getDateKey(selectedDate.date);
                      const isEditing = editingSidebarDate === key;
                      const isUnsaved = unsavedDates.has(key);

                      return (
                        <div
                          key={key}
                          className={cn(
                            "p-3 rounded-lg border flex flex-col gap-2",
                            isUnsaved
                              ? "bg-yellow-100 border-yellow-300"
                              : selectedDate.isAutoSelected
                              ? "bg-yellow-50 border-yellow-200"
                              : "bg-green-50 border-green-200"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div
                              className="flex-1 min-w-0 cursor-pointer"
                              onClick={() => handleSidebarDateClick(selectedDate.date)}
                            >
                              <p className="font-medium text-sm text-foreground hover:underline">
                                {selectedDate.date.toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {selectedDate.isAutoSelected && (
                                <Badge variant="outline" className="text-xs">
                                  Auto Selected
                                </Badge>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 flex-shrink-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveDate(selectedDate.date);
                                }}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                              <Input
                                type="text"
                                value={editingSidebarReason}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value.length <= 30) setEditingSidebarReason(value);
                                }}
                                placeholder="Enter reason (max 30 chars)..."
                                className="h-8 text-xs px-2 py-1"
                                maxLength={30}
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.stopPropagation();
                                    handleSaveSidebarReason(selectedDate.date);
                                  } else if (e.key === 'Escape') {
                                    e.stopPropagation();
                                    handleCancelSidebarEditing();
                                  }
                                }}
                              />
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 text-xs px-2 flex-1"
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    handleSaveSidebarReason(selectedDate.date, e);
                                  }}
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 text-xs px-2 flex-1"
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    handleCancelSidebarEditing(e);
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : selectedDate.reason ? (
                            <div className="flex items-center gap-1">
                              <p className="text-xs text-muted-foreground flex-1">
                                {selectedDate.reason}
                              </p>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0"
                                onClick={(e: React.MouseEvent) => handleStartEditingSidebarReason(selectedDate.date, e)}
                              >
                                <Edit2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 text-xs px-2 w-full"
                              onClick={(e: React.MouseEvent) => handleStartEditingSidebarReason(selectedDate.date, e)}
                            >
                              + reason
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No dates selected</p>
                    <p className="text-xs mt-2">Click on dates to select them</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CompanyCalendar;
