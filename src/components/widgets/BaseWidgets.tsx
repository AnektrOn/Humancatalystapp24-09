import React from 'react';
import { Zap, Flame, Star, Trophy, BookOpen, BarChart3, CheckSquare, Users, MessageCircle } from 'lucide-react';

// Base widget dimensions helper
export const getWidgetDimensions = (size: string) => {
  if (!size || typeof size !== 'string') {
    return {
      width: 100,
      height: 100,
      gridColumn: 'span 1',
      gridRow: 'span 1'
    };
  }
  
  try {
    const [w, h] = size.split(':').map(Number);
    if (isNaN(w) || isNaN(h)) {
      return {
        width: 100,
        height: 100,
        gridColumn: 'span 1',
        gridRow: 'span 1'
      };
    }
    
    return {
      width: w * 100,
      height: h * 100,
      gridColumn: `span ${w}`,
      gridRow: `span ${h}`
    };
  } catch (error) {
    console.error('Error parsing widget size:', size, error);
    return {
      width: 100,
      height: 100,
      gridColumn: 'span 1',
      gridRow: 'span 1'
    };
  }
};

// Base widget wrapper with consistent styling
export const WidgetWrapper: React.FC<{
  children: React.ReactNode;
  bg: string;
  size: string;
  className?: string;
}> = ({ children, bg, size, className = '' }) => {
  const { width, height } = getWidgetDimensions(size || '1:1');
  
  return (
    <div
      className={`relative rounded-2xl shadow-lg backdrop-blur-xl border border-white/20 ${className}`}
      style={{
        width,
        height,
        minWidth: width,
        minHeight: height,
        maxWidth: width,
        maxHeight: height,
        background: bg,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(180,180,255,0.18)'
      }}
    >
      {children}
    </div>
  );
};

// Small square stat widget (1:1, 2:2)
export const StatSquareWidget: React.FC<{
  value: number | string;
  icon: React.ReactNode;
  color: string;
  title: string;
  bg: string;
}> = ({ value, icon, color, title, bg }) => {
  return (
    <WidgetWrapper bg={bg} size="1:1">
      <div className="flex flex-col items-center justify-center h-full p-4 text-center">
        <div className="mb-2" style={{ color }}>
          {icon}
        </div>
        <div className="text-2xl font-bold mb-1" style={{ color }}>
          {value}
        </div>
        <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
          {title}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Large square stat widget (2:2)
export const LargeSquareStatWidget: React.FC<{
  value: number | string;
  icon: React.ReactNode;
  color: string;
  title: string;
  bg: string;
}> = ({ value, icon, color, title, bg }) => {
  return (
    <WidgetWrapper bg={bg} size="2:2">
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <div className="mb-4" style={{ color }}>
          {React.cloneElement(icon as React.ReactElement, { className: 'w-12 h-12' })}
        </div>
        <div className="text-4xl font-bold mb-2" style={{ color }}>
          {value}
        </div>
        <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
          {title}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Draggable widget wrapper (deprecated - now handled inline in DashboardNew)
export const DraggableWidget: React.FC<{
  w: any;
  idx: number;
  gridColumn: string;
  gridRow: string;
  bg: string;
  onRemove: () => void;
  onMove?: (newRow: number, newCol: number) => void;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ w, idx, gridColumn, gridRow, bg, onRemove, children, style }) => {
  return (
    <div
      className="absolute cursor-move group"
      style={{
        gridColumn,
        gridRow,
        zIndex: w.widget_id === 'dashboard-picture' ? 0 : 1,
        ...style
      }}
    >
      <div className="relative">
        {children}
        {/* Remove button */}
        <button
          onClick={onRemove}
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-xs hover:bg-red-600"
        >
          ×
        </button>
      </div>
    </div>
  );
};

// Droppable cell component (deprecated - now handled inline in DashboardNew)
export const DroppableCell: React.FC<{
  id: number;
  highlight: boolean;
  invalid?: boolean;
  children: React.ReactNode;
}> = ({ id, highlight, invalid, children }) => {
  return (
    <div
      className="w-[100px] h-[100px] border border-blue-200/50 flex items-center justify-center text-xs text-gray-400 select-none"
      style={{
        background: invalid ? '#fca5a5aa' : highlight ? '#a5b4fc33' : 'rgba(255,255,255,0.7)'
      }}
    >
      {children}
    </div>
  );
};

// Remove zone component (deprecated - now handled inline in DashboardNew)
export const DroppableRemoveZone: React.FC<{
  isOver: boolean;
}> = ({ isOver }) => {
  return (
    <div
      className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-xl border-2 border-dashed transition-all duration-200 ${
        isOver
          ? 'bg-red-500/20 border-red-500 text-red-600'
          : 'bg-gray-100/50 border-gray-300 text-gray-500'
      }`}
    >
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium">
          {isOver ? 'Drop to remove' : 'Drop here to remove widget'}
        </span>
      </div>
    </div>
  );
}; 