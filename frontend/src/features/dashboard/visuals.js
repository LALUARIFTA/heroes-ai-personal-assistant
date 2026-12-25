import {
  ArcElement, BarController, BarElement, CategoryScale, Chart,
  DoughnutController, Filler, Legend, LineController, LineElement,
  LinearScale, PointElement, Tooltip,
} from 'chart.js';
import {
  AlertCircle, AlertTriangle, ArrowDown, ArrowUp, Award, BarChart2, Bell,
  BookOpen, Briefcase, Check, CheckCircle2, ChevronDown, ChevronsUpDown,
  createIcons, CreditCard, Eye, FileText, GraduationCap, Home, Inbox, Info,
  LayoutDashboard, Menu, MessageSquare, Moon, Pencil, PieChart, Plus,
  RotateCcw, Search, Settings, SlidersHorizontal, Sparkles, SpellCheck,
  Star, Sun, Trash2, TrendingUp, Users, Wallet, X, Zap,
} from 'lucide';

Chart.register(
  ArcElement, BarController, BarElement, CategoryScale, DoughnutController,
  Filler, Legend, LineController, LineElement, LinearScale, PointElement, Tooltip,
);

const icons = {
  AlertCircle, AlertTriangle, ArrowDown, ArrowUp, Award, BarChart2, Bell,
  BookOpen, Briefcase, Check, CheckCircle2, ChevronDown, ChevronsUpDown,
  CreditCard, Eye, FileText, GraduationCap, Home, Inbox, Info, LayoutDashboard,
  Menu, MessageSquare, Moon, Pencil, PieChart, Plus, RotateCcw, Search, Settings,
  SlidersHorizontal, Sparkles, SpellCheck, Star, Sun, Trash2, TrendingUp, Users,
  Wallet, X, Zap,
};

export function refreshIcons() {
  createIcons({ icons });
}

export { Chart };
