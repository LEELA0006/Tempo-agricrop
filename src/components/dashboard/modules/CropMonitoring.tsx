import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  Leaf,
  Plus,
  Edit,
  Trash2,
  MapPin,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Search,
  Filter,
} from "lucide-react";

interface Crop {
  id: string;
  crop_type: string;
  variety: string | null;
  planted_date: string | null;
  expected_harvest_date: string | null;
  actual_harvest_date: string | null;
  health_status: string;
  yield_estimate: number | null;
  actual_yield: number | null;
  field_id: string | null;
  user_id: string;
  created_at: string;
  updated_at: string;
  fields?: { name: string; area_hectares: number };
}

interface Field {
  id: string;
  name: string;
  area_hectares: number;
  soil_type: string | null;
  location_lat: number | null;
  location_lng: number | null;
}

interface CropStats {
  total_crops: number;
  healthy_crops: number;
  crops_ready_for_harvest: number;
  average_yield: number;
}

const CropMonitoring = () => {
  const { user } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [stats, setStats] = useState<CropStats>({
    total_crops: 0,
    healthy_crops: 0,
    crops_ready_for_harvest: 0,
    average_yield: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [formData, setFormData] = useState({
    crop_type: "",
    variety: "",
    planted_date: "",
    expected_harvest_date: "",
    actual_harvest_date: "",
    health_status: "Good",
    yield_estimate: 0,
    actual_yield: 0,
    field_id: "",
  });

  useEffect(() => {
    if (user) {
      fetchCrops();
      fetchFields();
    }
  }, [user]);

  useEffect(() => {
    calculateStats();
  }, [crops]);

  const fetchCrops = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("crops")
        .select(
          `
          *,
          fields (name, area_hectares)
        `,
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCrops(data || []);
    } catch (error) {
      console.error("Error fetching crops:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFields = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("fields")
        .select(
          "id, name, area_hectares, soil_type, location_lat, location_lng",
        )
        .eq("user_id", user.id)
        .order("name", { ascending: true });

      if (error) throw error;
      setFields(data || []);
    } catch (error) {
      console.error("Error fetching fields:", error);
    }
  };

  const calculateStats = () => {
    const total_crops = crops.length;
    const healthy_crops = crops.filter(
      (crop) =>
        crop.health_status === "Excellent" || crop.health_status === "Good",
    ).length;
    const crops_ready_for_harvest = crops.filter((crop) => {
      if (!crop.expected_harvest_date) return false;
      const harvestDate = new Date(crop.expected_harvest_date);
      const today = new Date();
      const daysUntilHarvest = Math.ceil(
        (harvestDate.getTime() - today.getTime()) / (1000 * 3600 * 24),
      );
      return daysUntilHarvest <= 7 && daysUntilHarvest >= 0;
    }).length;
    const average_yield =
      crops.length > 0
        ? crops.reduce(
            (sum, crop) =>
              sum + (crop.actual_yield || crop.yield_estimate || 0),
            0,
          ) / crops.length
        : 0;

    setStats({
      total_crops,
      healthy_crops,
      crops_ready_for_harvest,
      average_yield,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const cropData = {
        ...formData,
        user_id: user.id,
        yield_estimate: formData.yield_estimate
          ? Number(formData.yield_estimate)
          : null,
        actual_yield: formData.actual_yield
          ? Number(formData.actual_yield)
          : null,
        planted_date: formData.planted_date || null,
        expected_harvest_date: formData.expected_harvest_date || null,
        actual_harvest_date: formData.actual_harvest_date || null,
        variety: formData.variety || null,
        field_id: formData.field_id || null,
      };

      if (editingCrop) {
        const { error } = await supabase
          .from("crops")
          .update(cropData)
          .eq("id", editingCrop.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("crops").insert([cropData]);
        if (error) throw error;
      }

      setIsDialogOpen(false);
      setEditingCrop(null);
      resetForm();
      fetchCrops();
    } catch (error) {
      console.error("Error saving crop:", error);
    }
  };

  const handleEdit = (crop: Crop) => {
    setEditingCrop(crop);
    setFormData({
      crop_type: crop.crop_type,
      variety: crop.variety || "",
      planted_date: crop.planted_date || "",
      expected_harvest_date: crop.expected_harvest_date || "",
      actual_harvest_date: crop.actual_harvest_date || "",
      health_status: crop.health_status,
      yield_estimate: crop.yield_estimate || 0,
      actual_yield: crop.actual_yield || 0,
      field_id: crop.field_id || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (cropId: string) => {
    try {
      const { error } = await supabase.from("crops").delete().eq("id", cropId);

      if (error) throw error;
      fetchCrops();
    } catch (error) {
      console.error("Error deleting crop:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      crop_type: "",
      variety: "",
      planted_date: "",
      expected_harvest_date: "",
      actual_harvest_date: "",
      health_status: "Good",
      yield_estimate: 0,
      actual_yield: 0,
      field_id: "",
    });
  };

  const filteredCrops = crops.filter((crop) => {
    const matchesSearch =
      crop.crop_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (crop.variety &&
        crop.variety.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (crop.fields?.name &&
        crop.fields.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilter =
      filterStatus === "all" || crop.health_status === filterStatus;

    return matchesSearch && matchesFilter;
  });

  const getDaysUntilHarvest = (harvestDate: string | null) => {
    if (!harvestDate) return null;
    const harvest = new Date(harvestDate);
    const today = new Date();
    const diffTime = harvest.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case "Excellent":
        return "bg-green-500";
      case "Good":
        return "bg-blue-500";
      case "Fair":
        return "bg-yellow-500";
      case "Poor":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getHealthStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Excellent":
        return "bg-green-100 text-green-800";
      case "Good":
        return "bg-blue-100 text-blue-800";
      case "Fair":
        return "bg-yellow-100 text-yellow-800";
      case "Poor":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white p-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Leaf className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Crops</p>
                <p className="text-2xl font-bold">{stats.total_crops}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Healthy Crops
                </p>
                <p className="text-2xl font-bold">{stats.healthy_crops}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Ready for Harvest
                </p>
                <p className="text-2xl font-bold">
                  {stats.crops_ready_for_harvest}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Avg Yield (T/ha)
                </p>
                <p className="text-2xl font-bold">
                  {stats.average_yield.toFixed(1)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Crop Monitoring</h1>
          <p className="text-muted-foreground">
            Monitor and manage all crops across your fields
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search crops..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-full sm:w-64"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Excellent">Excellent</SelectItem>
              <SelectItem value="Good">Good</SelectItem>
              <SelectItem value="Fair">Fair</SelectItem>
              <SelectItem value="Poor">Poor</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  resetForm();
                  setEditingCrop(null);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add New Crop
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {editingCrop ? "Edit Crop" : "Add New Crop"}
                </DialogTitle>
                <DialogDescription>
                  {editingCrop
                    ? "Update crop information"
                    : "Add a new crop to monitor"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="crop_type" className="text-right">
                      Crop Type
                    </Label>
                    <Input
                      id="crop_type"
                      value={formData.crop_type}
                      onChange={(e) =>
                        setFormData({ ...formData, crop_type: e.target.value })
                      }
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="variety" className="text-right">
                      Variety
                    </Label>
                    <Input
                      id="variety"
                      value={formData.variety}
                      onChange={(e) =>
                        setFormData({ ...formData, variety: e.target.value })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="field_id" className="text-right">
                      Field
                    </Label>
                    <Select
                      value={formData.field_id}
                      onValueChange={(value) =>
                        setFormData({ ...formData, field_id: value })
                      }
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select a field" />
                      </SelectTrigger>
                      <SelectContent>
                        {fields.map((field) => (
                          <SelectItem key={field.id} value={field.id}>
                            {field.name} ({field.area_hectares} ha)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="planted_date" className="text-right">
                      Planted Date
                    </Label>
                    <Input
                      id="planted_date"
                      type="date"
                      value={formData.planted_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          planted_date: e.target.value,
                        })
                      }
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label
                      htmlFor="expected_harvest_date"
                      className="text-right"
                    >
                      Expected Harvest
                    </Label>
                    <Input
                      id="expected_harvest_date"
                      type="date"
                      value={formData.expected_harvest_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          expected_harvest_date: e.target.value,
                        })
                      }
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="health_status" className="text-right">
                      Health Status
                    </Label>
                    <Select
                      value={formData.health_status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, health_status: value })
                      }
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Excellent">Excellent</SelectItem>
                        <SelectItem value="Good">Good</SelectItem>
                        <SelectItem value="Fair">Fair</SelectItem>
                        <SelectItem value="Poor">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="actual_harvest_date" className="text-right">
                      Actual Harvest
                    </Label>
                    <Input
                      id="actual_harvest_date"
                      type="date"
                      value={formData.actual_harvest_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          actual_harvest_date: e.target.value,
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="yield_estimate" className="text-right">
                      Yield Estimate (T/ha)
                    </Label>
                    <Input
                      id="yield_estimate"
                      type="number"
                      step="0.1"
                      value={formData.yield_estimate}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          yield_estimate: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="actual_yield" className="text-right">
                      Actual Yield (T/ha)
                    </Label>
                    <Input
                      id="actual_yield"
                      type="number"
                      step="0.1"
                      value={formData.actual_yield}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          actual_yield: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">
                    {editingCrop ? "Update" : "Add"} Crop
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Leaf className="mr-2 h-5 w-5" />
            Crop Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredCrops.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Crop Type</TableHead>
                    <TableHead>Variety</TableHead>
                    <TableHead>Field</TableHead>
                    <TableHead>Planted Date</TableHead>
                    <TableHead>Expected Harvest</TableHead>
                    <TableHead>Days to Harvest</TableHead>
                    <TableHead>Health Status</TableHead>
                    <TableHead>Yield</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCrops.map((crop) => {
                    const daysToHarvest = getDaysUntilHarvest(
                      crop.expected_harvest_date,
                    );
                    return (
                      <TableRow key={crop.id}>
                        <TableCell className="font-medium">
                          {crop.crop_type}
                        </TableCell>
                        <TableCell>{crop.variety || "-"}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <MapPin className="mr-1 h-3 w-3" />
                            <div>
                              <div>{crop.fields?.name || "Unknown Field"}</div>
                              <div className="text-xs text-gray-500">
                                {crop.fields?.area_hectares
                                  ? `${crop.fields.area_hectares} ha`
                                  : ""}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {crop.planted_date
                            ? new Date(crop.planted_date).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {crop.expected_harvest_date
                            ? new Date(
                                crop.expected_harvest_date,
                              ).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {daysToHarvest !== null ? (
                            <div
                              className={`flex items-center ${
                                daysToHarvest <= 7 && daysToHarvest >= 0
                                  ? "text-orange-600"
                                  : daysToHarvest < 0
                                    ? "text-red-600"
                                    : "text-gray-600"
                              }`}
                            >
                              {daysToHarvest < 0 ? (
                                <>
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  {Math.abs(daysToHarvest)} days overdue
                                </>
                              ) : daysToHarvest <= 7 ? (
                                <>
                                  <Calendar className="h-3 w-3 mr-1" />
                                  {daysToHarvest} days
                                </>
                              ) : (
                                `${daysToHarvest} days`
                              )}
                            </div>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <div
                              className={`w-2 h-2 rounded-full mr-2 ${getHealthStatusColor(crop.health_status)}`}
                            ></div>
                            <Badge
                              className={getHealthStatusBadgeColor(
                                crop.health_status,
                              )}
                            >
                              {crop.health_status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {crop.actual_yield ? (
                              <div className="font-medium text-green-600">
                                {crop.actual_yield} T/ha (actual)
                              </div>
                            ) : crop.yield_estimate ? (
                              <div className="text-gray-600">
                                {crop.yield_estimate} T/ha (est.)
                              </div>
                            ) : (
                              "-"
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(crop)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete Crop
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this crop?
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(crop.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8">
              <Leaf className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No crops found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by adding your first crop.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CropMonitoring;
