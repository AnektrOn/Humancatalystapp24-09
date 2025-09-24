import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Clock } from 'lucide-react';

export default function StudyTimer() {
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0); // in seconds
  const [totalStudyTime, setTotalStudyTime] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning) {
      interval = setInterval(() => {
        setTime(prevTime => prevTime + 1);
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleStop = () => {
    setIsRunning(false);
    setTotalStudyTime(prev => prev + time);
    setTime(0);
  };

  const progress = ((time % 3600) / 3600) * 100; // Progress through current hour

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
          <Clock className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">Time tracker</h3>
          <p className="text-sm text-gray-600">Study Session</p>
        </div>
      </div>

      {/* Timer Display */}
      <div className="relative mb-6">
        <div className="w-32 h-32 mx-auto relative">
          {/* Progress Circle */}
          <div className="absolute inset-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="#fbbf24"
                strokeWidth="8"
                fill="none"
                className="opacity-20"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="#f59e0b"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                className="transition-all duration-1000"
              />
            </svg>
          </div>
          
          {/* Time Display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">
                {formatTime(time)}
              </div>
              <div className="text-xs text-gray-600">
                Study Time
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 mb-4">
        {!isRunning ? (
          <button
            onClick={handleStart}
            className="w-12 h-12 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <Play className="w-5 h-5 ml-1" />
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="w-12 h-12 bg-yellow-500 hover:bg-yellow-600 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <Pause className="w-5 h-5" />
          </button>
        )}
        
        <button
          onClick={handleStop}
          className="w-10 h-10 bg-gray-500 hover:bg-gray-600 rounded-full flex items-center justify-center text-white transition-colors"
        >
          <Square className="w-4 h-4" />
        </button>
      </div>

      {/* Total Time */}
      {totalStudyTime > 0 && (
        <div className="text-center pt-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">Total Today</div>
          <div className="text-lg font-semibold text-gray-800">
            {formatTime(totalStudyTime)}
          </div>
        </div>
      )}
    </div>
  );
}
