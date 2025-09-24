import React from 'react';
import { WidgetFactory } from './widgets';

interface DragPreviewProps {
  draggedWidget: any;
  selectedSize: string;
  isVisible: boolean;
}

export function DragPreview({ draggedWidget, selectedSize, isVisible }: DragPreviewProps) {
  if (!isVisible || !draggedWidget) return null;

  return (
    <div className="fixed pointer-events-none z-50 top-4 right-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border-2 border-blue-500 p-3 opacity-95">
        <div className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">
          🎯 Dragging Widget
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
          Type: {draggedWidget.widgetId}
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
          Size: {selectedSize}
        </div>
        <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border border-blue-200 dark:border-blue-700 flex items-center justify-center">
          <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">Widget</span>
        </div>
      </div>
    </div>
  );
} 