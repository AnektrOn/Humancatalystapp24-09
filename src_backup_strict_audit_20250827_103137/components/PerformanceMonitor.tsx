import React, { useEffect, useState } from 'react';

interface PerformanceMetrics {
  renderTime: number;
  domNodes: number;
  memoryUsage: number;
  interactions: number;
}

export const PerformanceMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    domNodes: 0,
    memoryUsage: 0,
    interactions: 0,
  });

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Measure initial render time
    const startTime = performance.now();
    
    const measurePerformance = () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      // Count DOM nodes
      const domNodes = document.querySelectorAll('*').length;
      
      // Get memory usage (if available)
      const memoryUsage = (performance as any).memory 
        ? Math.round((performance as any).memory.usedJSHeapSize / 1024 / 1024)
        : 0;
      
      setMetrics(prev => ({
        ...prev,
        renderTime: Math.round(renderTime),
        domNodes,
        memoryUsage,
      }));
    };

    // Measure after initial render
    setTimeout(measurePerformance, 100);

    // Toggle visibility with Ctrl+Shift+P
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        setIsVisible(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-black/80 text-white p-4 rounded-lg text-xs font-mono z-50">
      <div className="font-bold mb-2">Performance Monitor (Ctrl+Shift+P)</div>
      <div className="space-y-1">
        <div>Render: {metrics.renderTime}ms</div>
        <div>DOM Nodes: {metrics.domNodes}</div>
        <div>Memory: {metrics.memoryUsage}MB</div>
        <div>Interactions: {metrics.interactions}</div>
      </div>
      <div className="mt-2 text-green-400">
        {metrics.renderTime < 100 && metrics.domNodes < 1000 ? '✅ Optimized' : '⚠️ Needs optimization'}
      </div>
    </div>
  );
}; 