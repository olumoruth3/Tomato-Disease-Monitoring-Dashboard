import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Battery,
  BatteryCharging,
  MapPin,
  AlertTriangle,
  User,
  Sprout,
  RefreshCw,
  Navigation,
  Droplets,
  Video,
  X,
  Maximize2,
  Camera,
  Package,
  AlertCircle,
  CheckCircle,
  Shield,
  Bell,
  Clock,
  Wifi,
  WifiOff,
  Plus,
  History,
  FlaskConical,
  Tractor,
  Eye,
  Check,
  Search,
} from "lucide-react";

// ========== TYPES ==========
interface DiseaseAlert {
  id: number;
  name: string;
  time: string;
  severity: "low" | "medium" | "high";
  location: string;
  coordinates: { x: number; y: number };
  imageUrl: string;
  confidence: number;
  sprayTriggered: boolean;
  pesticideUsed?: string;
  read: boolean;
}

interface SprayRecord {
  id: number;
  time: string;
  disease: string;
  action: string;
  location: string;
  pesticideUsed?: string;
  amountMl: number;
}

interface RobotPosition {
  x: number;
  y: number;
}

interface PesticideContainer {
  id: number;
  name: string;
  disease: string;
  currentMl: number;
  capacityMl: number;
  levelPercent: number;
  isInstalled: boolean;
}

interface RefillLog {
  id: number;
  containerId: number;
  containerName: string;
  amountMl: number;
  newLevelMl: number;
  timestamp: string;
  refilledBy: string;
}

interface UnknownObject {
  id: number;
  time: string;
  location: string;
  imageUrl: string;
  status: "pending" | "investigated";
  coordinates: { x: number; y: number };
  read: boolean;
}

interface Notification {
  id: number;
  type: "detection" | "low_pesticide" | "spray_complete" | "unknown_object" | "refill_needed";
  title: string;
  message: string;
  time: string;
  read: boolean;
  relatedId?: number;
}
interface DiseaseMarker {
  x: number;
  y: number;
  type: "Late Blight" | "Early Blight" | "Septoria Leaf Spot";
}


// ========== MOCK DATA (Replace with API calls) ==========
const generateMockData = () => {
  return {
    robotStatus: {
      battery: 78,
      mode: "Scouting",
      connection: "Online",
      lastUpdated: new Date().toLocaleTimeString(),
    },
    pesticideContainers: [
      { id: 1, name: "Copper Fungicide", disease: "Late Blight", currentMl: 650, capacityMl: 1000, levelPercent: 65, isInstalled: true },
      { id: 2, name: "Mancozeb", disease: "Early Blight", currentMl: 420, capacityMl: 1000, levelPercent: 42, isInstalled: true },
      { id: 3, name: "Not Installed", disease: "Septoria Leaf Spot", currentMl: 0, capacityMl: 1000, levelPercent: 0, isInstalled: false },
    ] as PesticideContainer[],
  };
};

// ========== MAIN APP COMPONENT ==========
export default function App() {
  // State
  const [currentTime, setCurrentTime] = useState(new Date());
  const [robotPosition, setRobotPosition] = useState<RobotPosition>({ x: 45, y: 60 });
  const [selectedImage, setSelectedImage] = useState<{
    url: string;
    title: string;
    confidence?: number;
    type: "disease" | "unknown";
  } | null>(null);
  const [cameraStatus] = useState<"Streaming" | "Offline">("Streaming");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRefillModal, setShowRefillModal] = useState(false);
  const [selectedContainerForRefill, setSelectedContainerForRefill] = useState<PesticideContainer | null>(null);
  const [refillAmount, setRefillAmount] = useState("");
  const [refillHistory, setRefillHistory] = useState<RefillLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [pesticideContainers, setPesticideContainers] = useState<PesticideContainer[]>(generateMockData().pesticideContainers);
  const [diseaseAlerts, setDiseaseAlerts] = useState<DiseaseAlert[]>([]);
  const [unknownObjects, setUnknownObjects] = useState<UnknownObject[]>([]);
  const [sprayRecords, setSprayRecords] = useState<SprayRecord[]>([]);
  const [isSpraying, setIsSpraying] = useState(false);
  const [sprayTarget, setSprayTarget] = useState<string | null>(null);
  const [robotConnection, setRobotConnection] = useState<"Online" | "Offline">("Online");

  // Load initial mock data
  useEffect(() => {
    // Initial disease alerts
    const initialAlerts: DiseaseAlert[] = [
      {
        id: 1,
        name: "Late Blight",
        time: new Date(Date.now() - 10 * 60000).toLocaleTimeString(),
        severity: "high",
        location: "Lorem Ipsum",
        coordinates: { x: 30, y: 45 },
        imageUrl: "https://blogs.cornell.edu/livegpath/files/2021/02/late_blight_tomato_leaf3x1200-1024x873.jpg",
        confidence: 94,
        sprayTriggered: true,
        pesticideUsed: "Copper Fungicide",
        read: false,
      },
      {
        id: 2,
        name: "Early Blight",
        time: new Date(Date.now() - 25 * 60000).toLocaleTimeString(),
        severity: "medium",
        location: "Lorem Ipsum",
        coordinates: { x: 60, y: 30 },
        imageUrl: "https://blogs.cornell.edu/livegpath/files/2021/02/early_blight_leafcux1200.jpg",
        confidence: 87,
        sprayTriggered: true,
        pesticideUsed: "Mancozeb",
        read: false,
      },
      {
        id: 3,
        name: "Septoria Leaf Spot",
        time: new Date(Date.now() - 2 * 3600000).toLocaleTimeString(),
        severity: "medium",
        location: "Lorem Ipsum",
        coordinates: { x: 75, y: 70 },
        imageUrl: "https://www.missouribotanicalgarden.org/Portals/0/Gardening/Gardening%20Help/images/Pests/Septoria_Leaf_Spot_of_Tomato186.jpg",
        confidence: 79,
        sprayTriggered: false,
        read: false,
      },
    ];
    setDiseaseAlerts(initialAlerts);

    // Initial unknown objects
    const initialUnknowns: UnknownObject[] = [
      {
        id: 1,
        time: new Date(Date.now() - 45 * 60000).toLocaleTimeString(),
        location: "Lorem Ipsum",
        imageUrl: "https://media.istockphoto.com/id/162814299/photo/cherry-tomatoes.webp?a=1&b=1&s=612x612&w=0&k=20&c=GEsfqwYXYIWmieQIHQsZWXk5-e2hR9VsCZL0RsuS4Z4=",
        status: "pending",
        coordinates: { x: 15, y: 25 },
        read: false,
      },
    ];
    setUnknownObjects(initialUnknowns);

    // Initial spray records
    const initialSprayRecords: SprayRecord[] = [
      { id: 1, time: "14:23", disease: "Late Blight", action: "Sprayed", location: "Lorem Ipsum", pesticideUsed: "Copper Fungicide", amountMl: 250 },
      { id: 2, time: "13:45", disease: "Early Blight", action: "Sprayed", location: "Lorem Ipsum", pesticideUsed: "Mancozeb", amountMl: 200 },
      { id: 3, time: "12:15", disease: "Septoria Leaf Spot", action: "No Pesticide", location: "Lorem Ipsum", amountMl: 0 },
    ];
    setSprayRecords(initialSprayRecords);

    // Initial refill logs
    const initialRefills: RefillLog[] = [
      { id: 1, containerId: 1, containerName: "Copper Fungicide", amountMl: 500, newLevelMl: 650, timestamp: "2024-03-15 08:30", refilledBy: "John" },
      { id: 2, containerId: 2, containerName: "Mancozeb", amountMl: 300, newLevelMl: 420, timestamp: "2024-03-14 16:20", refilledBy: "John" },
    ];
    setRefillHistory(initialRefills);

    // Build notifications from alerts and unknowns
    const initialNotifications: Notification[] = [
      { id: 1, type: "detection", title: "Late Blight Detected", message: "94% confidence at Grid C4. Sprayed with Copper Fungicide.", time: "10 min ago", read: false, relatedId: 1 },
      { id: 2, type: "detection", title: "Early Blight Detected", message: "87% confidence at Grid B2. Sprayed with Mancozeb.", time: "25 min ago", read: false, relatedId: 2 },
      { id: 3, type: "detection", title: "Septoria Leaf Spot", message: "No pesticide available. Farmer notified.", time: "2 hours ago", read: false, relatedId: 3 },
      { id: 4, type: "unknown_object", title: "Unknown Object Detected", message: "Photo captured at Grid D3 for investigation.", time: "45 min ago", read: false, relatedId: 1 },
      { id: 5, type: "low_pesticide", title: "Low Pesticide Alert", message: "Mancozeb is below 50%. Consider refilling soon.", time: "1 hour ago", read: false },
    ];
    setNotifications(initialNotifications);
  }, []);

  // Simulate robot movement and new detections
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setRobotPosition((prev) => ({
        x: Math.min(95, Math.max(5, prev.x + (Math.random() - 0.5) * 3)),
        y: Math.min(95, Math.max(5, prev.y + (Math.random() - 0.5) * 3)),
      }));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Handle refill submission
  const handleRefill = () => {
    if (!selectedContainerForRefill || !refillAmount) return;
    const amount = parseInt(refillAmount);
    if (isNaN(amount) || amount <= 0) return;

    setPesticideContainers(prev =>
      prev.map(container =>
        container.id === selectedContainerForRefill.id
          ? {
            ...container,
            currentMl: Math.min(container.capacityMl, container.currentMl + amount),
            levelPercent: Math.min(100, ((container.currentMl + amount) / container.capacityMl) * 100),
          }
          : container
      )
    );

    const newContainer = pesticideContainers.find(c => c.id === selectedContainerForRefill.id);
    const newLevel = newContainer ? Math.min(newContainer.capacityMl, newContainer.currentMl + amount) : amount;

    const newLog: RefillLog = {
      id: refillHistory.length + 1,
      containerId: selectedContainerForRefill.id,
      containerName: selectedContainerForRefill.name,
      amountMl: amount,
      newLevelMl: newLevel,
      timestamp: new Date().toLocaleString(),
      refilledBy: "Farmer",
    };
    setRefillHistory([newLog, ...refillHistory]);

    // Add notification for refill
    const refillNotification: Notification = {
      id: notifications.length + 1,
      type: "refill_needed",
      title: "Pesticide Refilled",
      message: `${selectedContainerForRefill.name} refilled with ${amount}ml. New level: ${newLevel}ml.`,
      time: "Just now",
      read: false,
    };
    setNotifications([refillNotification, ...notifications]);

    setShowRefillModal(false);
    setSelectedContainerForRefill(null);
    setRefillAmount("");
  };

  // Mark notification as read
  const markNotificationRead = (id: number) => {
    setNotifications(prev =>
      prev.map(notif => (notif.id === id ? { ...notif, read: true } : notif))
    );
  };

  // Mark all as read
  const markAllRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
    setDiseaseAlerts(prev =>
      prev.map(alert => ({ ...alert, read: true }))
    );
    setUnknownObjects(prev =>
      prev.map(obj => ({ ...obj, read: true }))
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Simulate spray action
  const simulateSpray = (disease: string, pesticideName: string, containerId: number) => {
    setIsSpraying(true);
    setSprayTarget(disease);
    setTimeout(() => {
      setPesticideContainers(prev =>
        prev.map(container =>
          container.id === containerId
            ? {
              ...container,
              currentMl: Math.max(0, container.currentMl - 50),
              levelPercent: Math.max(0, ((container.currentMl - 50) / container.capacityMl) * 100),
            }
            : container
        )
      );
      setIsSpraying(false);
      setSprayTarget(null);
    }, 2000);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "text-red-600 bg-red-50";
      case "medium": return "text-yellow-600 bg-yellow-50";
      case "low": return "text-green-600 bg-green-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const diseaseMarkers: DiseaseMarker[] = [
    { x: 30, y: 45, type: "Late Blight" },
    { x: 60, y: 30, type: "Early Blight" },
    { x: 75, y: 70, type: "Septoria Leaf Spot" },
    { x: 20, y: 80, type: "Early Blight" },
  ];

  const getDiseaseColor = (diseaseType: string) => {
    switch (diseaseType) {
      case "Late Blight":
        return "bg-red-500";
      case "Early Blight":
        return "bg-yellow-500";
      case "Septoria Leaf Spot":
        return "bg-orange-500";
      default:
        return "bg-gray-500";
    }
  };


  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "detection": return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case "low_pesticide": return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case "spray_complete": return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "unknown_object": return <Camera className="w-4 h-4 text-purple-500" />;
      case "refill_needed": return <Package className="w-4 h-4 text-blue-500" />;
      default: return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Spraying Overlay */}
      <AnimatePresence>
        {isSpraying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-green-500/20" />
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl p-6 text-center z-10"
            >
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                <Droplets className="w-12 h-12 text-green-600 mx-auto mb-3" />
              </motion.div>
              <p className="font-semibold text-gray-900">Spraying {sprayTarget}...</p>
              <p className="text-sm text-gray-600">Applying pesticide</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Sprout className="w-6 h-6 text-green-700" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">AgriBot Dashboard</h1>
                <p className="text-xs text-gray-500">Autonomous Tomato Disease Monitoring & Control</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Connection Status */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
                {robotConnection === "Online" ? (
                  <Wifi className="w-4 h-4 text-green-600" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-600" />
                )}
                <span className={`text-sm font-medium ${robotConnection === "Online" ? "text-green-600" : "text-red-600"}`}>
                  {robotConnection}
                </span>
              </div>

              {/* Notification Bell */}
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Bell className="w-5 h-5 text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </motion.button>

                {/* Notification Dropdown */}
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden"
                    >
                      <div className="p-3 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">Notifications</h3>
                        <button
                          onClick={markAllRead}
                          className="text-xs text-blue-600 hover:text-blue-800"
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-gray-500 text-sm">
                            No notifications
                          </div>
                        ) : (
                          notifications.map(notif => (
                            <div
                              key={notif.id}
                              className={`p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${!notif.read ? "bg-blue-50" : ""}`}
                              onClick={() => markNotificationRead(notif.id)}
                            >
                              <div className="flex gap-2">
                                <div className="flex-shrink-0 mt-0.5">
                                  {getNotificationIcon(notif.type)}
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-900">{notif.title}</p>
                                  <p className="text-xs text-gray-600 mt-0.5">{notif.message}</p>
                                  <p className="text-xs text-gray-400 mt-1">{notif.time}</p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <RefreshCw className="w-5 h-5 text-gray-600" />
              </motion.button>

              <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Dashboard */}
      <div className="p-6">
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-green-700 font-medium">Detections Today</p><p className="text-2xl font-bold text-green-900">{diseaseAlerts.length}</p></div>
              <AlertTriangle className="w-8 h-8 text-green-600 opacity-70" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200 p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-blue-700 font-medium">Spray Actions</p><p className="text-2xl font-bold text-blue-900">{sprayRecords.filter(s => s.action === "Sprayed").length}</p></div>
              <Droplets className="w-8 h-8 text-blue-600 opacity-70" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200 p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-purple-700 font-medium">Unknown Objects</p><p className="text-2xl font-bold text-purple-900">{unknownObjects.filter(u => u.status === "pending").length}</p></div>
              <Camera className="w-8 h-8 text-purple-600 opacity-70" />
            </div>
          </div>
          {/* <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200 p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-amber-700 font-medium">Area Covered</p><p className="text-2xl font-bold text-amber-900">2.4 acres</p></div>
              <Tractor className="w-8 h-8 text-amber-600 opacity-70" />
            </div>
          </div> */}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Robot Status & Pesticide Containers */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Robot Status</h2>
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-2 h-2 bg-green-500 rounded-full"
                />
                <span className="text-sm text-green-600 font-medium">Online</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Battery</span>
                  <span className="font-semibold text-gray-900">78%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full w-[78%] bg-green-500 rounded-full" />
                </div>
                <div className="flex items-center gap-2 mt-2"><Battery className="w-4 h-4 text-green-600" /><span className="text-xs text-gray-500">Good</span></div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Mode</span>
                  <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">Scouting</span>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Update</span>
                  <span className="text-sm text-gray-900">{currentTime.toLocaleTimeString()}</span>
                </div>
              </div>

              {/* Pesticide Containers */}
              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2"><Package className="w-4 h-4 text-gray-600" /><span className="text-sm font-medium text-gray-700">Containers</span></div>
                  <button className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"><History className="w-3 h-3" /> Logs</button>
                </div>
                <div className="space-y-3">
                  {pesticideContainers.map(container => (
                    <div key={container.id} className={`p-3 rounded-lg ${container.isInstalled ? "bg-gray-50" : "bg-gray-100 opacity-60"}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-800">{container.name}</span>
                        <span className="text-xs text-gray-500">{container.currentMl}/{container.capacityMl}ml</span>
                      </div>
                      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
                        <div className={`h-full rounded-full ${container.levelPercent > 50 ? "bg-green-500" : container.levelPercent > 20 ? "bg-yellow-500" : "bg-red-500"}`} style={{ width: `${container.levelPercent}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">For: {container.disease}</span>
                        {container.isInstalled && (
                          <button
                            onClick={() => { setSelectedContainerForRefill(container); setShowRefillModal(true); }}
                            className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Refill
                          </button>
                        )}
                        {!container.isInstalled && <span className="text-gray-400 text-xs">Not installed</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Field Map */}
          {/* Map Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6"
          >
            <h2 className="font-semibold text-gray-900 mb-4">
              Field Map
            </h2>

            {/* Legend */}
            <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full ring-2 ring-white shadow" />
                  <span className="text-gray-700">
                    Late Blight
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full ring-2 ring-white shadow" />
                  <span className="text-gray-700">
                    Early Blight
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full ring-2 ring-white shadow" />
                  <span className="text-gray-700">
                    Septoria Leaf Spot
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full ring-2 ring-white shadow" />
                  <span className="text-gray-700">
                    Robot Position
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full ring-2 ring-white shadow" />
                  <span className="text-gray-700">
                    Unknown Object
                  </span>
                </div>
              </div>
            </div>

            <div className="relative bg-green-50 rounded-lg h-80 overflow-hidden">
              {/* Field rows */}
              <svg className="absolute inset-0 w-full h-full">
                {[...Array(12)].map((_, i) => (
                  <line
                    key={i}
                    x1="5%"
                    y1={`${10 + i * 7}%`}
                    x2="95%"
                    y2={`${10 + i * 7}%`}
                    stroke="#d1d5db"
                    strokeWidth="2"
                    strokeDasharray="8,4"
                  />
                ))}
              </svg>

              {/* Disease markers */}
              {diseaseMarkers.map((marker, idx) => (
                <motion.div
                  key={idx}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5 + idx * 0.1 }}
                  className="absolute"
                  style={{
                    left: `${marker.x}%`,
                    top: `${marker.y}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <div
                    className={`w-4 h-4 rounded-full ${getDiseaseColor(marker.type)} ring-4 ring-white shadow-lg cursor-pointer`}
                    title={marker.type}
                  />
                </motion.div>
              ))}

              {/* Unknown object marker */}
              <div
                className="absolute"
                style={{
                  left: "15%",
                  top: "25%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div className="w-4 h-4 rounded-full bg-purple-500 ring-4 ring-white shadow-lg cursor-pointer animate-pulse" />
              </div>

              {/* Robot position */}
              <motion.div
                animate={{
                  left: `${robotPosition.x}%`,
                  top: `${robotPosition.y}%`,
                }}
                transition={{ duration: 2, ease: "easeInOut" }}
                className="absolute"
                style={{ transform: "translate(-50%, -50%)" }}
              >
                <div className="relative">
                  <motion.div
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.5, 0, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                    }}
                    className="absolute inset-0 w-8 h-8 bg-blue-400 rounded-full -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2"
                  />
                  <div className="relative w-4 h-4 bg-blue-500 rounded-full ring-4 ring-white shadow-lg flex items-center justify-center">
                    <Navigation className="w-2 h-2 text-white" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Map Controls */}
            {/* <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3" />
                <span>Rows 1-12 | Sections A-C</span>
              </div>
              <div className="flex items-center gap-2">
                <Wind className="w-3 h-3" />
                <span>Wind: 12 km/h</span>
                <Thermometer className="w-3 h-3 ml-2" />
                <span>28°C</span>
                <CloudRain className="w-3 h-3 ml-2" />
                <span>Humidity: 65%</span>
              </div>
            </div> */}
          </motion.div>
        </div>

        {/* Detection Logs & Unknown Objects */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Disease Alerts */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-500" /> Detection Logs</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {diseaseAlerts.map(alert => (
                <div key={alert.id} className="p-3 border border-gray-200 rounded-lg hover:shadow-md transition-all cursor-pointer" onClick={() => setSelectedImage({ url: alert.imageUrl, title: alert.name, confidence: alert.confidence, type: "disease" })}>
                  <div className="flex gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100"><img src={alert.imageUrl} className="w-full h-full object-cover" alt={alert.name} /></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>{alert.severity}</span><span className="font-medium text-gray-900 text-sm">{alert.name}</span></div>{alert.sprayTriggered ? <span className="text-xs text-green-600"><CheckCircle className="w-3 h-3 inline" /> Sprayed</span> : <span className="text-xs text-amber-600"><AlertCircle className="w-3 h-3 inline" /> No pesticide</span>}</div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1"><MapPin className="w-3 h-3" /><span>{alert.location}</span></div>
                      <div className="flex justify-between items-center mt-1"><span className="text-xs text-gray-400">{alert.time}</span><span className="text-xs font-medium text-gray-700">{alert.confidence}% conf.</span></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Unknown Objects */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-purple-500" /> Unknown Objects</h2>
            <div className="space-y-3">
              {unknownObjects.map(obj => (
                <div key={obj.id} className="p-3 border border-purple-200 rounded-lg bg-purple-50/30">
                  <div className="flex gap-3">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 cursor-pointer" onClick={() => setSelectedImage({ url: obj.imageUrl, title: `Unknown Object at ${obj.location}`, type: "unknown" })}><img src={obj.imageUrl} className="w-full h-full object-cover" alt="Unknown" /></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between"><span className="font-medium text-gray-900 text-sm">Unidentified Object</span><span className={`text-xs px-2 py-0.5 rounded-full ${obj.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>{obj.status === "pending" ? "Review needed" : "Investigated"}</span></div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 my-1"><MapPin className="w-3 h-3" /><span>{obj.location}</span><Clock className="w-3 h-3 ml-1" /><span>{obj.time}</span></div>
                      <div className="flex gap-2 mt-1"><button className="text-xs text-blue-600" onClick={() => { setUnknownObjects(prev => prev.map(o => o.id === obj.id ? { ...o, status: "investigated" } : o)); }}><Check className="w-3 h-3 inline" /> Mark Investigated</button><button className="text-xs text-gray-500">Ignore</button></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Spray Records & Refill Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Droplets className="w-5 h-5 text-blue-500" /> Spray Records</h2>
            <div className="overflow-x-auto max-h-80 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-white"><tr className="border-b"><th className="text-left py-2 text-gray-600">Time</th><th className="text-left text-gray-600">Disease</th><th className="text-left text-gray-600">Action</th><th className="text-left text-gray-600">Pesticide</th><th className="text-left text-gray-600">Location</th></tr></thead>
                <tbody>
                  {sprayRecords.map(record => (<tr key={record.id} className="border-b border-gray-100"><td className="py-2">{record.time}</td><td>{record.disease}</td><td><span className={`text-xs px-2 py-0.5 rounded-full ${record.action === "Sprayed" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{record.action}</span></td><td className="text-gray-600">{record.pesticideUsed || "-"}</td><td className="text-gray-600">{record.location || "-"}</td></tr>))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><History className="w-5 h-5 text-gray-600" /> Refill Logs</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {refillHistory.length === 0 ? <p className="text-gray-500 text-sm">No refill records yet</p> : refillHistory.map(log => (<div key={log.id} className="p-2 border-b border-gray-100 flex justify-between items-center"><div><span className="text-sm font-medium">{log.containerName}</span><p className="text-xs text-gray-500">+{log.amountMl}ml → {log.newLevelMl}ml</p><p className="text-xs text-gray-400">{log.timestamp}</p></div><span className="text-xs text-gray-500">by {log.refilledBy}</span></div>))}
            </div>
          </div>
        </div>

        {/* Recommendations Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sprout className="w-5 h-5 text-green-600" />
            Recommendations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="p-4 bg-red-50 border border-red-200 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h3 className="font-medium text-red-900 text-sm mb-1">
                    Late Blight Alert
                  </h3>
                  <p className="text-xs text-red-700">
                    Apply copper-based fungicide within 24
                    hours. Robot has sprayed affected areas.
                    Recommended dosage: 2-3 kg/ha.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-medium text-yellow-900 text-sm mb-1">
                    Pesticide Low Alert
                  </h3>
                  <p className="text-xs text-yellow-700">
                    Mancozeb level at 42%. Refill soon. Copper
                    fungicide at 30%. Refill soon.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="p-4 bg-orange-50 border border-orange-200 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-medium text-orange-900 text-sm mb-1">
                    Septoria Leaf Spot Warning
                  </h3>
                  <p className="text-xs text-orange-700">
                    No pesticide container installed for
                    Septoria. Please install container or take
                    manual action in Section A.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="p-4 bg-green-50 border border-green-200 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-green-900 text-sm mb-1">
                    Spraying Complete
                  </h3>
                  <p className="text-xs text-green-700">
                    Robot has completed spraying cycles for Late
                    Blight and Early Blight.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="p-4 bg-blue-50 border border-blue-200 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Camera className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-blue-900 text-sm mb-1">
                    Unknown Object Investigation
                  </h3>
                  <p className="text-xs text-blue-700">
                    Capture from Lorem Ipsum pending
                    review. Please investigate to ensure field
                    safety.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="p-4 bg-teal-50 border border-teal-200 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Navigation className="w-4 h-4 text-teal-600" />
                </div>
                <div>
                  <h3 className="font-medium text-teal-900 text-sm mb-1">
                    Next Mission Planning
                  </h3>
                  <p className="text-xs text-teal-700">
                    Check battery and refill
                    pesticides before next mission.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Live Camera Feed */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold text-gray-900">Live Camera Feed</h2><div className="flex items-center gap-2"><div className="flex items-center gap-1"><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /><span className="text-xs text-green-600">{cameraStatus}</span></div><button className="p-1 hover:bg-gray-100 rounded"><RefreshCw className="w-4 h-4 text-gray-600" /></button></div></div>
          <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video"><img src="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800&h=450&fit=crop" className="w-full h-full object-cover" alt="Feed" /><div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3"><div className="flex items-center justify-between text-white text-xs"><div className="flex items-center gap-2"><Video className="w-4 h-4" /><span>Front Camera • {robotPosition.x.toFixed(0)}, {robotPosition.y.toFixed(0)}</span></div><button className="p-1 hover:bg-white/20 rounded"><Maximize2 className="w-4 h-4" /></button></div></div></div>
        </div>
      </div>

      {/* Refill Modal */}
      <AnimatePresence>{showRefillModal && selectedContainerForRefill && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowRefillModal(false)}><motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}><h3 className="text-xl font-semibold mb-2">Refill Pesticide</h3><p className="text-gray-600 mb-4">Container: {selectedContainerForRefill.name}<br />Current: {selectedContainerForRefill.currentMl}ml / {selectedContainerForRefill.capacityMl}ml</p><input type="number" value={refillAmount} onChange={e => setRefillAmount(e.target.value)} placeholder="Amount to add (ml)" className="w-full p-2 border border-gray-300 rounded-lg mb-4" /><div className="flex gap-3"><button onClick={() => setShowRefillModal(false)} className="flex-1 py-2 border border-gray-300 rounded-lg">Cancel</button><button onClick={handleRefill} className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Confirm Refill</button></div></motion.div></motion.div>)}</AnimatePresence>

      {/* Image Modal */}
      <AnimatePresence>{selectedImage && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setSelectedImage(null)}><motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-xl max-w-2xl w-full overflow-hidden" onClick={e => e.stopPropagation()}><div className="p-4 border-b flex justify-between items-center"><div><h3 className="font-semibold">{selectedImage.title}</h3>{selectedImage.confidence && <p className="text-sm text-gray-600">Confidence: {selectedImage.confidence}%</p>}</div><button onClick={() => setSelectedImage(null)}><X className="w-5 h-5" /></button></div><img src={selectedImage.url} className="w-full" alt="Preview" /></motion.div></motion.div>)}</AnimatePresence>
    </div >
  );
}