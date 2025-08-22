import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  Plus,
  Thermometer,
  Droplets,
  Wind,
  Eye,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface CropHealthLog {
  id: string;
  crop_id: string;
  health_score: number;
  notes: string;
  temperature: number;
  humidity: number;
  soil_moisture: number;
  ph_level: number;
  recorded_at: string;
  crops?: {
    crop_type: string;
    variety: string;
    fields?: { name: string };
  };
}

interface Crop {
  id: string;
  crop_type: string;
  variety: string;
  field_id: string;
  fields?: { name: string };
}

const CropHealthMonitoring: React.FC = () => {
  const { user } = useAuth();
  const [healthLogs, setHealthLogs] = useState<CropHealthLog[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newLog, setNewLog] = useState({
    crop_id: "",
    health_score: 0,
    notes: "",
    temperature: 0,
    humidity: 0,
    soil_moisture: 0,
    ph_level: 0,
  });

  useEffect(() => {
    fetchHealthLogs();
    fetchCrops();
  }, [user]);

  const fetchHealthLogs = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("crop_health_logs")
        .select(
          `
          *,
          crops(
            crop_type,
            variety,
            fields(name)
          )
        `,
        )
        .eq("user_id", user.id)
        .order("recorded_at", { ascending: false });

      if (error) throw error;
      setHealthLogs(data || []);
    } catch (error) {
      console.error("Error fetching health logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCrops = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("crops")
        .select(
          `
          id,
          crop_type,
          variety,
          field_id,
          fields(name)
        `,
        )
        .eq("user_id", user.id);

      if (error) throw error;
      setCrops(data || []);
    } catch (error) {
      console.error("Error fetching crops:", error);
    }
  };

  const createHealthLog = async () => {
    if (!user) return;

    try {
      const { error } = await supabase.from("crop_health_logs").insert([
        {
          ...newLog,
          user_id: user.id,
          id: crypto.randomUUID(),
          recorded_at: new Date().toISOString(),
        },
      ]);

      if (error) throw error;

      setIsDialogOpen(false);
      setNewLog({
        crop_id: "",
        health_score: 0,
        notes: "",
        temperature: 0,
        humidity: 0,
        soil_moisture: 0,
        ph_level: 0,
      });
      fetchHealthLogs();
    } catch (error) {
      console.error("Error creating health log:", error);
    }
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 90) return "bg-green-100 text-green-800";
    if (score >= 70) return "bg-blue-100 text-blue-800";
    if (score >= 50) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getHealthScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 70) return "Good";
    if (score >= 50) return "Fair";
    return "Poor";
  };

  const getHealthTrend = (currentScore: number, previousScore: number) => {
    if (currentScore > previousScore) {
      return { icon: TrendingUp, color: "text-green-600", label: "Improving" };
    } else if (currentScore < previousScore) {
      return { icon: TrendingDown, color: "text-red-600", label: "Declining" };
    }
    return { icon: Activity, color: "text-gray-600", label: "Stable" };
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Crop Health Monitoring
          </h2>
          <p className="text-gray-600">
            Monitor and track the health status of your crops with detailed
            metrics
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Health Log
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Health Log</DialogTitle>
              <DialogDescription>
                Record new health monitoring data for your crops.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="crop_id" className="text-right">
                  Crop
                </Label>
                <Select
                  value={newLog.crop_id}
                  onValueChange={(value) =>
                    setNewLog({ ...newLog, crop_id: value })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select crop" />
                  </SelectTrigger>
                  <SelectContent>
                    {crops.map((crop) => (
                      <SelectItem key={crop.id} value={crop.id}>
                        {crop.crop_type} ({crop.variety}) - {crop.fields?.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="health_score" className="text-right">
                  Health Score
                </Label>
                <Input
                  id="health_score"
                  type="number"
                  min="0"
                  max="100"
                  value={newLog.health_score}
                  onChange={(e) =>
                    setNewLog({
                      ...newLog,
                      health_score: parseInt(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                  placeholder="0-100"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="temperature" className="text-right">
                  Temperature (°C)
                </Label>
                <Input
                  id="temperature"
                  type="number"
                  step="0.1"
                  value={newLog.temperature}
                  onChange={(e) =>
                    setNewLog({
                      ...newLog,
                      temperature: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="humidity" className="text-right">
                  Humidity (%)
                </Label>
                <Input
                  id="humidity"
                  type="number"
                  step="0.1"
                  value={newLog.humidity}
                  onChange={(e) =>
                    setNewLog({
                      ...newLog,
                      humidity: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="soil_moisture" className="text-right">
                  Soil Moisture (%)
                </Label>
                <Input
                  id="soil_moisture"
                  type="number"
                  step="0.1"
                  value={newLog.soil_moisture}
                  onChange={(e) =>
                    setNewLog({
                      ...newLog,
                      soil_moisture: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="ph_level" className="text-right">
                  pH Level
                </Label>
                <Input
                  id="ph_level"
                  type="number"
                  step="0.1"
                  value={newLog.ph_level}
                  onChange={(e) =>
                    setNewLog({
                      ...newLog,
                      ph_level: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="notes" className="text-right">
                  Notes
                </Label>
                <Textarea
                  id="notes"
                  value={newLog.notes}
                  onChange={(e) =>
                    setNewLog({ ...newLog, notes: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="Additional observations..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={createHealthLog}>Add Log</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Health Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{healthLogs.length}</div>
            <p className="text-xs text-muted-foreground">
              Health monitoring records
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg Health Score
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {healthLogs.length > 0
                ? (
                    healthLogs.reduce((sum, log) => sum + log.health_score, 0) /
                    healthLogs.length
                  ).toFixed(1)
                : "0"}
            </div>
            <p className="text-xs text-muted-foreground">Overall crop health</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg Temperature
            </CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {healthLogs.length > 0
                ? (
                    healthLogs.reduce((sum, log) => sum + log.temperature, 0) /
                    healthLogs.length
                  ).toFixed(1)
                : "0"}
              °C
            </div>
            <p className="text-xs text-muted-foreground">
              Environmental temperature
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Humidity</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {healthLogs.length > 0
                ? (
                    healthLogs.reduce((sum, log) => sum + log.humidity, 0) /
                    healthLogs.length
                  ).toFixed(1)
                : "0"}
              %
            </div>
            <p className="text-xs text-muted-foreground">
              Environmental humidity
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Health Logs */}
      <div className="grid gap-4">
        {healthLogs.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <Activity className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 text-center">
                No health logs found. Start monitoring your crops by adding your
                first health log.
              </p>
            </CardContent>
          </Card>
        ) : (
          healthLogs.map((log, index) => {
            const previousLog = healthLogs[index + 1];
            const trend = previousLog
              ? getHealthTrend(log.health_score, previousLog.health_score)
              : null;
            const TrendIcon = trend?.icon;

            return (
              <Card key={log.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {log.crops?.crop_type} ({log.crops?.variety})
                      </CardTitle>
                      <CardDescription>
                        {log.crops?.fields?.name} •{" "}
                        {new Date(log.recorded_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getHealthScoreColor(log.health_score)}>
                        {getHealthScoreLabel(log.health_score)} (
                        {log.health_score})
                      </Badge>
                      {trend && TrendIcon && (
                        <div
                          className={`flex items-center gap-1 ${trend.color}`}
                        >
                          <TrendIcon className="h-4 w-4" />
                          <span className="text-xs">{trend.label}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Thermometer className="h-4 w-4 text-orange-500" />
                      <div>
                        <div className="text-sm font-medium">
                          {log.temperature}°C
                        </div>
                        <div className="text-xs text-gray-500">Temperature</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-blue-500" />
                      <div>
                        <div className="text-sm font-medium">
                          {log.humidity}%
                        </div>
                        <div className="text-xs text-gray-500">Humidity</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wind className="h-4 w-4 text-green-500" />
                      <div>
                        <div className="text-sm font-medium">
                          {log.soil_moisture}%
                        </div>
                        <div className="text-xs text-gray-500">
                          Soil Moisture
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-purple-500" />
                      <div>
                        <div className="text-sm font-medium">
                          {log.ph_level}
                        </div>
                        <div className="text-xs text-gray-500">pH Level</div>
                      </div>
                    </div>
                  </div>
                  {log.notes && (
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">
                        Notes:
                      </h4>
                      <p className="text-sm text-gray-600">{log.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CropHealthMonitoring;
