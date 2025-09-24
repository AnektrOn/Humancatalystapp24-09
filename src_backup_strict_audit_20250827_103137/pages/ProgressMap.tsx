import React from 'react';
import { useProgressMap } from '@/components/progressMap/hooks/useProgressMap';
import { ProgressMapHeader } from '@/components/progressMap/ProgressMapHeader';
import { LessonNode } from '@/components/progressMap/LessonNode';
import { MiniMap } from '@/components/progressMap/MiniMap';
import { FriendsModal } from '@/components/progressMap/FriendsModal';
import { ChallengesModal } from '@/components/progressMap/ChallengesModal';
import { AchievementCelebration } from '@/components/progressMap/AchievementCelebration';
import { Section, Friend, Challenge, Breadcrumb } from '@/types/progressMap';
export const ProgressMapPage = () => {
  const {
    currency,
    streak,
    showFriends,
    setShowFriends,
    searchQuery,
    setSearchQuery,
    showMiniMap,
    setShowMiniMap,
    showMobileMenu,
    setShowMobileMenu,
    zoomLevel,
    panOffset,
    showAchievements,
    setShowAchievements,
    celebrationVisible,
    hapticFeedback,
    mapRef,
    sections,
    filteredSections,
    getCurrentSection,
    handleZoomIn,
    handleZoomOut,
    handlePanStart,
    handlePanMove,
    handlePanEnd,
    handleLessonClick
  } = useProgressMap();

  const challenges: Challenge[] = [
    {
      id: 1,
      title: "Complete 3 lessons with friends",
      participants: ["Alex Chen", "Sarah Kim"],
      reward: 100,
      active: true
    },
    {
      id: 2,
      title: "Achieve perfect scores on boss battles",
      participants: ["Mike Johnson"],
      reward: 250,
      active: false
    },
    {
      id: 3,
      title: "Weekend learning streak",
      participants: ["Alex Chen", "Mike Johnson"],
      reward: 75,
      active: true
    }
  ];

  // Get breadcrumb path
  const getBreadcrumbs = (): Breadcrumb[] => {
    const currentLesson = sections.flatMap(s => s.lessons).find(l => l.current);
    if (!currentLesson) return [];
    const currentSec = sections.find(s => s.lessons.some(l => l.id === currentLesson.id));
    return [
      {
        name: 'Progress Map',
        href: '/progress-map'
      },
      {
        name: currentSec?.title || 'Unknown',
        href: '#'
      },
      {
        name: currentLesson.title,
        href: '#'
      }
    ];
  };

  const currentSection = getCurrentSection();
  const friends: Friend[] = [
    {
      name: "Alex Chen",
      level: 15,
      section: "Skill Development",
      avatar: "AC",
      streak: 12
    },
    {
      name: "Sarah Kim",
      level: 12,
      section: "Foundation Building",
      avatar: "SK",
      streak: 8
    },
    {
      name: "Mike Johnson",
      level: 18,
      section: "Mastery & Leadership",
      avatar: "MJ",
      streak: 25
    }
  ];
  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentSection.bgColor} transition-all duration-1000 ${hapticFeedback ? 'animate-bounce' : ''}`}>
      {/* Achievement Celebration */}
      <AchievementCelebration visible={celebrationVisible} />

      {/* Enhanced Header with Mobile Menu */}
      <ProgressMapHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        showMiniMap={showMiniMap}
        setShowMiniMap={setShowMiniMap}
        showFriends={showFriends}
        setShowFriends={setShowFriends}
        showMobileMenu={showMobileMenu}
        setShowMobileMenu={setShowMobileMenu}
        showAchievements={showAchievements}
        setShowAchievements={setShowAchievements}
        zoomLevel={zoomLevel}
        handleZoomIn={handleZoomIn}
        handleZoomOut={handleZoomOut}
        streak={streak}
        currency={currency}
        breadcrumbs={getBreadcrumbs()}
      />

      {/* Mini Map */}
      {showMiniMap && <MiniMap sections={sections} />}

      {/* Main Content with Zoom/Pan */}
      <div ref={mapRef} style={{
      transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
      transformOrigin: 'center center'
    }} onMouseDown={handlePanStart} onMouseMove={handlePanMove} onMouseUp={handlePanEnd} onMouseLeave={handlePanEnd} className="max-w-4xl mx-auto px-6 py-8 cursor-grab active:cursor-grabbing bg-indigo-950">
        {(searchQuery ? filteredSections : sections).map((section, sectionIndex) => <div key={section.id} className="mb-16 transition-all duration-500">
            {/* Section header with animation */}
            <div className="text-center mb-8 animate-fade-in">
              <div className={`inline-block px-6 py-3 bg-gradient-to-r ${section.color} text-white rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300`}>
                <h2 className="text-lg font-bold">{section.title}</h2>
              </div>
            </div>

            {/* Animated Lessons path */}
            <div className="relative">
              {/* Enhanced connection lines with flow animation */}
              <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full rounded-full overflow-hidden">
                <div className="w-full h-full bg-gradient-to-b from-gray-300 to-gray-200"></div>
                <div className="absolute top-0 w-full h-8 bg-gradient-to-b from-blue-400 to-transparent animate-pulse opacity-50"></div>
              </div>
              
              {section.lessons.map((lesson, index) => {
            const position = index % 3 === 0 ? 'center' : index % 3 === 1 ? 'left' : 'right';
            return <div key={lesson.id} className="relative flex justify-center animate-fade-in" style={{
              animationDelay: `${index * 0.1}s`
            }}>
                    <LessonNode 
                      lesson={lesson} 
                      sectionColor={section.color} 
                      position={position} 
                      onLessonClick={handleLessonClick} 
                    />
                    
                     {/* Animated serpentine connection to next lesson */}
                     {index < section.lessons.length - 1 && <svg className="absolute top-20 left-1/2 transform -translate-x-1/2 w-4 h-16 text-gray-400">
                         <defs>
                           <linearGradient id={`flow-${lesson.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                             <stop offset="0%" style={{
                       stopColor: 'currentColor',
                       stopOpacity: 0
                     }} />
                             <stop offset="50%" style={{
                       stopColor: 'currentColor',
                       stopOpacity: 0.5
                     }} />
                             <stop offset="100%" style={{
                       stopColor: 'currentColor',
                       stopOpacity: 0
                     }} />
                           </linearGradient>
                         </defs>
                         <path d="M50% 0% Q30% 25% 50% 50% T50% 100%" stroke={`url(#flow-${lesson.id})`} strokeWidth="2" fill="none" className="animate-pulse" />
                       </svg>}
                  </div>;
          })}
            </div>
          </div>)}
      </div>

      {/* Enhanced Friends overlay with Collaborative Challenges */}
      {showFriends && (
        <FriendsModal 
          friends={friends} 
          challenges={challenges} 
          onClose={() => setShowFriends(false)} 
        />
      )}

      {/* Challenges Modal */}
      {showAchievements && (
        <ChallengesModal 
          challenges={challenges} 
          onClose={() => setShowAchievements(false)} 
        />
      )}
    </div>
  );
};