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
import { Label } from "@/components/ui/label";
import {
  Calendar,
  Clock,
  User,
  MapPin,
  AlertCircle,
  CheckCircle,
  Plus,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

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
  workers?: { name: string };
}

interface Field {
  id: string;
  name: string;
}

interface Worker {
  id: string;
  name: string;
}

const TaskManagement: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [currentWorker, setCurrentWorker] = useState<Worker | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    task_type: "",
    priority: "Medium",
    status: "Pending",
    due_date: "",
    estimated_hours: 0,
    field_id: "",
    worker_id: "",
  });

  useEffect(() => {
    if (user) {
      fetchCurrentWorker();
      fetchFields();
      fetchWorkers();
    }
  }, [user]);

  useEffect(() => {
    if (user && currentWorker !== undefined) {
      fetchTasks();
    }
  }, [user, currentWorker]);

  const fetchCurrentWorker = async () => {
    if (!user) return;

    try {
      // Check if the current user has a worker record by email
      const { data, error } = await supabase
        .from("workers")
        .select("*")
        .eq("email", user.email)
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("Error fetching current worker:", error);
      }

      setCurrentWorker(data || null);
    } catch (error) {
      console.error("Error fetching current worker:", error);
      setCurrentWorker(null);
    }
  };

  const fetchTasks = async () => {
    if (!user) return;

    try {
      const userRole = user?.user_metadata?.role || "Worker";
      let query = supabase.from("tasks").select(
        `
          *,
          fields(name),
          workers(name)
        `,
      );

      // If user is a worker, only show tasks assigned to them
      if (userRole === "Worker" && currentWorker) {
        query = query.eq("worker_id", currentWorker.id);
      } else if (userRole === "Worker" && !currentWorker) {
        // If user is a worker but no worker record found, try to find by email
        const { data: workerData } = await supabase
          .from("workers")
          .select("id")
          .eq("email", user.email)
          .single();

        if (workerData) {
          query = query.eq("worker_id", workerData.id);
        } else {
          // No worker record found, return empty tasks
          setTasks([]);
          setLoading(false);
          return;
        }
      } else {
        // For managers, admins, etc., show all tasks they created
        query = query.eq("user_id", user.id);
      }

      const { data, error } = await query.order("due_date", {
        ascending: true,
      });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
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

  const fetchWorkers = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("workers")
        .select("id, name")
        .eq("user_id", user.id);

      if (error) throw error;
      setWorkers(data || []);
    } catch (error) {
      console.error("Error fetching workers:", error);
    }
  };

  const createTask = async () => {
    if (!user) return;

    const userRole = user?.user_metadata?.role || "Worker";

    // Only allow managers and admins to create tasks
    if (userRole === "Worker") {
      alert("Workers cannot create new tasks. Please contact your manager.");
      return;
    }

    try {
      const { error } = await supabase.from("tasks").insert([
        {
          ...newTask,
          user_id: user.id,
          id: crypto.randomUUID(),
        },
      ]);

      if (error) throw error;

      setIsDialogOpen(false);
      setNewTask({
        title: "",
        description: "",
        task_type: "",
        priority: "Medium",
        status: "Pending",
        due_date: "",
        estimated_hours: 0,
        field_id: "",
        worker_id: "",
      });
      fetchTasks();
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  const updateTaskStatus = async (taskId: string, status: string) => {
    try {
      const { error } = await supabase
        .from("tasks")
        .update({ status })
        .eq("id", taskId);

      if (error) throw error;

      // If task is completed and user is a worker, update worker status to Available
      if (
        status === "Completed" &&
        user?.user_metadata?.role === "Worker" &&
        currentWorker
      ) {
        await supabase
          .from("workers")
          .update({ availability_status: "Available" })
          .eq("id", currentWorker.id);
      }

      fetchTasks();
    } catch (error) {
      console.error("Error updating task status:", error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-800";
      case "Medium":
        return "bg-yellow-100 text-yellow-800";
      case "Low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "In Progress":
        return "bg-blue-100 text-blue-800";
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Task Management</h2>
          <p className="text-gray-600">
            {user?.user_metadata?.role === "Worker"
              ? "View and manage your assigned tasks"
              : "Manage and track agricultural tasks"}
          </p>
        </div>
        {user?.user_metadata?.role !== "Worker" && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Task</DialogTitle>
                <DialogDescription>
                  Add a new task to your agricultural management system.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    Title
                  </Label>
                  <Input
                    id="title"
                    value={newTask.title}
                    onChange={(e) =>
                      setNewTask({ ...newTask, title: e.target.value })
                    }
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={newTask.description}
                    onChange={(e) =>
                      setNewTask({ ...newTask, description: e.target.value })
                    }
                    className="col-span-3"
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
                  <Label htmlFor="priority" className="text-right">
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
                  <Label htmlFor="field_id" className="text-right">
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
                  <Label htmlFor="worker_id" className="text-right">
                    Worker
                  </Label>
                  <Select
                    value={newTask.worker_id}
                    onValueChange={(value) =>
                      setNewTask({ ...newTask, worker_id: value })
                    }
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select worker" />
                    </SelectTrigger>
                    <SelectContent>
                      {workers.map((worker) => (
                        <SelectItem key={worker.id} value={worker.id}>
                          {worker.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="due_date" className="text-right">
                    Due Date
                  </Label>
                  <Input
                    id="due_date"
                    type="date"
                    value={newTask.due_date}
                    onChange={(e) =>
                      setNewTask({ ...newTask, due_date: e.target.value })
                    }
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="estimated_hours" className="text-right">
                    Est. Hours
                  </Label>
                  <Input
                    id="estimated_hours"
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
                <Button onClick={createTask}>Create Task</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid gap-4">
        {tasks.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 text-center">
                {user?.user_metadata?.role === "Worker"
                  ? "No tasks assigned to you yet."
                  : "No tasks found. Create your first task to get started."}
              </p>
            </CardContent>
          </Card>
        ) : (
          tasks.map((task) => (
            <Card key={task.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{task.title}</CardTitle>
                    <CardDescription>{task.description}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge className={getPriorityColor(task.priority)}>
                      {task.priority}
                    </Badge>
                    <Badge className={getStatusColor(task.status)}>
                      {task.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span>{task.fields?.name || "No field assigned"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span>{task.workers?.name || "No worker assigned"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>{new Date(task.due_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span>{task.estimated_hours}h</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  {task.status !== "Completed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateTaskStatus(
                          task.id,
                          task.status === "Pending"
                            ? "In Progress"
                            : "Completed",
                        )
                      }
                      disabled={
                        user?.user_metadata?.role === "Worker" &&
                        (!currentWorker || currentWorker.id !== task.worker_id)
                      }
                    >
                      {task.status === "Pending" ? (
                        <>Start Task</>
                      ) : (
                        <>Complete Task</>
                      )}
                    </Button>
                  )}
                  {task.status === "Completed" && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm">Completed</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default TaskManagement;
