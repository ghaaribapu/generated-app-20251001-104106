import { NavLink, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Package,
  BarChart2,
  Stethoscope,
  HeartPulse,
  Settings,
  Tv,
  LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  external?: boolean;
}
const frontDeskNavItems: NavItem[] = [
  { to: '/', icon: LayoutDashboard, label: 'Front Desk' },
  { to: '/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/inventory', icon: Package, label: 'Inventory' },
  { to: '/reports', icon: BarChart2, label: 'Reporting' },
  { to: '/waiting-room', icon: Tv, label: 'Waiting Room', external: true },
];
const doctorNavItems: NavItem[] = [
  { to: '/doctor', icon: Stethoscope, label: "Doctor's Console" },
];
const adminNavItems: NavItem[] = [
  ...frontDeskNavItems,
  { to: '/settings', icon: Settings, label: 'Settings' },
];
export default function Sidebar() {
  const location = useLocation();
  const userRole = useAuthStore((state) => state.userRole);
  const getNavItems = () => {
    switch (userRole) {
      case 'Doctor':
        return doctorNavItems;
      case 'Admin':
        return adminNavItems;
      case 'Front Desk':
      default:
        return frontDeskNavItems;
    }
  };
  const navItems = getNavItems();
  return (
    <aside className="w-64 bg-card border-r flex-col hidden md:flex">
      <div className="h-16 flex items-center px-6 border-b">
        <HeartPulse className="h-8 w-8 text-primary" />
        <h1 className="ml-3 text-xl font-bold font-display">EternaCare Pro</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => {
          const className = cn(
            'flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200',
            location.pathname === item.to
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          );
          if (item.external) {
            return (
              <Link
                key={item.to}
                to={item.to}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
              >
                <item.icon className="h-5 w-5 mr-3" />
                {item.label}
              </Link>
            );
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={className}
            >
              <item.icon className="h-5 w-5 mr-3" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}