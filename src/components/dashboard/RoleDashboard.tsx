import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart3,
  Calendar,
  ChevronRight,
  ClipboardList,
  CloudRain,
  CropIcon,
  FileBarChart,
  LineChart,
  ListChecks,
  Package,
  Settings,
  Tractor,
  Users,
} from "lucide-react";

interface RoleDashboardProps {
  role?: "Admin" | "Manager" | "Worker" | "Vendor" | "Analytics";
  userName?: string;
}

const RoleDashboard = ({
  role = "Manager",
  userName = "John Doe",
}: RoleDashboardProps) => {
  const [selectedTab, setSelectedTab] = useState<string>("overview");

  return (
    <div className="w-full h-full bg-background p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {role} Dashboard
          </h1>
          <p className="text-muted-foreground">Welcome back, {userName}</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="bg-primary/10">
            {role}
          </Badge>
          <Avatar>
            <AvatarImage
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userName}`}
              alt={userName}
            />
            <AvatarFallback>
              {userName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      <Tabs
        defaultValue="overview"
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="w-full"
      >
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          {role === "Admin" && (
            <>
              <TabsTrigger value="users">User Management</TabsTrigger>
              <TabsTrigger value="crops">Crop Management</TabsTrigger>
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="supplies">Supplies</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </>
          )}
          {role === "Manager" && (
            <>
              <TabsTrigger value="crops">Crop Management</TabsTrigger>
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </>
          )}
          {role === "Worker" && <TabsTrigger value="tasks">Tasks</TabsTrigger>}
          {role === "Vendor" && (
            <TabsTrigger value="supplies">Supplies</TabsTrigger>
          )}
          {role === "Analytics" && (
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          )}
        </TabsList>

        {/* Overview Tab - Available for all roles */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Crop Health"
              value="87%"
              description="Average across all fields"
              icon={<CropIcon className="h-5 w-5 text-green-500" />}
              trend="+2.5%"
              trendDirection="up"
            />
            <MetricCard
              title="Weather"
              value="24°C"
              description="Partly cloudy, 10% chance of rain"
              icon={<CloudRain className="h-5 w-5 text-blue-500" />}
              trend="-3°C"
              trendDirection="down"
            />
            <MetricCard
              title="Tasks"
              value="12"
              description={
                role === "Worker" ? "Assigned to you" : "Pending completion"
              }
              icon={<ListChecks className="h-5 w-5 text-orange-500" />}
              trend="4 due today"
              trendDirection="neutral"
            />
            <MetricCard
              title="Yield Forecast"
              value="4.2"
              description="Tons per hectare (est.)"
              icon={<BarChart3 className="h-5 w-5 text-purple-500" />}
              trend="+0.3"
              trendDirection="up"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest updates from the farm</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <ActivityItem
                    title="Irrigation completed"
                    description="Field B3 irrigation cycle completed"
                    timestamp="2 hours ago"
                    icon={<CloudRain className="h-4 w-4" />}
                  />
                  <ActivityItem
                    title="Fertilizer applied"
                    description="Nitrogen fertilizer applied to Field A2"
                    timestamp="Yesterday"
                    icon={<Tractor className="h-4 w-4" />}
                  />
                  <ActivityItem
                    title="Pest detection alert"
                    description="Possible aphid infestation in Field C1"
                    timestamp="2 days ago"
                    icon={<CropIcon className="h-4 w-4" />}
                  />
                  <ActivityItem
                    title="Harvest scheduled"
                    description="Field A1 scheduled for harvest next week"
                    timestamp="3 days ago"
                    icon={<Calendar className="h-4 w-4" />}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" className="w-full" size="sm">
                  View all activity
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Crop Health Overview</CardTitle>
                <CardDescription>Status across all fields</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <ProgressItem label="Wheat (Field A1)" value={92} />
                  <ProgressItem label="Corn (Field B2)" value={78} />
                  <ProgressItem label="Soybeans (Field C3)" value={85} />
                  <ProgressItem label="Rice (Field D4)" value={65} />
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" className="w-full" size="sm">
                  View detailed reports
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        {/* User Management Tab - Admin only */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                User Management
              </CardTitle>
              <CardDescription>
                Manage system users and their roles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Active</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <UserTableRow
                    name="Sarah Johnson"
                    role="Manager"
                    status="Active"
                    lastActive="Just now"
                  />
                  <UserTableRow
                    name="Michael Chen"
                    role="Worker"
                    status="Active"
                    lastActive="1 hour ago"
                  />
                  <UserTableRow
                    name="Emily Rodriguez"
                    role="Analytics"
                    status="Inactive"
                    lastActive="2 days ago"
                  />
                  <UserTableRow
                    name="David Kim"
                    role="Vendor"
                    status="Active"
                    lastActive="Yesterday"
                  />
                  <UserTableRow
                    name="Lisa Patel"
                    role="Worker"
                    status="Active"
                    lastActive="3 hours ago"
                  />
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline">Add New User</Button>
              <Button variant="outline">Export User List</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Crop Management Tab - Admin and Manager */}
        <TabsContent value="crops" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CropIcon className="mr-2 h-5 w-5" />
                Crop Management
              </CardTitle>
              <CardDescription>
                Monitor and manage all crops and fields
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Field ID</TableHead>
                    <TableHead>Crop Type</TableHead>
                    <TableHead>Planted Date</TableHead>
                    <TableHead>Expected Harvest</TableHead>
                    <TableHead>Health Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <CropTableRow
                    fieldId="A1"
                    cropType="Wheat"
                    plantedDate="Mar 15, 2023"
                    harvestDate="Jul 20, 2023"
                    healthStatus="Excellent"
                  />
                  <CropTableRow
                    fieldId="B2"
                    cropType="Corn"
                    plantedDate="Apr 02, 2023"
                    harvestDate="Aug 15, 2023"
                    healthStatus="Good"
                  />
                  <CropTableRow
                    fieldId="C3"
                    cropType="Soybeans"
                    plantedDate="May 10, 2023"
                    harvestDate="Sep 25, 2023"
                    healthStatus="Good"
                  />
                  <CropTableRow
                    fieldId="D4"
                    cropType="Rice"
                    plantedDate="Apr 20, 2023"
                    harvestDate="Sep 05, 2023"
                    healthStatus="Fair"
                  />
                  <CropTableRow
                    fieldId="E5"
                    cropType="Barley"
                    plantedDate="Mar 25, 2023"
                    harvestDate="Jul 30, 2023"
                    healthStatus="Excellent"
                  />
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline">Add New Field</Button>
              <Button variant="outline">Schedule Treatment</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Tasks Tab - Worker and Manager */}
        <TabsContent value="tasks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ClipboardList className="mr-2 h-5 w-5" />
                Task Management
              </CardTitle>
              <CardDescription>
                {role === "Worker"
                  ? "Your assigned tasks"
                  : "Manage and assign tasks"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>Field</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TaskTableRow
                    task="Apply fertilizer"
                    field="A1"
                    assignedTo="Michael Chen"
                    dueDate="Today"
                    status="Pending"
                  />
                  <TaskTableRow
                    task="Irrigation check"
                    field="B2"
                    assignedTo="Lisa Patel"
                    dueDate="Today"
                    status="In Progress"
                  />
                  <TaskTableRow
                    task="Pest control"
                    field="C3"
                    assignedTo="Michael Chen"
                    dueDate="Tomorrow"
                    status="Pending"
                  />
                  <TaskTableRow
                    task="Soil sampling"
                    field="D4"
                    assignedTo="Lisa Patel"
                    dueDate="Jul 15, 2023"
                    status="Completed"
                  />
                  <TaskTableRow
                    task="Equipment maintenance"
                    field="All"
                    assignedTo="Michael Chen"
                    dueDate="Jul 18, 2023"
                    status="Pending"
                  />
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="flex justify-between">
              {role === "Manager" && (
                <Button variant="outline">Assign New Task</Button>
              )}
              {role === "Worker" && (
                <Button variant="outline">Mark as Complete</Button>
              )}
              <Button variant="outline">Filter Tasks</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Supplies Tab - Vendor only */}
        <TabsContent value="supplies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="mr-2 h-5 w-5" />
                Supply Management
              </CardTitle>
              <CardDescription>
                Manage inventory and supply orders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Reorder Level</TableHead>
                    <TableHead>Last Order Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <SupplyTableRow
                    item="Nitrogen Fertilizer"
                    category="Fertilizer"
                    stock="250 kg"
                    reorderLevel="100 kg"
                    lastOrder="Jun 10, 2023"
                  />
                  <SupplyTableRow
                    item="Pesticide X-200"
                    category="Pesticide"
                    stock="50 L"
                    reorderLevel="20 L"
                    lastOrder="Jun 25, 2023"
                  />
                  <SupplyTableRow
                    item="Corn Seeds Premium"
                    category="Seeds"
                    stock="15 kg"
                    reorderLevel="10 kg"
                    lastOrder="May 15, 2023"
                  />
                  <SupplyTableRow
                    item="Irrigation Pipes"
                    category="Equipment"
                    stock="5 units"
                    reorderLevel="3 units"
                    lastOrder="Apr 20, 2023"
                  />
                  <SupplyTableRow
                    item="Organic Compost"
                    category="Fertilizer"
                    stock="100 kg"
                    reorderLevel="50 kg"
                    lastOrder="Jun 30, 2023"
                  />
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline">Place New Order</Button>
              <Button variant="outline">View Order History</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Analytics Tab - Analytics, Admin, and Manager */}
        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileBarChart className="mr-2 h-5 w-5" />
                Analytics & Reports
              </CardTitle>
              <CardDescription>
                Data-driven insights and performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">
                      Yield Comparison
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="h-[200px] flex items-center justify-center bg-muted/20 rounded-md">
                      <LineChart className="h-16 w-16 text-muted-foreground" />
                      <span className="ml-2 text-muted-foreground">
                        Yield comparison chart
                      </span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">
                      Resource Utilization
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="h-[200px] flex items-center justify-center bg-muted/20 rounded-md">
                      <BarChart3 className="h-16 w-16 text-muted-foreground" />
                      <span className="ml-2 text-muted-foreground">
                        Resource utilization chart
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-4">
                  Key Performance Indicators
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <KpiCard
                    title="Average Yield"
                    value="3.8 tons/ha"
                    change="+5.2%"
                  />
                  <KpiCard
                    title="Resource Efficiency"
                    value="92%"
                    change="+2.1%"
                  />
                  <KpiCard
                    title="Cost per Hectare"
                    value="$1,245"
                    change="-3.5%"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline">Generate Report</Button>
              <Button variant="outline">Export Data</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Settings Tab - Admin only */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5" />
                System Settings
              </CardTitle>
              <CardDescription>
                Configure system-wide settings and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium mb-4">General Settings</h3>
                  <div className="space-y-4">
                    <SettingsItem
                      title="System Notifications"
                      description="Enable email and in-app notifications"
                    />
                    <SettingsItem
                      title="Data Backup"
                      description="Configure automatic data backup schedule"
                    />
                    <SettingsItem
                      title="API Access"
                      description="Manage third-party API integrations"
                    />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">
                    Security Settings
                  </h3>
                  <div className="space-y-4">
                    <SettingsItem
                      title="Password Policy"
                      description="Set password requirements and expiration"
                    />
                    <SettingsItem
                      title="Two-Factor Authentication"
                      description="Configure 2FA requirements for users"
                    />
                    <SettingsItem
                      title="Session Management"
                      description="Set session timeout and concurrent login limits"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="ml-auto">Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Helper Components
const MetricCard = ({
  title,
  value,
  description,
  icon,
  trend,
  trendDirection,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  trend: string;
  trendDirection: "up" | "down" | "neutral";
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
      <CardFooter>
        <p
          className={`text-xs ${trendDirection === "up" ? "text-green-500" : trendDirection === "down" ? "text-red-500" : "text-muted-foreground"}`}
        >
          {trend}
        </p>
      </CardFooter>
    </Card>
  );
};

const ActivityItem = ({
  title,
  description,
  timestamp,
  icon,
}: {
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
}) => {
  return (
    <div className="flex items-start space-x-4">
      <div className="bg-primary/10 p-2 rounded-full">{icon}</div>
      <div className="space-y-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
        <p className="text-xs text-muted-foreground">{timestamp}</p>
      </div>
    </div>
  );
};

const ProgressItem = ({ label, value }: { label: string; value: number }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm text-muted-foreground">{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
};

const UserTableRow = ({
  name,
  role,
  status,
  lastActive,
}: {
  name: string;
  role: string;
  status: "Active" | "Inactive";
  lastActive: string;
}) => {
  return (
    <TableRow>
      <TableCell className="font-medium">{name}</TableCell>
      <TableCell>{role}</TableCell>
      <TableCell>
        <Badge variant={status === "Active" ? "default" : "secondary"}>
          {status}
        </Badge>
      </TableCell>
      <TableCell>{lastActive}</TableCell>
      <TableCell>
        <Button variant="ghost" size="sm">
          Edit
        </Button>
      </TableCell>
    </TableRow>
  );
};

const CropTableRow = ({
  fieldId,
  cropType,
  plantedDate,
  harvestDate,
  healthStatus,
}: {
  fieldId: string;
  cropType: string;
  plantedDate: string;
  harvestDate: string;
  healthStatus: "Excellent" | "Good" | "Fair" | "Poor";
}) => {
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

  return (
    <TableRow>
      <TableCell className="font-medium">{fieldId}</TableCell>
      <TableCell>{cropType}</TableCell>
      <TableCell>{plantedDate}</TableCell>
      <TableCell>{harvestDate}</TableCell>
      <TableCell>
        <div className="flex items-center">
          <div
            className={`w-2 h-2 rounded-full mr-2 ${getHealthStatusColor(healthStatus)}`}
          ></div>
          {healthStatus}
        </div>
      </TableCell>
      <TableCell>
        <Button variant="ghost" size="sm">
          View Details
        </Button>
      </TableCell>
    </TableRow>
  );
};

const TaskTableRow = ({
  task,
  field,
  assignedTo,
  dueDate,
  status,
}: {
  task: string;
  field: string;
  assignedTo: string;
  dueDate: string;
  status: "Pending" | "In Progress" | "Completed";
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-500";
      case "In Progress":
        return "bg-blue-500";
      case "Pending":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <TableRow>
      <TableCell className="font-medium">{task}</TableCell>
      <TableCell>{field}</TableCell>
      <TableCell>{assignedTo}</TableCell>
      <TableCell>{dueDate}</TableCell>
      <TableCell>
        <div className="flex items-center">
          <div
            className={`w-2 h-2 rounded-full mr-2 ${getStatusColor(status)}`}
          ></div>
          {status}
        </div>
      </TableCell>
      <TableCell>
        <Button variant="ghost" size="sm">
          Update
        </Button>
      </TableCell>
    </TableRow>
  );
};

const SupplyTableRow = ({
  item,
  category,
  stock,
  reorderLevel,
  lastOrder,
}: {
  item: string;
  category: string;
  stock: string;
  reorderLevel: string;
  lastOrder: string;
}) => {
  return (
    <TableRow>
      <TableCell className="font-medium">{item}</TableCell>
      <TableCell>{category}</TableCell>
      <TableCell>{stock}</TableCell>
      <TableCell>{reorderLevel}</TableCell>
      <TableCell>{lastOrder}</TableCell>
      <TableCell>
        <Button variant="ghost" size="sm">
          Order
        </Button>
      </TableCell>
    </TableRow>
  );
};

const KpiCard = ({
  title,
  value,
  change,
}: {
  title: string;
  value: string;
  change: string;
}) => {
  const isPositive = change.startsWith("+");

  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-sm font-medium text-muted-foreground">{title}</div>
        <div className="text-2xl font-bold mt-2">{value}</div>
        <div
          className={`text-xs mt-1 ${isPositive ? "text-green-500" : "text-red-500"}`}
        >
          {change} from last season
        </div>
      </CardContent>
    </Card>
  );
};

const SettingsItem = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => {
  return (
    <div className="flex items-center justify-between p-4 border rounded-md">
      <div>
        <h4 className="font-medium">{title}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Button variant="outline" size="sm">
        Configure
      </Button>
    </div>
  );
};

export default RoleDashboard;
