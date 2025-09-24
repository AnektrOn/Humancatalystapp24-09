import React from 'react';
import { render, screen } from '@testing-library/react';
import { VideoAnalyticsProvider, useVideoAnalytics } from './useVideoAnalytics';

// Mock the videoStatsService
jest.mock('@/services/videoStatsService', () => ({
  videoStatsService: {
    getVideoStats: jest.fn().mockResolvedValue({
      totalVideos: 5,
      completedVideos: 3,
      verifiedVideos: 2,
      totalXP: 100,
      averageCompletion: 85,
      averageVerificationScore: 75
    }),
    getVerifiedVideoStats: jest.fn().mockResolvedValue({
      totalVideos: 2,
      completedVideos: 2,
      verifiedVideos: 2,
      totalXP: 80,
      averageCompletion: 95,
      averageVerificationScore: 90
    }),
    getTimeBasedStats: jest.fn().mockResolvedValue([
      {
        period: 'Total',
        minutes: 120,
        videos: 5,
        completed: 3,
        verified: 2,
        xp: 100
      }
    ])
  }
}));

const TestComponent = () => {
  const { videoStats, verifiedStats, loading } = useVideoAnalytics();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return (
    <div>
      <div data-testid="total-videos">{videoStats?.totalVideos}</div>
      <div data-testid="verified-videos">{verifiedStats?.verifiedVideos}</div>
    </div>
  );
};

describe('useVideoAnalytics', () => {
  it('should provide video analytics data', async () => {
    render(
      <VideoAnalyticsProvider>
        <TestComponent />
      </VideoAnalyticsProvider>
    );
    
    // Initially should show loading
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    
    // Wait for data to load
    const totalVideos = await screen.findByTestId('total-videos');
    const verifiedVideos = await screen.findByTestId('verified-videos');
    
    expect(totalVideos).toHaveTextContent('5');
    expect(verifiedVideos).toHaveTextContent('2');
  });
}); 