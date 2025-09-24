import React, { useState } from 'react';

export function DragTest() {
  const [dragStatus, setDragStatus] = useState<string>('Ready');
  const [dropStatus, setDropStatus] = useState<string>('No drops yet');

  const handleDragStart = (e: React.DragEvent) => {
    setDragStatus('Drag started!');
    e.dataTransfer.setData('text/plain', 'test-widget');
    console.log('Drag started:', e);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropStatus('Drag over detected');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('text/plain');
    setDropStatus(`Dropped: ${data}`);
    console.log('Drop detected:', data);
  };

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-sm">
      <h3 className="text-lg font-semibold mb-2">Drag Test</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Drag Status: {dragStatus}</p>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Drop Status: {dropStatus}</p>
      
      <div className="space-y-4">
        {/* Draggable item */}
        <div
          className="p-3 bg-blue-500 text-white rounded cursor-move"
          draggable
          onDragStart={handleDragStart}
        >
          Drag me!
        </div>
        
        {/* Drop zone */}
        <div
          className="p-4 border-2 border-dashed border-gray-300 rounded text-center"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          Drop zone
        </div>
      </div>
    </div>
  );
} 