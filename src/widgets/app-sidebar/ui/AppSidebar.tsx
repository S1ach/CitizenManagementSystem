import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Separator } from '@/shared/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/ui/tooltip';
import { useState, useEffect } from 'react';

const navigation = [
  { name: 'Панель', href: '/', icon: LayoutDashboard },
  { name: 'Граждане', href: '/citizens', icon: Users },
];

function NavItem({
  item,
  collapsed,
  isActive,
}: {
  item: (typeof navigation)[number];
  collapsed: boolean;
  isActive: boolean;
}) {
  const Icon = item.icon;

  const link = (
    <NavLink
      to={item.href}
      end={item.href === '/'}
      style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
      className={cn(
        'gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-primary/10 text-primary shadow-sm'
          : 'text-muted-foreground hover:bg-accent hover:text-foreground',
        collapsed && 'justify-center px-2',
      )}
    >
      <Icon className="h-5 w-5 shrink-0" />
      {!collapsed && <span>{item.name}</span>}
    </NavLink>
  );

  if (collapsed) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          {link}
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={10}>
          {item.name}
        </TooltipContent>
      </Tooltip>
    );
  }

  return link;
}

export function AppSidebar() {
  const [width, setWidth] = useState(260);
  const [collapsed, setCollapsed] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const location = useLocation();

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  // Логика изменения размеров сайдбара перетаскиванием мыши
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newWidth = e.clientX;
      // Если тащим влево дальше порога, схлопываем панель
      if (newWidth < 140) {
        setCollapsed(true);
      } else {
        setCollapsed(false);
        setWidth(Math.min(Math.max(newWidth, 200), 450));
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    // Блокируем выделение текста во время ресайза
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  return (
    <aside
      className={cn(
        'relative flex flex-col border-r border-border bg-card h-full select-none',
        !isResizing && 'transition-all duration-300',
      )}
      style={{ width: collapsed ? '68px' : `${width}px` }}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-4 border-b border-border">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <svg className="h-5 w-5" viewBox="0 0 100 100" fill="currentColor">
            <path d="M 22,22 L 22,50 L 32,40 L 60,68 L 50,78 L 78,78 L 78,50 L 68,60 L 40,32 L 50,22 Z" />
          </svg>
        </div>
        {!collapsed && (
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-semibold text-foreground truncate">
              РеестрГраждан
            </span>
            <span className="text-[11px] text-muted-foreground truncate">
              Система управления
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navigation.map((item) => {
          const isActive =
            item.href === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.href);

          return (
            <NavItem
              key={item.href}
              item={item}
              collapsed={collapsed}
              isActive={isActive}
            />
          );
        })}
      </nav>

      <Separator />

      {/* Collapse Button */}
      <div className="p-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className={cn('w-full', collapsed ? 'px-2' : 'justify-start gap-2')}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>Свернуть</span>
            </>
          )}
        </Button>
      </div>

      {/* Drag Resize Handle */}
      <div
        onMouseDown={startResizing}
        className={cn(
          "absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-primary/40 active:bg-primary/60 transition-colors z-50",
          isResizing && "bg-primary/50"
        )}
      />
    </aside>
  );
}
