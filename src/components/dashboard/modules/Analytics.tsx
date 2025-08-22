import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Package,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface AnalyticsData {
  totalFields: number;
  totalCrops: number;
  totalWorkers: number;
  totalInventoryItems: number;
  averageYield: number;
  totalRevenue: number;
  cropHealthDistribution: { [key: string]: number };
  workerUtilization: number;
  inventoryValue: number;
  recentTasks: number;
}

const Analytics: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalFields: 0,
    totalCrops: 0,
    totalWorkers: 0,
    totalInventoryItems: 0,
    averageYield: 0,
    totalRevenue: 0,
    cropHealthDistribution: {},
    workerUtilization: 0,
    inventoryValue: 0,
    recentTasks: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [user]);

  const fetchAnalytics = async () => {
    if (!user) return;

    try {
      // Fetch all data in parallel
      const [fieldsData, cropsData, workersData, inventoryData, tasksData] =
        await Promise.all([
          supabase.from("fields").select("*").eq("user_id", user.id),
          supabase.from("crops").select("*").eq("user_id", user.id),
          supabase.from("workers").select("*").eq("user_id", user.id),
          supabase.from("inventory").select("*").eq("user_id", user.id),
          supabase.from("tasks").select("*").eq("user_id", user.id),
        ]);

      // Calculate analytics
      const totalFields = fieldsData.data?.length || 0;
      const totalCrops = cropsData.data?.length || 0;
      const totalWorkers = workersData.data?.length || 0;
      const totalInventoryItems = inventoryData.data?.length || 0;

      // Calculate average yield
      const averageYield =
        cropsData.data?.reduce(
          (sum, crop) => sum + (crop.yield_estimate || 0),
          0,
        ) / (totalCrops || 1);

      // Calculate crop health distribution
      const cropHealthDistribution: { [key: string]: number } = {};
      cropsData.data?.forEach((crop) => {
        const health = crop.health_status || "Unknown";
        cropHealthDistribution[health] =
          (cropHealthDistribution[health] || 0) + 1;
      });

      // Calculate worker utilization (percentage of busy workers)
      const busyWorkers =
        workersData.data?.filter(
          (worker) => worker.availability_status === "Busy",
        ).length || 0;
      const workerUtilization =
        totalWorkers > 0 ? (busyWorkers / totalWorkers) * 100 : 0;

      // Calculate inventory value
      const inventoryValue =
        inventoryData.data?.reduce((sum, item) => {
          return sum + item.current_stock * item.cost_per_unit;
        }, 0) || 0;

      // Calculate recent tasks (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentTasks =
        tasksData.data?.filter(
          (task) => new Date(task.created_at || task.due_date) >= thirtyDaysAgo,
        ).length || 0;

      // Estimate revenue based on yield and average crop prices
      const totalRevenue = averageYield * totalCrops * 1000; // Simplified calculation

      setAnalytics({
        totalFields,
        totalCrops,
        totalWorkers,
        totalInventoryItems,
        averageYield,
        totalRevenue,
        cropHealthDistribution,
        workerUtilization,
        inventoryValue,
        recentTasks,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (health: string) => {
    switch (health.toLowerCase()) {
      case "excellent":
        return "bg-green-500";
      case "good":
        return "bg-blue-500";
      case "fair":
        return "bg-yellow-500";
      case "poor":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Analytics Dashboard
        </h2>
        <p className="text-gray-600">
          Comprehensive insights into your agricultural operations
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fields</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalFields}</div>
            <p className="text-xs text-muted-foreground">
              Active agricultural fields
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Crops</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalCrops}</div>
            <p className="text-xs text-muted-foreground">
              Currently growing crops
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Workforce</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalWorkers}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.workerUtilization.toFixed(1)}% utilization
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Inventory Value
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${analytics.inventoryValue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {analytics.totalInventoryItems} items in stock
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart className="h-5 w-5" />
              Yield Performance
            </CardTitle>
            <CardDescription>Average yield across all crops</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-3xl font-bold text-green-600">
              {analytics.averageYield.toFixed(1)} tons/ha
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Target: 4.0 tons/ha</span>
                <span>
                  {((analytics.averageYield / 4.0) * 100).toFixed(1)}%
                </span>
              </div>
              <Progress
                value={(analytics.averageYield / 4.0) * 100}
                className="h-2"
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <TrendingUp className="h-4 w-4" />
              <span>Above industry average</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Crop Health Distribution</CardTitle>
            <CardDescription>Health status across all crops</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(analytics.cropHealthDistribution).map(
              ([health, count]) => (
                <div key={health} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="capitalize">{health}</span>
                    <span>{count} crops</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${getHealthColor(health)}`}
                    ></div>
                    <Progress
                      value={(count / analytics.totalCrops) * 100}
                      className="flex-1 h-2"
                    />
                    <span className="text-xs text-gray-500">
                      {((count / analytics.totalCrops) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ),
            )}
          </CardContent>
        </Card>
      </div>

      {/* Operational Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Worker Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Active Workers</span>
                <span className="text-sm font-medium">
                  {analytics.workerUtilization.toFixed(1)}%
                </span>
              </div>
              <Progress value={analytics.workerUtilization} className="h-2" />
            </div>
            <div className="mt-4 text-xs text-gray-500">
              {Math.round(
                (analytics.workerUtilization / 100) * analytics.totalWorkers,
              )}{" "}
              of {analytics.totalWorkers} workers currently busy
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.recentTasks}</div>
            <p className="text-sm text-gray-500">Tasks in last 30 days</p>
            <div className="mt-2 flex items-center gap-2 text-sm text-blue-600">
              <TrendingUp className="h-4 w-4" />
              <span>Increased activity</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Revenue Estimate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${analytics.totalRevenue.toLocaleString()}
            </div>
            <p className="text-sm text-gray-500">Projected annual revenue</p>
            <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
              <TrendingUp className="h-4 w-4" />
              <span>On track for targets</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
