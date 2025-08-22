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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  MapPin,
  Plus,
  Ruler,
  Droplets,
  Edit,
  Trash2,
  Search,
  Filter,
  Map,
  BarChart3,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface Field {
  id: string;
  name: string;
  area_hectares: number | null;
  location_lat: number | null;
  location_lng: number | null;
  soil_type: string | null;
  user_id: string;
  created_at: string;
  updated_at: string;
  crops?: Array<{
    id: string;
    crop_type: string;
    variety: string | null;
    health_status: string;
    planted_date: string | null;
    expected_harvest_date: string | null;
  }>;
}

interface FieldStats {
  total_fields: number;
  total_area: number;
  active_crops: number;
  avg_field_size: number;
}

const FieldMapping: React.FC = () => {
  const { user } = useAuth();
  const [fields, setFields] = useState<Field[]>([]);
  const [stats, setStats] = useState<FieldStats>({
    total_fields: 0,
    total_area: 0,
    active_crops: 0,
    avg_field_size: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSoilType, setFilterSoilType] = useState<string>("all");
  const [formData, setFormData] = useState({
    name: "",
    area_hectares: 0,
    location_lat: 0,
    location_lng: 0,
    soil_type: "",
  });

  useEffect(() => {
    if (user) {
      fetchFields();
    }
  }, [user]);

  useEffect(() => {
    calculateStats();
  }, [fields]);

  const fetchFields = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("fields")
        .select(
          `
          *,
          crops(
            id,
            crop_type,
            variety,
            health_status,
            planted_date,
            expected_harvest_date
          )
        `,
        )
        .eq("user_id", user.id)
        .order("name", { ascending: true });

      if (error) throw error;
      setFields(data || []);
    } catch (error) {
      console.error("Error fetching fields:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const total_fields = fields.length;
    const total_area = fields.reduce(
      (sum, field) => sum + (field.area_hectares || 0),
      0,
    );
    const active_crops = fields.reduce(
      (sum, field) => sum + (field.crops?.length || 0),
      0,
    );
    const avg_field_size = total_fields > 0 ? total_area / total_fields : 0;

    setStats({ total_fields, total_area, active_crops, avg_field_size });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const fieldData = {
        ...formData,
        user_id: user.id,
        area_hectares: formData.area_hectares || null,
        location_lat: formData.location_lat || null,
        location_lng: formData.location_lng || null,
        soil_type: formData.soil_type || null,
      };

      if (editingField) {
        const { error } = await supabase
          .from("fields")
          .update(fieldData)
          .eq("id", editingField.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("fields").insert([fieldData]);
        if (error) throw error;
      }

      setIsDialogOpen(false);
      setEditingField(null);
      resetForm();
      fetchFields();
    } catch (error) {
      console.error("Error saving field:", error);
    }
  };

  const handleEdit = (field: Field) => {
    setEditingField(field);
    setFormData({
      name: field.name,
      area_hectares: field.area_hectares || 0,
      location_lat: field.location_lat || 0,
      location_lng: field.location_lng || 0,
      soil_type: field.soil_type || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (fieldId: string) => {
    try {
      const { error } = await supabase
        .from("fields")
        .delete()
        .eq("id", fieldId);
      if (error) throw error;
      fetchFields();
    } catch (error) {
      console.error("Error deleting field:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      area_hectares: 0,
      location_lat: 0,
      location_lng: 0,
      soil_type: "",
    });
  };

  const filteredFields = fields.filter((field) => {
    const matchesSearch =
      field.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (field.soil_type &&
        field.soil_type.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilter =
      filterSoilType === "all" || field.soil_type === filterSoilType;

    return matchesSearch && matchesFilter;
  });

  const uniqueSoilTypes = Array.from(
    new Set(fields.map((field) => field.soil_type).filter(Boolean)),
  );

  const soilTypeOptions = [
    "Loamy",
    "Clay",
    "Sandy",
    "Silty",
    "Peaty",
    "Chalky",
    "Saline",
  ];

  const getSoilTypeColor = (soilType: string) => {
    switch (soilType.toLowerCase()) {
      case "loamy":
        return "bg-brown-100 text-brown-800";
      case "clay":
        return "bg-red-100 text-red-800";
      case "sandy":
        return "bg-yellow-100 text-yellow-800";
      case "silty":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getHealthStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "excellent":
        return "bg-green-100 text-green-800";
      case "good":
        return "bg-blue-100 text-blue-800";
      case "fair":
        return "bg-yellow-100 text-yellow-800";
      case "poor":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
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
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Map className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Fields
                </p>
                <p className="text-2xl font-bold">{stats.total_fields}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Ruler className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Area</p>
                <p className="text-2xl font-bold">
                  {stats.total_area.toFixed(1)} ha
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Active Crops
                </p>
                <p className="text-2xl font-bold">{stats.active_crops}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Ruler className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Avg Field Size
                </p>
                <p className="text-2xl font-bold">
                  {stats.avg_field_size.toFixed(1)} ha
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Field Mapping</h2>
          <p className="text-gray-600">
            Manage your agricultural fields and their properties
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search fields..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-full sm:w-64"
            />
          </div>
          <Select value={filterSoilType} onValueChange={setFilterSoilType}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Soil Types</SelectItem>
              {uniqueSoilTypes.map((soilType) => (
                <SelectItem key={soilType} value={soilType!}>
                  {soilType}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  resetForm();
                  setEditingField(null);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Field
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>
                  {editingField ? "Edit Field" : "Add New Field"}
                </DialogTitle>
                <DialogDescription>
                  {editingField
                    ? "Update field information"
                    : "Add a new field to your agricultural management system."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Name *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="col-span-3"
                      placeholder="e.g., North Field A1"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="area" className="text-right">
                      Area (ha)
                    </Label>
                    <Input
                      id="area"
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.area_hectares}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          area_hectares: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="soil_type" className="text-right">
                      Soil Type
                    </Label>
                    <Select
                      value={formData.soil_type}
                      onValueChange={(value) =>
                        setFormData({ ...formData, soil_type: value })
                      }
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select soil type" />
                      </SelectTrigger>
                      <SelectContent>
                        {soilTypeOptions.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="lat" className="text-right">
                      Latitude
                    </Label>
                    <Input
                      id="lat"
                      type="number"
                      step="0.000001"
                      value={formData.location_lat}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          location_lat: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="col-span-3"
                      placeholder="e.g., 40.7128"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="lng" className="text-right">
                      Longitude
                    </Label>
                    <Input
                      id="lng"
                      type="number"
                      step="0.000001"
                      value={formData.location_lng}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          location_lng: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="col-span-3"
                      placeholder="e.g., -74.0060"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">
                    {editingField ? "Update" : "Add"} Field
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFields.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <MapPin className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500 text-center">
                  {fields.length === 0
                    ? "No fields found. Add your first field to get started."
                    : "No fields match your search criteria."}
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredFields.map((field) => (
            <Card key={field.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-green-600" />
                    {field.name}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(field)}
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
                          <AlertDialogTitle>Delete Field</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this field? This
                            will also delete all associated crops and data. This
                            action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(field.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardTitle>
                <CardDescription>
                  {field.area_hectares
                    ? `${field.area_hectares} hectares`
                    : "Area not specified"}
                  {field.soil_type && ` • ${field.soil_type} soil`}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ruler className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {field.area_hectares
                        ? `${field.area_hectares} ha`
                        : "Size not set"}
                    </span>
                  </div>
                  {field.soil_type && (
                    <Badge className={getSoilTypeColor(field.soil_type)}>
                      {field.soil_type}
                    </Badge>
                  )}
                </div>

                {field.location_lat && field.location_lng && (
                  <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                    <div>Lat: {field.location_lat.toFixed(6)}</div>
                    <div>Lng: {field.location_lng.toFixed(6)}</div>
                  </div>
                )}

                {field.crops && field.crops.length > 0 ? (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">
                      Active Crops ({field.crops.length}):
                    </h4>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {field.crops.map((crop) => (
                        <div
                          key={crop.id}
                          className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded"
                        >
                          <div>
                            <div className="font-medium">{crop.crop_type}</div>
                            {crop.variety && (
                              <div className="text-xs text-gray-500">
                                {crop.variety}
                              </div>
                            )}
                            {crop.planted_date && (
                              <div className="text-xs text-gray-500">
                                Planted:{" "}
                                {new Date(
                                  crop.planted_date,
                                ).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                          <Badge
                            className={getHealthStatusColor(crop.health_status)}
                            variant="secondary"
                          >
                            {crop.health_status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-gray-500 text-center py-4 bg-gray-50 rounded">
                    No active crops
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default FieldMapping;
