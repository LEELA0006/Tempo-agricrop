import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  Users,
  Leaf,
  Calendar,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CloudRain,
  Tractor,
  Package,
} from "lucide-react";

interface DashboardStats {
  totalFields: number;
  activeCrops: number;
  pendingTasks: number;
  totalWorkers: number;
  inventoryItems: number;
  lowStockAlerts: number;
  equipmentCount: number;
  averageYield: number;
  weatherTemp: number;
  weatherCondition: string;
}

const DashboardHome = () => {
  const { user } = useAuth();
  const userRole = user?.user_metadata?.role || "Manager";
  const [stats, setStats] = useState<DashboardStats>({
    totalFields: 0,
    activeCrops: 0,
    pendingTasks: 0,
    totalWorkers: 0,
    inventoryItems: 0,
    lowStockAlerts: 0,
    equipmentCount: 0,
    averageYield: 0,
    weatherTemp: 24,
    weatherCondition: "Partly Cloudy",
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [cropHealth, setCropHealth] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch fields count
      const { count: fieldsCount } = await supabase
        .from("fields")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      // Fetch crops count and health
      const { data: cropsData, count: cropsCount } = await supabase
        .from("crops")
        .select("*, crop_health_logs(health_score)", { count: "exact" })
        .eq("user_id", user.id);

      // Fetch tasks count
      const { count: pendingTasksCount } = await supabase
        .from("tasks")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "Pending");

      // Fetch workers count
      const { count: workersCount } = await supabase
        .from("workers")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      // Fetch inventory count and low stock alerts
      const { data: inventoryData, count: inventoryCount } = await supabase
        .from("inventory")
        .select("*", { count: "exact" })
        .eq("user_id", user.id);

      const lowStockCount =
        inventoryData?.filter(
          (item) => item.current_stock <= item.reorder_level,
        ).length || 0;

      // Fetch equipment count
      const { count: equipmentCount } = await supabase
        .from("equipment")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      // Calculate average yield
      const averageYield =
        cropsData?.reduce((sum, crop) => {
          return sum + (crop.yield_estimate || 0);
        }, 0) / (cropsData?.length || 1) || 0;

      // Fetch recent weather data
      const { data: weatherData } = await supabase
        .from("weather_data")
        .select("*")
        .eq("user_id", user.id)
        .order("recorded_at", { ascending: false })
        .limit(1);

      // Fetch recent tasks for activity
      const { data: recentTasks } = await supabase
        .from("tasks")
        .select("*, fields(name), workers(name)")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(5);

      // Process crop health data
      const cropHealthData =
        cropsData?.map((crop) => ({
          name: `${crop.crop_type} (${crop.field_id?.slice(0, 8)})`,
          health:
            crop.crop_health_logs?.[0]?.health_score ||
            (crop.health_status === "Excellent"
              ? 92
              : crop.health_status === "Good"
                ? 78
                : crop.health_status === "Fair"
                  ? 65
                  : 45),
        })) || [];

      setStats({
        totalFields: fieldsCount || 0,
        activeCrops: cropsCount || 0,
        pendingTasks: pendingTasksCount || 0,
        totalWorkers: workersCount || 0,
        inventoryItems: inventoryCount || 0,
        lowStockAlerts: lowStockCount,
        equipmentCount: equipmentCount || 0,
        averageYield: Math.round(averageYield * 10) / 10,
        weatherTemp: weatherData?.[0]?.temperature || 24,
        weatherCondition:
          weatherData?.[0]?.weather_condition || "Partly Cloudy",
      });

      setRecentActivity(recentTasks || []);
      setCropHealth(cropHealthData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatsForRole = () => {
    switch (userRole) {
      case "Admin":
        return [
          {
            title: "Total Fields",
            value: stats.totalFields.toString(),
            icon: <Leaf className="h-4 w-4" />,
            change: "+5%",
          },
          {
            title: "Active Crops",
            value: stats.activeCrops.toString(),
            icon: <Leaf className="h-4 w-4" />,
            change: "+8%",
          },
          {
            title: "Total Workers",
            value: stats.totalWorkers.toString(),
            icon: <Users className="h-4 w-4" />,
            change: "+2",
          },
          {
            title: "Low Stock Alerts",
            value: stats.lowStockAlerts.toString(),
            icon: <AlertTriangle className="h-4 w-4" />,
            change: "-1",
          },
        ];
      case "Manager":
        return [
          {
            title: "Active Crops",
            value: stats.activeCrops.toString(),
            icon: <Leaf className="h-4 w-4" />,
            change: "+3",
          },
          {
            title: "Pending Tasks",
            value: stats.pendingTasks.toString(),
            icon: <Calendar className="h-4 w-4" />,
            change: "+8",
          },
          {
            title: "Avg Yield Forecast",
            value: `${stats.averageYield}T/ha`,
            icon: <BarChart3 className="h-4 w-4" />,
            change: "+15%",
          },
          {
            title: "Workers Available",
            value: stats.totalWorkers.toString(),
            icon: <Users className="h-4 w-4" />,
            change: "+2",
          },
        ];
      case "Worker":
        return [
          {
            title: "My Tasks",
            value: stats.pendingTasks.toString(),
            icon: <Calendar className="h-4 w-4" />,
            change: "+2",
          },
          {
            title: "Fields Assigned",
            value: stats.totalFields.toString(),
            icon: <Leaf className="h-4 w-4" />,
            change: "+1",
          },
          {
            title: "Equipment Available",
            value: stats.equipmentCount.toString(),
            icon: <Tractor className="h-4 w-4" />,
            change: "0",
          },
          {
            title: "Weather",
            value: `${stats.weatherTemp}°C`,
            icon: <CloudRain className="h-4 w-4" />,
            change: stats.weatherCondition,
          },
        ];
      case "Vendor":
        return [
          {
            title: "Inventory Items",
            value: stats.inventoryItems.toString(),
            icon: <Package className="h-4 w-4" />,
            change: "+12",
          },
          {
            title: "Low Stock Alerts",
            value: stats.lowStockAlerts.toString(),
            icon: <AlertTriangle className="h-4 w-4" />,
            change: "+1",
          },
          {
            title: "Active Fields",
            value: stats.totalFields.toString(),
            icon: <Leaf className="h-4 w-4" />,
            change: "+3",
          },
          {
            title: "Equipment Status",
            value: stats.equipmentCount.toString(),
            icon: <Tractor className="h-4 w-4" />,
            change: "Available",
          },
        ];
      case "Analytics Viewer":
        return [
          {
            title: "Fields Analyzed",
            value: stats.totalFields.toString(),
            icon: <Leaf className="h-4 w-4" />,
            change: "+2",
          },
          {
            title: "Crop Varieties",
            value: stats.activeCrops.toString(),
            icon: <BarChart3 className="h-4 w-4" />,
            change: "+5",
          },
          {
            title: "Avg Yield",
            value: `${stats.averageYield}T/ha`,
            icon: <TrendingUp className="h-4 w-4" />,
            change: "+8%",
          },
          {
            title: "Data Points",
            value: `${stats.activeCrops * 30}`,
            icon: <AlertTriangle className="h-4 w-4" />,
            change: "+6",
          },
        ];
      default:
        return [];
    }
  };

  const stats_data = getStatsForRole();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats_data.map((stat, index) => (
          <Card key={index} className="bg-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Role-specific content */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.status === "Completed"
                          ? "bg-green-500"
                          : activity.status === "In Progress"
                            ? "bg-blue-500"
                            : activity.status === "Pending"
                              ? "bg-yellow-500"
                              : "bg-gray-500"
                      }`}
                    ></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.fields?.name || "Field"} -{" "}
                        {activity.workers?.name || "Unassigned"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-4">
                  <p className="text-sm">No recent activity</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {userRole === "Admin" && (
                <>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    Manage Users
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    System Settings
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    View Reports
                  </button>
                </>
              )}
              {userRole === "Manager" && (
                <>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    Schedule Tasks
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    Monitor Crops
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    Assign Workers
                  </button>
                </>
              )}
              {userRole === "Worker" && (
                <>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    View Today's Tasks
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    Report Issue
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded-md text-sm">
                    Update Task Status
                  </button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardHome;
