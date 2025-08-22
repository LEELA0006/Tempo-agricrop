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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Users,
  Plus,
  Phone,
  Mail,
  DollarSign,
  CheckCircle,
  Clock,
  Edit,
  Trash2,
  Bell,
  UserPlus,
  Activity,
  Calendar,
  MapPin,
  User,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface Worker {
  id: string;
  name: string;
  email: string;
  phone: string;
  skills: string[];
  availability_status: string;
  hourly_rate: number;
  role?: string;
  created_at?: string;
  updated_at?: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  task_type: string;
  priority: string;
  status: string;
  due_date: string;
  estimated_hours: number;
  field_id: string;
  worker_id: string;
  fields?: { name: string };
}

interface Field {
  id: string;
  name: string;
}

interface WorkerStats {
  totalWorkers: number;
  availableWorkers: number;
  busyWorkers: number;
  onLeaveWorkers: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  averageHourlyRate: number;
}

interface NotificationData {
  workerId: string;
  workerName: string;
  workerEmail: string;
  taskTitle: string;
  taskDescription: string;
  dueDate: string;
  fieldName: string;
  priority: string;
}

const WorkforceManagement: React.FC = () => {
  const { user } = useAuth();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [stats, setStats] = useState<WorkerStats>({
    totalWorkers: 0,
    availableWorkers: 0,
    busyWorkers: 0,
    onLeaveWorkers: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    averageHourlyRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAssignTaskDialogOpen, setIsAssignTaskDialogOpen] = useState(false);
  const [isQuickAssignDialogOpen, setIsQuickAssignDialogOpen] = useState(false);
  const [availableWorkers, setAvailableWorkers] = useState<Worker[]>([]);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [newWorker, setNewWorker] = useState({
    name: "",
    email: "",
    phone: "",
    skills: "",
    availability_status: "Available",
    hourly_rate: 0,
    role: "Field Worker",
  });
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    task_type: "",
    priority: "Medium",
    due_date: "",
    estimated_hours: 0,
    field_id: "",
  });

  useEffect(() => {
    if (user) {
      fetchWorkers();
      fetchTasks();
      fetchFields();
    }
  }, [user]);

  useEffect(() => {
    // Filter available workers whenever workers list changes
    const available = workers.filter(
      (worker) => worker.availability_status === "Available",
    );
    setAvailableWorkers(available);
  }, [workers]);

  useEffect(() => {
    calculateStats();
  }, [workers, tasks]);

  const fetchWorkers = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("workers")
        .select("*")
        .eq("user_id", user.id)
        .order("name", { ascending: true });

      if (error) throw error;
      setWorkers(data || []);
    } catch (error) {
      console.error("Error fetching workers:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("tasks")
        .select(
          `
          *,
          fields(name)
        `,
        )
        .eq("user_id", user.id)
        .order("due_date", { ascending: true });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const fetchFields = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("fields")
        .select("id, name")
        .eq("user_id", user.id);

      if (error) throw error;
      setFields(data || []);
    } catch (error) {
      console.error("Error fetching fields:", error);
    }
  };

  const calculateStats = () => {
    const totalWorkers = workers.length;
    const availableWorkers = workers.filter(
      (w) => w.availability_status === "Available",
    ).length;
    const busyWorkers = workers.filter(
      (w) => w.availability_status === "Busy",
    ).length;
    const onLeaveWorkers = workers.filter(
      (w) => w.availability_status === "On Leave",
    ).length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "Completed").length;
    const pendingTasks = tasks.filter((t) => t.status === "Pending").length;
    const averageHourlyRate =
      workers.length > 0
        ? workers.reduce((sum, w) => sum + w.hourly_rate, 0) / workers.length
        : 0;

    setStats({
      totalWorkers,
      availableWorkers,
      busyWorkers,
      onLeaveWorkers,
      totalTasks,
      completedTasks,
      pendingTasks,
      averageHourlyRate,
    });
  };

  const createWorker = async () => {
    if (!user) return;

    try {
      const skillsArray = newWorker.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter((skill) => skill);

      const { error } = await supabase.from("workers").insert([
        {
          ...newWorker,
          skills: skillsArray,
          user_id: user.id,
          id: crypto.randomUUID(),
        },
      ]);

      if (error) throw error;

      setIsDialogOpen(false);
      setNewWorker({
        name: "",
        email: "",
        phone: "",
        skills: "",
        availability_status: "Available",
        hourly_rate: 0,
        role: "Field Worker",
      });
      fetchWorkers();
    } catch (error) {
      console.error("Error creating worker:", error);
    }
  };

  const updateWorker = async () => {
    if (!user || !selectedWorker) return;

    try {
      const skillsArray =
        typeof selectedWorker.skills === "string"
          ? selectedWorker.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter((skill) => skill)
          : selectedWorker.skills;

      const { error } = await supabase
        .from("workers")
        .update({
          name: selectedWorker.name,
          email: selectedWorker.email,
          phone: selectedWorker.phone,
          skills: skillsArray,
          availability_status: selectedWorker.availability_status,
          hourly_rate: selectedWorker.hourly_rate,
          role: selectedWorker.role,
        })
        .eq("id", selectedWorker.id);

      if (error) throw error;

      setIsEditDialogOpen(false);
      setSelectedWorker(null);
      fetchWorkers();
    } catch (error) {
      console.error("Error updating worker:", error);
    }
  };

  const deleteWorker = async (workerId: string) => {
    try {
      const { error } = await supabase
        .from("workers")
        .delete()
        .eq("id", workerId);

      if (error) throw error;
      fetchWorkers();
    } catch (error) {
      console.error("Error deleting worker:", error);
    }
  };

  const assignTaskToWorker = async () => {
    if (!user || !selectedWorker) return;

    try {
      const taskId = crypto.randomUUID();
      const { error } = await supabase.from("tasks").insert([
        {
          ...newTask,
          id: taskId,
          worker_id: selectedWorker.id,
          user_id: user.id,
          status: "Pending",
        },
      ]);

      if (error) throw error;

      // Send notification to worker
      const fieldName =
        fields.find((f) => f.id === newTask.field_id)?.name || "Unknown Field";
      await sendNotificationToWorker({
        workerId: selectedWorker.id,
        workerName: selectedWorker.name,
        workerEmail: selectedWorker.email,
        taskTitle: newTask.title,
        taskDescription: newTask.description,
        dueDate: newTask.due_date,
        fieldName,
        priority: newTask.priority,
      });

      // Update worker status to Busy
      await updateWorkerStatus(selectedWorker.id, "Busy");

      setIsAssignTaskDialogOpen(false);
      setSelectedWorker(null);
      setNewTask({
        title: "",
        description: "",
        task_type: "",
        priority: "Medium",
        due_date: "",
        estimated_hours: 0,
        field_id: "",
      });
      fetchTasks();
      fetchWorkers();
    } catch (error) {
      console.error("Error assigning task to worker:", error);
    }
  };

  const sendNotificationToWorker = async (
    notificationData: NotificationData,
  ) => {
    try {
      // Create a notification record in the database
      const { error: notificationError } = await supabase
        .from("notifications")
        .insert([
          {
            id: crypto.randomUUID(),
            user_id: user?.id,
            worker_id: notificationData.workerId,
            title: `New Task Assignment: ${notificationData.taskTitle}`,
            message: `You have been assigned a new task: ${notificationData.taskTitle} in ${notificationData.fieldName}. Priority: ${notificationData.priority}. Due: ${new Date(notificationData.dueDate).toLocaleDateString()}`,
            type: "task_assignment",
            read: false,
            created_at: new Date().toISOString(),
          },
        ]);

      if (notificationError) {
        console.error("Error creating notification:", notificationError);
      }

      // In a real application, you would also send this to external notification services
      console.log("Notification created for worker:", {
        to: notificationData.workerEmail,
        subject: `New Task Assignment: ${notificationData.taskTitle}`,
        message: `
          Hello ${notificationData.workerName},
          
          You have been assigned a new task:
          
          Task: ${notificationData.taskTitle}
          Description: ${notificationData.taskDescription}
          Field: ${notificationData.fieldName}
          Priority: ${notificationData.priority}
          Due Date: ${new Date(notificationData.dueDate).toLocaleDateString()}
          
          Please log into the system to view more details.
          
          Best regards,
          Slate Agri Management Team
        `,
      });

      // Show success message
      alert(
        `Task assigned and notification sent to ${notificationData.workerName} (${notificationData.workerEmail})`,
      );
    } catch (error) {
      console.error("Error sending notification:", error);
      // Still show success for task assignment even if notification fails
      alert(
        `Task assigned to ${notificationData.workerName}. Notification system encountered an issue.`,
      );
    }
  };

  const updateWorkerStatus = async (workerId: string, status: string) => {
    try {
      const { error } = await supabase
        .from("workers")
        .update({ availability_status: status })
        .eq("id", workerId);

      if (error) throw error;
      fetchWorkers();
    } catch (error) {
      console.error("Error updating worker status:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Available":
        return "bg-green-100 text-green-800";
      case "Busy":
        return "bg-red-100 text-red-800";
      case "On Leave":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Available":
        return <CheckCircle className="h-4 w-4" />;
      case "Busy":
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const filteredWorkers = workers.filter((worker) => {
    const matchesStatus =
      filterStatus === "All" || worker.availability_status === filterStatus;
    const matchesSearch =
      worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worker.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worker.skills.some((skill) =>
        skill.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    return matchesStatus && matchesSearch;
  });

  const getWorkerTasks = (workerId: string) => {
    return tasks.filter((task) => task.worker_id === workerId);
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
      {/* Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Workers
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalWorkers}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Available</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.availableWorkers}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Busy</p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats.busyWorkers}
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg. Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${stats.averageHourlyRate.toFixed(2)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Workforce Management
          </h2>
          <p className="text-gray-600">
            Manage your agricultural workforce and their assignments
          </p>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-green-500" />
              {availableWorkers.length} Available
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4 text-orange-500" />
              {stats.busyWorkers} Busy
            </span>
            <span className="flex items-center gap-1">
              <Activity className="h-4 w-4 text-blue-500" />
              {stats.pendingTasks} Pending Tasks
            </span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="Search workers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64"
          />
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="Available">Available</SelectItem>
              <SelectItem value="Busy">Busy</SelectItem>
              <SelectItem value="On Leave">On Leave</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Worker
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Worker</DialogTitle>
                <DialogDescription>
                  Add a new worker to your agricultural team.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input
                    id="name"
                    value={newWorker.name}
                    onChange={(e) =>
                      setNewWorker({ ...newWorker, name: e.target.value })
                    }
                    className="col-span-3"
                    placeholder="Full name"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={newWorker.email}
                    onChange={(e) =>
                      setNewWorker({ ...newWorker, email: e.target.value })
                    }
                    className="col-span-3"
                    placeholder="email@example.com"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="phone" className="text-right">
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    value={newWorker.phone}
                    onChange={(e) =>
                      setNewWorker({ ...newWorker, phone: e.target.value })
                    }
                    className="col-span-3"
                    placeholder="+1-555-0123"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="skills" className="text-right">
                    Skills
                  </Label>
                  <Input
                    id="skills"
                    value={newWorker.skills}
                    onChange={(e) =>
                      setNewWorker({ ...newWorker, skills: e.target.value })
                    }
                    className="col-span-3"
                    placeholder="Irrigation, Fertilization, Equipment Operation"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="hourly_rate" className="text-right">
                    Hourly Rate
                  </Label>
                  <Input
                    id="hourly_rate"
                    type="number"
                    step="0.25"
                    value={newWorker.hourly_rate}
                    onChange={(e) =>
                      setNewWorker({
                        ...newWorker,
                        hourly_rate: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="col-span-3"
                    placeholder="18.50"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="role" className="text-right">
                    Role
                  </Label>
                  <Select
                    value={newWorker.role}
                    onValueChange={(value) =>
                      setNewWorker({ ...newWorker, role: value })
                    }
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Field Worker">Field Worker</SelectItem>
                      <SelectItem value="Equipment Operator">
                        Equipment Operator
                      </SelectItem>
                      <SelectItem value="Supervisor">Supervisor</SelectItem>
                      <SelectItem value="Specialist">Specialist</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={createWorker}>Add Worker</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog
            open={isQuickAssignDialogOpen}
            onOpenChange={setIsQuickAssignDialogOpen}
          >
            <DialogTrigger asChild>
              <Button
                variant="outline"
                disabled={availableWorkers.length === 0}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Quick Assign Task
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>

      {/* Edit Worker Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Worker</DialogTitle>
            <DialogDescription>
              Update worker information and details.
            </DialogDescription>
          </DialogHeader>
          {selectedWorker && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_name" className="text-right">
                  Name
                </Label>
                <Input
                  id="edit_name"
                  value={selectedWorker.name}
                  onChange={(e) =>
                    setSelectedWorker({
                      ...selectedWorker,
                      name: e.target.value,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_email" className="text-right">
                  Email
                </Label>
                <Input
                  id="edit_email"
                  type="email"
                  value={selectedWorker.email}
                  onChange={(e) =>
                    setSelectedWorker({
                      ...selectedWorker,
                      email: e.target.value,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_phone" className="text-right">
                  Phone
                </Label>
                <Input
                  id="edit_phone"
                  value={selectedWorker.phone}
                  onChange={(e) =>
                    setSelectedWorker({
                      ...selectedWorker,
                      phone: e.target.value,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_skills" className="text-right">
                  Skills
                </Label>
                <Input
                  id="edit_skills"
                  value={
                    Array.isArray(selectedWorker.skills)
                      ? selectedWorker.skills.join(", ")
                      : selectedWorker.skills
                  }
                  onChange={(e) =>
                    setSelectedWorker({
                      ...selectedWorker,
                      skills: e.target.value.split(", "),
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_hourly_rate" className="text-right">
                  Hourly Rate
                </Label>
                <Input
                  id="edit_hourly_rate"
                  type="number"
                  step="0.25"
                  value={selectedWorker.hourly_rate}
                  onChange={(e) =>
                    setSelectedWorker({
                      ...selectedWorker,
                      hourly_rate: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_status" className="text-right">
                  Status
                </Label>
                <Select
                  value={selectedWorker.availability_status}
                  onValueChange={(value) =>
                    setSelectedWorker({
                      ...selectedWorker,
                      availability_status: value,
                    })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Available">Available</SelectItem>
                    <SelectItem value="Busy">Busy</SelectItem>
                    <SelectItem value="On Leave">On Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={updateWorker}>Update Worker</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Task Dialog */}
      <Dialog
        open={isAssignTaskDialogOpen}
        onOpenChange={setIsAssignTaskDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Assign Task to {selectedWorker?.name}</DialogTitle>
            <DialogDescription>
              Create and assign a new task to this worker. A notification will
              be sent automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="task_title" className="text-right">
                Title
              </Label>
              <Input
                id="task_title"
                value={newTask.title}
                onChange={(e) =>
                  setNewTask({ ...newTask, title: e.target.value })
                }
                className="col-span-3"
                placeholder="Task title"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="task_description" className="text-right">
                Description
              </Label>
              <Textarea
                id="task_description"
                value={newTask.description}
                onChange={(e) =>
                  setNewTask({ ...newTask, description: e.target.value })
                }
                className="col-span-3"
                placeholder="Task description"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="task_type" className="text-right">
                Type
              </Label>
              <Input
                id="task_type"
                value={newTask.task_type}
                onChange={(e) =>
                  setNewTask({ ...newTask, task_type: e.target.value })
                }
                className="col-span-3"
                placeholder="e.g., Irrigation, Fertilization"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="task_priority" className="text-right">
                Priority
              </Label>
              <Select
                value={newTask.priority}
                onValueChange={(value) =>
                  setNewTask({ ...newTask, priority: value })
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="task_field" className="text-right">
                Field
              </Label>
              <Select
                value={newTask.field_id}
                onValueChange={(value) =>
                  setNewTask({ ...newTask, field_id: value })
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select field" />
                </SelectTrigger>
                <SelectContent>
                  {fields.map((field) => (
                    <SelectItem key={field.id} value={field.id}>
                      {field.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="task_due_date" className="text-right">
                Due Date
              </Label>
              <Input
                id="task_due_date"
                type="date"
                value={newTask.due_date}
                onChange={(e) =>
                  setNewTask({ ...newTask, due_date: e.target.value })
                }
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="task_hours" className="text-right">
                Est. Hours
              </Label>
              <Input
                id="task_hours"
                type="number"
                value={newTask.estimated_hours}
                onChange={(e) =>
                  setNewTask({
                    ...newTask,
                    estimated_hours: parseFloat(e.target.value) || 0,
                  })
                }
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={assignTaskToWorker}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Bell className="h-4 w-4 mr-2" />
              Assign & Notify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Assign Task Dialog */}
      <Dialog
        open={isQuickAssignDialogOpen}
        onOpenChange={setIsQuickAssignDialogOpen}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Quick Task Assignment</DialogTitle>
            <DialogDescription>
              Quickly assign a task to any available worker. Only workers with
              "Available" status are shown.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="quick_worker" className="text-right">
                Worker
              </Label>
              <Select
                value={selectedWorker?.id || ""}
                onValueChange={(value) => {
                  const worker = availableWorkers.find((w) => w.id === value);
                  setSelectedWorker(worker || null);
                }}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select available worker" />
                </SelectTrigger>
                <SelectContent>
                  {availableWorkers.map((worker) => (
                    <SelectItem key={worker.id} value={worker.id}>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        <span>{worker.name}</span>
                        <Badge variant="secondary" className="ml-2 text-xs">
                          ${worker.hourly_rate}/hr
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedWorker && (
              <div className="col-span-4 p-3 bg-blue-50 rounded-md">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">{selectedWorker.name}</span>
                  <Badge className="bg-green-100 text-green-800 ml-2">
                    {selectedWorker.availability_status}
                  </Badge>
                </div>
                <div className="mt-2 text-xs text-gray-600">
                  <div className="flex items-center gap-4">
                    <span>📧 {selectedWorker.email}</span>
                    <span>📞 {selectedWorker.phone}</span>
                    <span>💰 ${selectedWorker.hourly_rate}/hour</span>
                  </div>
                  {selectedWorker.skills &&
                    selectedWorker.skills.length > 0 && (
                      <div className="mt-1">
                        <span className="font-medium">Skills: </span>
                        {selectedWorker.skills.join(", ")}
                      </div>
                    )}
                </div>
              </div>
            )}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="quick_task_title" className="text-right">
                Title
              </Label>
              <Input
                id="quick_task_title"
                value={newTask.title}
                onChange={(e) =>
                  setNewTask({ ...newTask, title: e.target.value })
                }
                className="col-span-3"
                placeholder="Task title"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="quick_task_description" className="text-right">
                Description
              </Label>
              <Textarea
                id="quick_task_description"
                value={newTask.description}
                onChange={(e) =>
                  setNewTask({ ...newTask, description: e.target.value })
                }
                className="col-span-3"
                placeholder="Task description"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid grid-cols-2 items-center gap-2">
                <Label htmlFor="quick_task_type" className="text-right text-sm">
                  Type
                </Label>
                <Input
                  id="quick_task_type"
                  value={newTask.task_type}
                  onChange={(e) =>
                    setNewTask({ ...newTask, task_type: e.target.value })
                  }
                  placeholder="e.g., Irrigation"
                />
              </div>
              <div className="grid grid-cols-2 items-center gap-2">
                <Label
                  htmlFor="quick_task_priority"
                  className="text-right text-sm"
                >
                  Priority
                </Label>
                <Select
                  value={newTask.priority}
                  onValueChange={(value) =>
                    setNewTask({ ...newTask, priority: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid grid-cols-2 items-center gap-2">
                <Label
                  htmlFor="quick_task_field"
                  className="text-right text-sm"
                >
                  Field
                </Label>
                <Select
                  value={newTask.field_id}
                  onValueChange={(value) =>
                    setNewTask({ ...newTask, field_id: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select field" />
                  </SelectTrigger>
                  <SelectContent>
                    {fields.map((field) => (
                      <SelectItem key={field.id} value={field.id}>
                        {field.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 items-center gap-2">
                <Label
                  htmlFor="quick_task_hours"
                  className="text-right text-sm"
                >
                  Est. Hours
                </Label>
                <Input
                  id="quick_task_hours"
                  type="number"
                  value={newTask.estimated_hours}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      estimated_hours: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="Hours"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="quick_task_due_date" className="text-right">
                Due Date
              </Label>
              <Input
                id="quick_task_due_date"
                type="date"
                value={newTask.due_date}
                onChange={(e) =>
                  setNewTask({ ...newTask, due_date: e.target.value })
                }
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsQuickAssignDialogOpen(false);
                setSelectedWorker(null);
                setNewTask({
                  title: "",
                  description: "",
                  task_type: "",
                  priority: "Medium",
                  due_date: "",
                  estimated_hours: 0,
                  field_id: "",
                });
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedWorker) {
                  assignTaskToWorker();
                  setIsQuickAssignDialogOpen(false);
                }
              }}
              disabled={!selectedWorker || !newTask.title || !newTask.field_id}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Bell className="h-4 w-4 mr-2" />
              Assign & Notify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredWorkers.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <Users className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500 text-center">
                  No workers found. Add your first worker to get started.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredWorkers.map((worker) => {
            const workerTasks = getWorkerTasks(worker.id);
            const activeTasks = workerTasks.filter(
              (t) => t.status !== "Completed",
            ).length;
            const completedTasks = workerTasks.filter(
              (t) => t.status === "Completed",
            ).length;

            return (
              <Card
                key={worker.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src="" alt={worker.name} />
                      <AvatarFallback>
                        {worker.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{worker.name}</CardTitle>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(worker.availability_status)}
                        <Badge
                          className={getStatusColor(worker.availability_status)}
                        >
                          {worker.availability_status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="h-4 w-4" />
                      <span>{worker.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="h-4 w-4" />
                      <span>{worker.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <DollarSign className="h-4 w-4" />
                      <span>${worker.hourly_rate}/hour</span>
                    </div>
                  </div>

                  {worker.skills && worker.skills.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700">
                        Skills:
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {worker.skills.map((skill, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="text-xs"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Tasks:</span>
                      <div className="flex gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {activeTasks} Active
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {completedTasks} Done
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedWorker(worker);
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
                        setSelectedWorker(worker);
                        setIsAssignTaskDialogOpen(true);
                      }}
                      className="flex-1 min-w-0 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                      disabled={worker.availability_status === "On Leave"}
                    >
                      <UserPlus className="h-3 w-3 mr-1" />
                      Assign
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
                          <AlertDialogTitle>Delete Worker</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete {worker.name}? This
                            action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteWorker(worker.id)}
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

export default WorkforceManagement;
