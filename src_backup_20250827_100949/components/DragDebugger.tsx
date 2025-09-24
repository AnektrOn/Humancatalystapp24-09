import React, { useState, useEffect } from 'react';

export function DragDebugger() {
  const [events, setEvents] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const addEvent = (event: string) => {
      setEvents(prev => [event, ...prev.slice(0, 9)]);
    };

    // Global drag event listeners
    const handleDragStart = (e: DragEvent) => {
      addEvent(`🔄 Global drag start: ${e.target?.tagName}`);
      setIsDragging(true);
    };

    const handleDragEnd = (e: DragEvent) => {
      addEvent(`🛑 Global drag end: ${e.target?.tagName}`);
      setIsDragging(false);
    };

    const handleDragOver = (e: DragEvent) => {
      if (e.target) {
        addEvent(`📥 Global drag over: ${e.target.tagName}`);
      }
    };

    const handleDrop = (e: DragEvent) => {
      addEvent(`📦 Global drop: ${e.target?.tagName}`);
    };

    // Add global listeners
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('dragend', handleDragEnd);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);

    return () => {
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('dragend', handleDragEnd);
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
    };
  }, []);

  const clearEvents = () => {
    setEvents([]);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-sm max-h-64 overflow-hidden">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold">Drag Debugger</h3>
        <button
          onClick={clearEvents}
          className="text-xs bg-gray-500 text-white px-2 py-1 rounded"
        >
          Clear
        </button>
      </div>
      
      <div className="text-xs mb-2">
        Status: {isDragging ? '🔄 Dragging' : '⏸️ Idle'}
      </div>
      
      <div className="text-xs space-y-1 max-h-32 overflow-y-auto">
        {events.length === 0 ? (
          <div className="text-gray-500">No events yet. Try dragging something!</div>
        ) : (
          events.map((event, index) => (
            <div key={index} className="text-gray-700 dark:text-gray-300">
              {event}
            </div>
          ))
        )}
      </div>
    </div>
  );
} 