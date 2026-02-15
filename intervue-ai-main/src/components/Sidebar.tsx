import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  Bot, 
  FileText, 
  Settings, 
  LogOut,
  User,
  TrendingUp
} from "lucide-react";

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Generate Interview", path: "/interview", icon: Bot },
    { name: "Results", path: "/results", icon: FileText },
    { name: "Analytics", path: "/analytics", icon: TrendingUp },
    { name: "Profile", path: "/profile", icon: User },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <div className="w-64 glass border-r border-white/10 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <Link to="/dashboard" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary-gradient rounded-lg"></div>
          <span className="font-orbitron font-bold text-lg text-foreground">
            AI Interview Bot
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Button
              key={item.path}
              asChild
              variant={isActive ? "default" : "ghost"}
              className={`w-full justify-start transition-all duration-200 ${
                isActive 
                  ? "bg-primary-gradient text-white glow-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
            >
              <Link to={item.path} className="flex items-center">
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </Link>
            </Button>
          );
        })}
      </nav>

      {/* User Profile & Logout */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="glass-card p-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-secondary-gradient rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">JD</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">John Doe</p>
              <p className="text-xs text-muted-foreground truncate">Premium Member</p>
            </div>
          </div>
        </div>
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-white/5"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;