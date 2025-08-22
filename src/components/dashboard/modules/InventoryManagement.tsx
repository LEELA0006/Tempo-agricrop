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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Package,
  Plus,
  AlertTriangle,
  Calendar,
  DollarSign,
  Building,
  Edit,
  Trash2,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Boxes,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface InventoryItem {
  id: string;
  item_name: string;
  category: string;
  current_stock: number;
  unit: string;
  reorder_level: number;
  cost_per_unit: number;
  supplier: string;
  expiry_date: string | null;
  last_order_date: string;
  created_at?: string;
  updated_at?: string;
}

interface InventoryStats {
  totalItems: number;
  lowStockItems: number;
  expiringSoonItems: number;
  totalValue: number;
  categoriesCount: number;
  recentlyUpdated: number;
}

interface StockUpdate {
  itemId: string;
  newStock: number;
  updateType: "add" | "remove" | "set";
  reason: string;
}

const InventoryManagement: React.FC = () => {
  const { user } = useAuth();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<InventoryStats>({
    totalItems: 0,
    lowStockItems: 0,
    expiringSoonItems: 0,
    totalValue: 0,
    categoriesCount: 0,
    recentlyUpdated: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isStockUpdateDialogOpen, setIsStockUpdateDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [stockUpdate, setStockUpdate] = useState<StockUpdate>({
    itemId: "",
    newStock: 0,
    updateType: "set",
    reason: "",
  });
  const [newItem, setNewItem] = useState({
    item_name: "",
    category: "",
    current_stock: 0,
    unit: "",
    reorder_level: 0,
    cost_per_unit: 0,
    supplier: "",
    expiry_date: "",
    last_order_date: "",
  });

  useEffect(() => {
    if (user) {
      fetchInventory();
    }
  }, [user]);

  useEffect(() => {
    calculateStats();
  }, [inventory]);

  const fetchInventory = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("inventory")
        .select("*")
        .eq("user_id", user.id)
        .order("item_name", { ascending: true });

      if (error) throw error;
      setInventory(data || []);
    } catch (error) {
      console.error("Error fetching inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const totalItems = inventory.length;
    const lowStockItems = inventory.filter(
      (item) => item.current_stock <= item.reorder_level,
    ).length;
    const expiringSoonItems = inventory.filter(
      (item) => item.expiry_date && isExpiringSoon(item.expiry_date),
    ).length;
    const totalValue = inventory.reduce(
      (sum, item) => sum + item.current_stock * item.cost_per_unit,
      0,
    );
    const categoriesCount = new Set(inventory.map((item) => item.category))
      .size;
    const recentlyUpdated = inventory.filter((item) => {
      if (!item.updated_at) return false;
      const updatedDate = new Date(item.updated_at);
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return updatedDate >= sevenDaysAgo;
    }).length;

    setStats({
      totalItems,
      lowStockItems,
      expiringSoonItems,
      totalValue,
      categoriesCount,
      recentlyUpdated,
    });
  };

  const createItem = async () => {
    if (!user) return;

    try {
      const { error } = await supabase.from("inventory").insert([
        {
          ...newItem,
          expiry_date: newItem.expiry_date || null,
          user_id: user.id,
          id: crypto.randomUUID(),
        },
      ]);

      if (error) throw error;

      setIsDialogOpen(false);
      setNewItem({
        item_name: "",
        category: "",
        current_stock: 0,
        unit: "",
        reorder_level: 0,
        cost_per_unit: 0,
        supplier: "",
        expiry_date: "",
        last_order_date: "",
      });
      fetchInventory();
    } catch (error) {
      console.error("Error creating inventory item:", error);
    }
  };

  const updateItem = async () => {
    if (!user || !selectedItem) return;

    try {
      const { error } = await supabase
        .from("inventory")
        .update({
          item_name: selectedItem.item_name,
          category: selectedItem.category,
          current_stock: selectedItem.current_stock,
          unit: selectedItem.unit,
          reorder_level: selectedItem.reorder_level,
          cost_per_unit: selectedItem.cost_per_unit,
          supplier: selectedItem.supplier,
          expiry_date: selectedItem.expiry_date || null,
          last_order_date: selectedItem.last_order_date,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedItem.id);

      if (error) throw error;

      setIsEditDialogOpen(false);
      setSelectedItem(null);
      fetchInventory();
    } catch (error) {
      console.error("Error updating inventory item:", error);
    }
  };

  const deleteItem = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from("inventory")
        .delete()
        .eq("id", itemId);

      if (error) throw error;
      fetchInventory();
    } catch (error) {
      console.error("Error deleting inventory item:", error);
    }
  };

  const updateStock = async () => {
    if (!selectedItem) return;

    try {
      let newStockValue = selectedItem.current_stock;

      switch (stockUpdate.updateType) {
        case "add":
          newStockValue += stockUpdate.newStock;
          break;
        case "remove":
          newStockValue = Math.max(0, newStockValue - stockUpdate.newStock);
          break;
        case "set":
          newStockValue = stockUpdate.newStock;
          break;
      }

      const { error } = await supabase
        .from("inventory")
        .update({
          current_stock: newStockValue,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedItem.id);

      if (error) throw error;

      setIsStockUpdateDialogOpen(false);
      setSelectedItem(null);
      setStockUpdate({
        itemId: "",
        newStock: 0,
        updateType: "set",
        reason: "",
      });
      fetchInventory();
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  };

  const reorderItem = async (item: InventoryItem) => {
    try {
      const reorderQuantity = item.reorder_level * 2; // Order double the reorder level
      const { error } = await supabase
        .from("inventory")
        .update({
          current_stock: item.current_stock + reorderQuantity,
          last_order_date: new Date().toISOString().split("T")[0],
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      if (error) throw error;

      alert(
        `Reorder placed for ${item.item_name}. Added ${reorderQuantity} ${item.unit} to stock.`,
      );
      fetchInventory();
    } catch (error) {
      console.error("Error reordering item:", error);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "fertilizer":
        return "bg-green-100 text-green-800";
      case "pesticide":
        return "bg-red-100 text-red-800";
      case "seeds":
        return "bg-yellow-100 text-yellow-800";
      case "equipment":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.current_stock <= item.reorder_level) {
      return {
        status: "Low Stock",
        color: "bg-red-100 text-red-800",
        icon: AlertTriangle,
      };
    }
    return {
      status: "In Stock",
      color: "bg-green-100 text-green-800",
      icon: Package,
    };
  };

  const isExpiringSoon = (expiryDate: string | null) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const thirtyDaysFromNow = new Date(
      today.getTime() + 30 * 24 * 60 * 60 * 1000,
    );
    return expiry <= thirtyDaysFromNow;
  };

  const filteredInventory = inventory.filter((item) => {
    const matchesCategory =
      filterCategory === "All" || item.category === filterCategory;
    const matchesStatus =
      filterStatus === "All" ||
      (filterStatus === "Low Stock" &&
        item.current_stock <= item.reorder_level) ||
      (filterStatus === "In Stock" &&
        item.current_stock > item.reorder_level) ||
      (filterStatus === "Expiring Soon" &&
        item.expiry_date &&
        isExpiringSoon(item.expiry_date));
    const matchesSearch =
      item.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const categories = Array.from(
    new Set(inventory.map((item) => item.category)),
  );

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
      {/* Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Items</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalItems}
                </p>
              </div>
              <Package className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Low Stock</p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.lowStockItems}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Expiring Soon
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats.expiringSoonItems}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-green-600">
                  ${stats.totalValue.toFixed(2)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Categories</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.categoriesCount}
                </p>
              </div>
              <Boxes className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Recent Updates
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.recentlyUpdated}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Inventory Management
          </h2>
          <p className="text-gray-600">
            Track and manage your agricultural supplies and equipment
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="Search inventory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64"
          />
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="In Stock">In Stock</SelectItem>
              <SelectItem value="Low Stock">Low Stock</SelectItem>
              <SelectItem value="Expiring Soon">Expiring Soon</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Inventory Item</DialogTitle>
              <DialogDescription>
                Add a new item to your inventory management system.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="item_name" className="text-right">
                  Item Name
                </Label>
                <Input
                  id="item_name"
                  value={newItem.item_name}
                  onChange={(e) =>
                    setNewItem({ ...newItem, item_name: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="e.g., Nitrogen Fertilizer"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">
                  Category
                </Label>
                <Select
                  value={newItem.category}
                  onValueChange={(value) =>
                    setNewItem({ ...newItem, category: value })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fertilizer">Fertilizer</SelectItem>
                    <SelectItem value="Pesticide">Pesticide</SelectItem>
                    <SelectItem value="Seeds">Seeds</SelectItem>
                    <SelectItem value="Equipment">Equipment</SelectItem>
                    <SelectItem value="Tools">Tools</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="current_stock" className="text-right">
                  Stock
                </Label>
                <Input
                  id="current_stock"
                  type="number"
                  value={newItem.current_stock}
                  onChange={(e) =>
                    setNewItem({
                      ...newItem,
                      current_stock: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="unit" className="text-right">
                  Unit
                </Label>
                <Input
                  id="unit"
                  value={newItem.unit}
                  onChange={(e) =>
                    setNewItem({ ...newItem, unit: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="kg, L, units"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="reorder_level" className="text-right">
                  Reorder Level
                </Label>
                <Input
                  id="reorder_level"
                  type="number"
                  value={newItem.reorder_level}
                  onChange={(e) =>
                    setNewItem({
                      ...newItem,
                      reorder_level: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="cost_per_unit" className="text-right">
                  Cost/Unit
                </Label>
                <Input
                  id="cost_per_unit"
                  type="number"
                  step="0.01"
                  value={newItem.cost_per_unit}
                  onChange={(e) =>
                    setNewItem({
                      ...newItem,
                      cost_per_unit: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="supplier" className="text-right">
                  Supplier
                </Label>
                <Input
                  id="supplier"
                  value={newItem.supplier}
                  onChange={(e) =>
                    setNewItem({ ...newItem, supplier: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="expiry_date" className="text-right">
                  Expiry Date
                </Label>
                <Input
                  id="expiry_date"
                  type="date"
                  value={newItem.expiry_date}
                  onChange={(e) =>
                    setNewItem({ ...newItem, expiry_date: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="last_order_date" className="text-right">
                  Last Order
                </Label>
                <Input
                  id="last_order_date"
                  type="date"
                  value={newItem.last_order_date}
                  onChange={(e) =>
                    setNewItem({ ...newItem, last_order_date: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={createItem}>Add Item</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Item Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Inventory Item</DialogTitle>
            <DialogDescription>
              Update inventory item information and details.
            </DialogDescription>
          </DialogHeader>
          {selectedItem && (
            <div className="grid gap-4 py-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_item_name" className="text-right">
                  Item Name
                </Label>
                <Input
                  id="edit_item_name"
                  value={selectedItem.item_name}
                  onChange={(e) =>
                    setSelectedItem({
                      ...selectedItem,
                      item_name: e.target.value,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_category" className="text-right">
                  Category
                </Label>
                <Select
                  value={selectedItem.category}
                  onValueChange={(value) =>
                    setSelectedItem({ ...selectedItem, category: value })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fertilizer">Fertilizer</SelectItem>
                    <SelectItem value="Pesticide">Pesticide</SelectItem>
                    <SelectItem value="Seeds">Seeds</SelectItem>
                    <SelectItem value="Equipment">Equipment</SelectItem>
                    <SelectItem value="Tools">Tools</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_current_stock" className="text-right">
                  Stock
                </Label>
                <Input
                  id="edit_current_stock"
                  type="number"
                  value={selectedItem.current_stock}
                  onChange={(e) =>
                    setSelectedItem({
                      ...selectedItem,
                      current_stock: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_unit" className="text-right">
                  Unit
                </Label>
                <Input
                  id="edit_unit"
                  value={selectedItem.unit}
                  onChange={(e) =>
                    setSelectedItem({ ...selectedItem, unit: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_reorder_level" className="text-right">
                  Reorder Level
                </Label>
                <Input
                  id="edit_reorder_level"
                  type="number"
                  value={selectedItem.reorder_level}
                  onChange={(e) =>
                    setSelectedItem({
                      ...selectedItem,
                      reorder_level: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_cost_per_unit" className="text-right">
                  Cost/Unit
                </Label>
                <Input
                  id="edit_cost_per_unit"
                  type="number"
                  step="0.01"
                  value={selectedItem.cost_per_unit}
                  onChange={(e) =>
                    setSelectedItem({
                      ...selectedItem,
                      cost_per_unit: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_supplier" className="text-right">
                  Supplier
                </Label>
                <Input
                  id="edit_supplier"
                  value={selectedItem.supplier}
                  onChange={(e) =>
                    setSelectedItem({
                      ...selectedItem,
                      supplier: e.target.value,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_expiry_date" className="text-right">
                  Expiry Date
                </Label>
                <Input
                  id="edit_expiry_date"
                  type="date"
                  value={selectedItem.expiry_date || ""}
                  onChange={(e) =>
                    setSelectedItem({
                      ...selectedItem,
                      expiry_date: e.target.value || null,
                    })
                  }
                  className="col-span-3"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={updateItem}>Update Item</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stock Update Dialog */}
      <Dialog
        open={isStockUpdateDialogOpen}
        onOpenChange={setIsStockUpdateDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Update Stock - {selectedItem?.item_name}</DialogTitle>
            <DialogDescription>
              Adjust the stock level for this inventory item.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Current Stock</Label>
              <div className="col-span-3 text-lg font-semibold">
                {selectedItem?.current_stock} {selectedItem?.unit}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="update_type" className="text-right">
                Action
              </Label>
              <Select
                value={stockUpdate.updateType}
                onValueChange={(value: "add" | "remove" | "set") =>
                  setStockUpdate({ ...stockUpdate, updateType: value })
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="add">Add to Stock</SelectItem>
                  <SelectItem value="remove">Remove from Stock</SelectItem>
                  <SelectItem value="set">Set Stock Level</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="stock_amount" className="text-right">
                Amount
              </Label>
              <Input
                id="stock_amount"
                type="number"
                value={stockUpdate.newStock}
                onChange={(e) =>
                  setStockUpdate({
                    ...stockUpdate,
                    newStock: parseFloat(e.target.value) || 0,
                  })
                }
                className="col-span-3"
                placeholder="Enter amount"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="update_reason" className="text-right">
                Reason
              </Label>
              <Input
                id="update_reason"
                value={stockUpdate.reason}
                onChange={(e) =>
                  setStockUpdate({ ...stockUpdate, reason: e.target.value })
                }
                className="col-span-3"
                placeholder="Reason for stock update"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={updateStock}>Update Stock</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInventory.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <Package className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500 text-center">
                  No inventory items found. Add your first item to get started.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredInventory.map((item) => {
            const stockStatus = getStockStatus(item);
            const StatusIcon = stockStatus.icon;

            return (
              <Card key={item.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {item.item_name}
                      </CardTitle>
                      <CardDescription>{item.supplier}</CardDescription>
                    </div>
                    <Badge className={getCategoryColor(item.category)}>
                      {item.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <StatusIcon className="h-4 w-4" />
                      <Badge className={stockStatus.color}>
                        {stockStatus.status}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">
                        {item.current_stock} {item.unit}
                      </div>
                      <div className="text-xs text-gray-500">
                        Reorder at {item.reorder_level}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-gray-500" />
                      <span>
                        ${item.cost_per_unit}/{item.unit}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-gray-500" />
                      <span className="truncate">{item.supplier}</span>
                    </div>
                  </div>

                  {item.expiry_date && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>
                        Expires:{" "}
                        {new Date(item.expiry_date).toLocaleDateString()}
                      </span>
                      {isExpiringSoon(item.expiry_date) && (
                        <Badge className="bg-orange-100 text-orange-800 ml-2">
                          Expiring Soon
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    Last ordered:{" "}
                    {new Date(item.last_order_date).toLocaleDateString()}
                  </div>

                  <div className="pt-2 border-t flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedItem(item);
                        setIsEditDialogOpen(true);
                      }}
                      className="flex-1 min-w-0"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedItem(item);
                        setStockUpdate({
                          itemId: item.id,
                          newStock: 0,
                          updateType: "set",
                          reason: "",
                        });
                        setIsStockUpdateDialogOpen(true);
                      }}
                      className="flex-1 min-w-0 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                    >
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Stock
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => reorderItem(item)}
                      className="flex-1 min-w-0 bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                      disabled={stockStatus.status !== "Low Stock"}
                    >
                      <ShoppingCart className="h-3 w-3 mr-1" />
                      Reorder
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Item</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete {item.item_name}?
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteItem(item.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default InventoryManagement;
