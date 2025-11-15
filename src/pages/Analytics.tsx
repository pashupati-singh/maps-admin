import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format, addDays, addMonths, subDays, subMonths } from "date-fns";
import { useScrollToTop } from "@/hooks/useScrollToTop";

type ViewMode = "daily" | "weekly" | "monthly" | "quarterly" | "halfYearly" | "yearly";

const salesByCategory = [
  { name: "Product A", value: 122665, color: "hsl(var(--chart-1))" },
  { name: "Product B", value: 32000, color: "hsl(var(--chart-2))" },
  { name: "Product C", value: 23319, color: "hsl(var(--chart-3))" },
  { name: "Product D", value: 19436, color: "hsl(var(--chart-4))" },
  { name: "Product E", value: 9775, color: "hsl(var(--chart-5))" },
];

const topPerformers = [
  { name: "Dr. Rajesh Kumar", type: "Doctor", sales: 122665, percentage: 53.37 },
  { name: "Dr. Priya Sharma", type: "Doctor", sales: 32000, percentage: 13.92 },
  { name: "Chemist Apollo", type: "Chemist", sales: 23319, percentage: 10.15 },
  { name: "Dr. Amit Patel", type: "Doctor", sales: 19436, percentage: 8.46 },
  { name: "Chemist MedPlus", type: "Chemist", sales: 9775, percentage: 4.25 },
];

const generateLineData = (date: Date, mode: ViewMode) => {
  const data = [];
  const points = 30;
  
  for (let i = 0; i < points; i++) {
    data.push({
      date: format(addDays(date, i), "MMM dd"),
      sales: Math.floor(Math.random() * 50000) + 10000,
    });
  }
  
  return data;
};

export default function Analytics() {
  useScrollToTop();
  const [showLineChart, setShowLineChart] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("monthly");
  const [showDisplayOptions, setShowDisplayOptions] = useState(false);
  
  const lineData = generateLineData(currentDate, viewMode);
  
  const totalSales = salesByCategory.reduce((sum, item) => sum + item.value, 0);

  const handleNavigate = (direction: "prev" | "next") => {
    const amount = direction === "next" ? 1 : -1;
    
    switch (viewMode) {
      case "daily":
        setCurrentDate(direction === "next" ? addDays(currentDate, 1) : subDays(currentDate, 1));
        break;
      case "monthly":
        setCurrentDate(direction === "next" ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
        break;
      case "quarterly":
        setCurrentDate(direction === "next" ? addMonths(currentDate, 3) : subMonths(currentDate, 3));
        break;
      case "halfYearly":
        setCurrentDate(direction === "next" ? addMonths(currentDate, 6) : subMonths(currentDate, 6));
        break;
      case "yearly":
        setCurrentDate(direction === "next" ? addMonths(currentDate, 12) : subMonths(currentDate, 12));
        break;
    }
  };

  return (
    <div className="p-8 space-y-6 animate-fade-in">
      {/* Header with Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sales & Analytics</h1>
          <p className="text-muted-foreground">Track your sales performance</p>
        </div>
        
        {showLineChart && (
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleNavigate("prev")}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="text-center min-w-[200px]">
              <p className="text-lg font-semibold">
                {format(currentDate, "MMMM yyyy")}
              </p>
            </div>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleNavigate("next")}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowDisplayOptions(true)}
            >
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-gray-200">
          <p className="text-sm text-black/70">Total Sales</p>
          <p className="text-3xl font-bold text-black">₹{totalSales.toLocaleString()}</p>
        </Card>
        <Card className="p-6 bg-gray-200">
          <p className="text-sm text-black/70">Total Doctors</p>
          <p className="text-3xl font-bold text-black">245</p>
        </Card>
        <Card className="p-6 bg-gray-200">
          <p className="text-sm text-black/70">Total Chemists</p>
          <p className="text-3xl font-bold text-black">128</p>
        </Card>
      </div>

      {/* Main Content */}
      {!showLineChart ? (
        <>
          {/* Sales Overview Button */}
          <div className="flex justify-center">
            <Button
              variant="outline"
              onClick={() => setShowLineChart(true)}
              className="min-w-[200px]"
            >
              Sales Overview
            </Button>
          </div>

          {/* Pie Chart */}
          <Card className="p-6 bg-gray-200">
            <h2 className="text-xl font-semibold mb-6 text-black">Sales Distribution</h2>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={140}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {salesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Top Performers */}
          <Card className="p-6 bg-gray-200">
            <h2 className="text-xl font-semibold mb-6 text-black">Top Performers</h2>
            <div className="space-y-4">
              {topPerformers.map((performer, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-300 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-black">{performer.name}</p>
                      <p className="text-sm text-black/70">{performer.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-black">
                      ₹{performer.sales.toLocaleString()}
                    </p>
                    <p className="text-sm text-black/70">
                      {performer.percentage.toFixed(2)}%
                    </p>
                  </div>
                  <div className="w-48 bg-gray-400 rounded-full h-2 ml-4">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${performer.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : (
        <>
          {/* Back Button */}
          <div className="flex justify-center">
            <Button
              variant="outline"
              onClick={() => setShowLineChart(false)}
              className="min-w-[200px]"
            >
              Sales Distribution
            </Button>
          </div>

          {/* Line Chart */}
          <Card className="p-6 bg-gray-200">
            <h2 className="text-xl font-semibold mb-6 text-black">Sales Flow - {viewMode.toUpperCase()}</h2>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--primary))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}

      {/* Display Options Dialog */}
      <Dialog open={showDisplayOptions} onOpenChange={setShowDisplayOptions}>
        <DialogContent className="sm:max-w-md animate-fade-in">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">Display options</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div>
              <p className="text-sm font-medium mb-3">View mode:</p>
              <div className="space-y-2">
                {[
                  { value: "daily", label: "DAILY" },
                  { value: "weekly", label: "WEEKLY" },
                  { value: "monthly", label: "MONTHLY" },
                  { value: "quarterly", label: "3 MONTHS" },
                  { value: "halfYearly", label: "6 MONTHS" },
                  { value: "yearly", label: "YEARLY" },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setViewMode(option.value as ViewMode);
                      setShowDisplayOptions(false);
                    }}
                    className={`w-full p-3 text-center rounded-lg transition-colors ${
                      viewMode === option.value
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "bg-muted hover:bg-muted/80 text-foreground"
                    }`}
                  >
                    {option.label}
                    {viewMode === option.value && " ✓"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
