import { Outlet, Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Wallet, 
  CheckSquare, 
  PieChart, 
  TrendingUp, 
  Activity,
  BookOpen,
  Settings,
  Zap,
  Target,
  Clock,
  Book,
  FileText,
  BarChart2
} from "lucide-react";

export default function Layout() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { path: "/transactions", label: "Transactions", icon: <Wallet size={20} /> },
    { path: "/tasks", label: "Tasks", icon: <CheckSquare size={20} /> },
    { path: "/accounts", label: "Accounts", icon: <Activity size={20} /> },
    { path: "/budgets", label: "Budgets", icon: <PieChart size={20} /> },
    { path: "/investments", label: "Investments", icon: <TrendingUp size={20} /> },
    { path: "/habits", label: "Habits", icon: <Zap size={20} /> },
    { path: "/notes", label: "Notes", icon: <BookOpen size={20} /> },
    { path: "/goals", label: "Goals", icon: <Target size={20} /> },
    { path: "/time-tracking", label: "Time Tracking", icon: <Clock size={20} /> },
    { path: "/journal", label: "Journal", icon: <Book size={20} /> },
    { path: "/reports", label: "Reports", icon: <FileText size={20} /> },
    { path: "/analytics", label: "Analytics", icon: <BarChart2 size={20} /> },
    { path: "/settings", label: "Settings", icon: <Settings size={20} /> },
  ];

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <Zap size={28} color="var(--accent-primary)" />
          NEXUS
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      
      <main className="main-content animate-fade-in">
        <Outlet />
      </main>
    </div>
  );
}
