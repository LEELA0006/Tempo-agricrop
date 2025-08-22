import React, { useState } from "react";
import { Outlet, useNavigate, Routes, Route } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import DashboardHome from "./DashboardHome";
import CropMonitoring from "./modules/CropMonitoring";
import TaskManagement from "./modules/TaskManagement";
import FieldMapping from "./modules/FieldMapping";
import WorkforceManagement from "./modules/WorkforceManagement";
import InventoryManagement from "./modules/InventoryManagement";
import Analytics from "./modules/Analytics";
import SupplyChain from "./modules/SupplyChain";
import CropHealthMonitoring from "./modules/CropHealthMonitoring";
import {
  LayoutDashboard,
  Users,
  Settings,
  Calendar,
  LineChart,
  ShoppingCart,
  ClipboardList,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
  Menu,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import NotificationCenter from "./modules/NotificationCenter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface NavItem {
  title: string;
  icon: React.ReactNode;
  href: string;
  roles: string[];
}

interface DashboardLayoutProps {
  userRole?: "Admin" | "Manager" | "Worker" | "Vendor" | "Analytics Viewer";
  userName?: string;
  userAvatar?: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  userRole,
  userName,
  userAvatar = "",
}) => {
  const { user, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Get user data from auth context
  const currentUserName =
    userName || user?.user_metadata?.full_name || user?.email || "User";
  const currentUserRole = userRole || user?.user_metadata?.role || "Manager";

  const navItems: NavItem[] = [
    {
      title: "Dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
      href: "/dashboard",
      roles: ["Admin", "Manager", "Worker", "Vendor", "Analytics Viewer"],
    },
    {
      title: "User Management",
      icon: <Users className="h-5 w-5" />,
      href: "/dashboard/users",
      roles: ["Admin"],
    },
    {
      title: "Crop Monitoring",
      icon: <LineChart className="h-5 w-5" />,
      href: "/dashboard/crops",
      roles: ["Admin", "Manager", "Analytics Viewer"],
    },
    {
      title: "Field Mapping",
      icon: <LineChart className="h-5 w-5" />,
      href: "/dashboard/fields",
      roles: ["Admin", "Manager"],
    },
    {
      title: "Workforce",
      icon: <Users className="h-5 w-5" />,
      href: "/dashboard/workforce",
      roles: ["Admin", "Manager"],
    },
    {
      title: "Inventory",
      icon: <ShoppingCart className="h-5 w-5" />,
      href: "/dashboard/inventory",
      roles: ["Admin", "Manager", "Vendor"],
    },
    {
      title: "Analytics",
      icon: <LineChart className="h-5 w-5" />,
      href: "/dashboard/analytics",
      roles: ["Admin", "Manager", "Analytics Viewer"],
    },
    {
      title: "Supply Chain",
      icon: <ShoppingCart className="h-5 w-5" />,
      href: "/dashboard/supply-chain",
      roles: ["Admin", "Manager", "Vendor"],
    },
    {
      title: "Crop Health",
      icon: <LineChart className="h-5 w-5" />,
      href: "/dashboard/crop-health",
      roles: ["Admin", "Manager", "Worker"],
    },
    {
      title: "Schedule",
      icon: <Calendar className="h-5 w-5" />,
      href: "/dashboard/schedule",
      roles: ["Admin", "Manager", "Worker"],
    },
    {
      title: "Tasks",
      icon: <ClipboardList className="h-5 w-5" />,
      href: "/dashboard/tasks",
      roles: ["Admin", "Manager", "Worker"],
    },
    {
      title: "Supply Management",
      icon: <ShoppingCart className="h-5 w-5" />,
      href: "/dashboard/supplies",
      roles: ["Admin", "Manager", "Vendor"],
    },
    {
      title: "Settings",
      icon: <Settings className="h-5 w-5" />,
      href: "/dashboard/settings",
      roles: ["Admin"],
    },
  ];

  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(currentUserRole),
  );

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar for desktop */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r bg-card transition-all duration-300",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b">
          {!collapsed && (
            <div className="font-bold text-xl text-primary">Slate Agri</div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className={cn("ml-auto", collapsed ? "mx-auto" : "")}
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-2">
            {filteredNavItems.map((item, index) => (
              <li key={index}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start",
                    collapsed ? "px-2" : "px-3",
                  )}
                  onClick={() => navigate(item.href)}
                >
                  {item.icon}
                  {!collapsed && <span className="ml-3">{item.title}</span>}
                </Button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t p-4">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50",
              collapsed ? "px-2" : "px-3",
            )}
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            {!collapsed && <span className="ml-3">Logout</span>}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center border-b bg-card px-4 md:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden mr-2"
            onClick={toggleMobileMenu}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex-1 flex items-center">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className="w-full pl-8 md:max-w-xs rounded-full bg-background"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <NotificationCenter />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-9 w-9 rounded-full"
                >
                  <Avatar>
                    <AvatarImage src={userAvatar} alt={currentUserName} />
                    <AvatarFallback>{currentUserName.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {currentUserName}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {currentUserRole}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => navigate("/dashboard/profile")}
                >
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/dashboard/settings")}
                >
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-500 focus:text-red-500"
                >
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Mobile sidebar */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/50 md:hidden"
            onClick={toggleMobileMenu}
          >
            <div
              className="fixed inset-y-0 left-0 w-64 bg-card overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex h-16 items-center justify-between px-4 border-b">
                <div className="font-bold text-xl text-primary">Slate Agri</div>
                <Button variant="ghost" size="icon" onClick={toggleMobileMenu}>
                  <ChevronLeft className="h-5 w-5" />
                </Button>
              </div>

              <nav className="flex-1 py-4">
                <ul className="space-y-1 px-2">
                  {filteredNavItems.map((item, index) => (
                    <li key={index}>
                      <Button
                        variant="ghost"
                        className="w-full justify-start px-3"
                        onClick={() => {
                          navigate(item.href);
                          toggleMobileMenu();
                        }}
                      >
                        {item.icon}
                        <span className="ml-3">{item.title}</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="border-t p-4">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 px-3"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                  <span className="ml-3">Logout</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-muted/20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-4">
              <h1 className="text-2xl font-bold">
                {currentUserRole} Dashboard
              </h1>
              <p className="text-muted-foreground">
                Welcome back, {currentUserName}
              </p>
            </div>

            {/* Dashboard content */}
            <Routes>
              <Route index element={<DashboardHome />} />
              <Route path="crops" element={<CropMonitoring />} />
              <Route path="tasks" element={<TaskManagement />} />
              <Route path="schedule" element={<TaskManagement />} />
              <Route path="fields" element={<FieldMapping />} />
              <Route path="workforce" element={<WorkforceManagement />} />
              <Route path="inventory" element={<InventoryManagement />} />
              <Route path="supplies" element={<InventoryManagement />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="supply-chain" element={<SupplyChain />} />
              <Route path="crop-health" element={<CropHealthMonitoring />} />
              <Route path="*" element={<DashboardHome />} />
            </Routes>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
