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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Truck,
  Plus,
  Phone,
  Mail,
  Star,
  Building,
  Package,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface Vendor {
  id: string;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  category: string;
  rating: number;
}

const SupplyChain: React.FC = () => {
  const { user } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newVendor, setNewVendor] = useState({
    name: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "",
    category: "",
    rating: 0,
  });

  useEffect(() => {
    fetchVendors();
  }, [user]);

  const fetchVendors = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("vendors")
        .select("*")
        .eq("user_id", user.id)
        .order("name", { ascending: true });

      if (error) throw error;
      setVendors(data || []);
    } catch (error) {
      console.error("Error fetching vendors:", error);
    } finally {
      setLoading(false);
    }
  };

  const createVendor = async () => {
    if (!user) return;

    try {
      const { error } = await supabase.from("vendors").insert([
        {
          ...newVendor,
          user_id: user.id,
          id: crypto.randomUUID(),
        },
      ]);

      if (error) throw error;

      setIsDialogOpen(false);
      setNewVendor({
        name: "",
        contact_person: "",
        email: "",
        phone: "",
        address: "",
        category: "",
        rating: 0,
      });
      fetchVendors();
    } catch (error) {
      console.error("Error creating vendor:", error);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "fertilizers":
        return "bg-green-100 text-green-800";
      case "pesticides":
        return "bg-red-100 text-red-800";
      case "seeds":
        return "bg-yellow-100 text-yellow-800";
      case "equipment":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? "text-yellow-400 fill-current" : "text-gray-300"
        }`}
      />
    ));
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
            Supply Chain Management
          </h2>
          <p className="text-gray-600">
            Manage your vendors and supply chain relationships
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Vendor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Vendor</DialogTitle>
              <DialogDescription>
                Add a new vendor to your supply chain network.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Company
                </Label>
                <Input
                  id="name"
                  value={newVendor.name}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, name: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="Company name"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contact_person" className="text-right">
                  Contact
                </Label>
                <Input
                  id="contact_person"
                  value={newVendor.contact_person}
                  onChange={(e) =>
                    setNewVendor({
                      ...newVendor,
                      contact_person: e.target.value,
                    })
                  }
                  className="col-span-3"
                  placeholder="Contact person name"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={newVendor.email}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, email: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="contact@company.com"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right">
                  Phone
                </Label>
                <Input
                  id="phone"
                  value={newVendor.phone}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, phone: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="+1-555-0123"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="address" className="text-right">
                  Address
                </Label>
                <Input
                  id="address"
                  value={newVendor.address}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, address: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="Full address"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">
                  Category
                </Label>
                <Input
                  id="category"
                  value={newVendor.category}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, category: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="e.g., Fertilizers, Seeds, Equipment"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rating" className="text-right">
                  Rating
                </Label>
                <Input
                  id="rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={newVendor.rating}
                  onChange={(e) =>
                    setNewVendor({
                      ...newVendor,
                      rating: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                  placeholder="4.5"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={createVendor}>Add Vendor</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <Truck className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500 text-center">
                  No vendors found. Add your first vendor to get started.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          vendors.map((vendor) => (
            <Card key={vendor.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src="" alt={vendor.name} />
                      <AvatarFallback>
                        <Building className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{vendor.name}</CardTitle>
                      <CardDescription>{vendor.contact_person}</CardDescription>
                    </div>
                  </div>
                  <Badge className={getCategoryColor(vendor.category)}>
                    {vendor.category}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-1">
                  {renderStars(Math.floor(vendor.rating))}
                  <span className="text-sm text-gray-600 ml-2">
                    {vendor.rating.toFixed(1)}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{vendor.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4" />
                    <span>{vendor.phone}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <Building className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span className="text-xs leading-relaxed">
                      {vendor.address}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Package className="h-4 w-4 mr-1" />
                    Order
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Contact
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{vendors.length}</div>
                <div className="text-sm text-gray-500">Total Vendors</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <div>
                <div className="text-2xl font-bold">
                  {vendors.length > 0
                    ? (
                        vendors.reduce((sum, v) => sum + v.rating, 0) /
                        vendors.length
                      ).toFixed(1)
                    : "0.0"}
                </div>
                <div className="text-sm text-gray-500">Avg Rating</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">
                  {new Set(vendors.map((v) => v.category)).size}
                </div>
                <div className="text-sm text-gray-500">Categories</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">
                  {vendors.filter((v) => v.rating >= 4.0).length}
                </div>
                <div className="text-sm text-gray-500">Top Rated</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SupplyChain;
