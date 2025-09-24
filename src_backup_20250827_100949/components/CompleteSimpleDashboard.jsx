// Complete Simple Dashboard - Shows all database functions
// Easy to understand and modify for beginners

import React, { useState, useEffect } from 'react'
import { 
  getAllUserData, 
  addXP, 
  getCurrentXP, 
  calculateLevel, 
  formatXP,
  updateUsername,
  uploadAvatar,
  completeHabit,
  completeLesson,
  completeQuiz,
  getCurrentStreak,
  getUserStats,
  getLevelTitle,
  logout
} from '../utils/simpleDatabase'

function CompleteSimpleDashboard() {
  // State variables (data that can change)
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [stats, setStats] = useState(null)

  // Load data when component starts
  useEffect(() => {
    loadAllData()
  }, [])

  // Function to load all user data
  async function loadAllData() {
    setLoading(true)
    setMessage('Loading your data...')
    
    try {
      const data = await getAllUserData()
      const userStats = await getUserStats()
      
      setUserData(data)
      setStats(userStats)
      setMessage('✅ Data loaded successfully!')
    } catch (error) {
      setMessage('❌ Error loading data: ' + error.message)
    }
    
    setLoading(false)
  }

  // Function to add XP manually
  async function handleAddXP(amount) {
    try {
      const success = await addXP(amount, 'manual')
      if (success) {
        setMessage(`+${amount} XP added!`)
        await loadAllData() // Reload data
      } else {
        setMessage('Failed to add XP')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Function to complete a habit
  async function handleCompleteHabit() {
    try {
      const success = await completeHabit('habit-1', 'Daily Exercise')
      if (success) {
        setMessage('Habit completed! +10 XP')
        await loadAllData()
      } else {
        setMessage('Failed to complete habit')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Function to complete a lesson
  async function handleCompleteLesson() {
    try {
      const success = await completeLesson('lesson-1', 'JavaScript Basics')
      if (success) {
        setMessage('Lesson completed! +50 XP')
        await loadAllData()
      } else {
        setMessage('Failed to complete lesson')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Function to complete a quiz
  async function handleCompleteQuiz() {
    try {
      const score = Math.floor(Math.random() * 100) + 1 // Random score for demo
      const success = await completeQuiz('quiz-1', 'JavaScript Quiz', score)
      if (success) {
        const xpEarned = Math.floor((score / 100) * 30) + 10
        setMessage(`Quiz completed with ${score}%! +${xpEarned} XP`)
        await loadAllData()
      } else {
        setMessage('Failed to complete quiz')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Function to update username
  async function handleUpdateUsername() {
    if (!newUsername.trim()) {
      setMessage('Please enter a username')
      return
    }

    try {
      const success = await updateUsername(newUsername)
      if (success) {
        setMessage('Username updated!')
        setNewUsername('')
        await loadAllData()
      } else {
        setMessage('Failed to update username')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Function to upload avatar
  async function handleAvatarUpload(event) {
    const file = event.target.files[0]
    if (!file) return

    try {
      const success = await uploadAvatar(file)
      if (success) {
        setMessage('Avatar uploaded!')
        await loadAllData()
      } else {
        setMessage('Failed to upload avatar')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Function to log out
  async function handleLogout() {
    try {
      const success = await logout()
      if (success) {
        setMessage('Logged out successfully')
        setUserData(null)
        setStats(null)
      } else {
        setMessage('Failed to log out')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Show loading screen
  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Loading Your Dashboard...</h2>
        <p>{message}</p>
      </div>
    )
  }

  // Show error if no user data
  if (!userData) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Not Logged In</h2>
        <p>Please log in to see your dashboard</p>
        <button 
          onClick={loadAllData}
          style={{
            padding: '10px 20px',
            background: '#2196f3',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '30px',
        borderRadius: '15px',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        <h1>Welcome, {userData.profile?.username || 'User'}!</h1>
        {stats && (
          <div style={{ marginTop: '10px' }}>
            <p style={{ fontSize: '18px', margin: '5px 0' }}>
              Level {stats.level} • {stats.title}
            </p>
            <p style={{ fontSize: '16px', margin: '5px 0' }}>
              {formatXP(stats.xp)} XP • {stats.streak} Day Streak
            </p>
          </div>
        )}
      </div>

      {/* Message Display */}
      {message && (
        <div style={{
          background: message.includes('✅') ? '#e8f5e8' : message.includes('❌') ? '#ffe8e8' : '#fff3cd',
          border: message.includes('✅') ? '1px solid #4caf50' : message.includes('❌') ? '1px solid #f44336' : '1px solid #ffc107',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          <strong>{message}</strong>
        </div>
      )}

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        
        {/* Left Column */}
        <div>
          {/* User Profile Card */}
          <div style={{
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '15px',
            padding: '25px',
            marginBottom: '20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ marginTop: 0, color: '#333' }}>Your Profile</h3>
            
            {/* Avatar */}
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <img 
                src={userData.profile?.avatar_url || 'https://via.placeholder.com/100x100?text=Avatar'} 
                alt="Avatar"
                style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  border: '4px solid #667eea',
                  marginBottom: '10px'
                }}
              />
              <br />
              <input 
                type="file" 
                accept="image/*"
                onChange={handleAvatarUpload}
                style={{ fontSize: '14px' }}
              />
            </div>

            {/* Username Update */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Update Username:
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Enter new username"
                  style={{
                    flex: 1,
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '5px',
                    fontSize: '14px'
                  }}
                />
                <button 
                  onClick={handleUpdateUsername}
                  style={{
                    padding: '10px 20px',
                    background: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Update
                </button>
              </div>
            </div>

            {/* User Info */}
            <div style={{ fontSize: '14px' }}>
              <p><strong>Current Username:</strong> {userData.profile?.username || 'Not set'}</p>
              <p><strong>Email:</strong> {userData.user?.email}</p>
              <p><strong>User ID:</strong> {userData.user?.id}</p>
            </div>
          </div>

          {/* Stats Card */}
          {stats && (
            <div style={{
              background: 'white',
              border: '1px solid #ddd',
              borderRadius: '15px',
              padding: '25px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ marginTop: 0, color: '#333' }}>Your Stats</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea' }}>
                    {stats.level}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Level</div>
                </div>
                
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4caf50' }}>
                    {formatXP(stats.xp)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Total XP</div>
                </div>
                
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff9800' }}>
                    {stats.streak}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Day Streak</div>
                </div>
                
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#9c27b0' }}>
                    {stats.xpToNext}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>XP to Next</div>
                </div>
              </div>
              
              <div style={{ 
                marginTop: '20px', 
                padding: '15px', 
                background: '#f8f9fa', 
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#333' }}>
                  {stats.title}
                </div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  Your Title
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div>
          {/* XP Actions Card */}
          <div style={{
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '15px',
            padding: '25px',
            marginBottom: '20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ marginTop: 0, color: '#333' }}>Earn XP</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
              <button 
                onClick={() => handleAddXP(25)}
                style={{
                  padding: '12px',
                  background: '#4caf50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                +25 XP
              </button>
              
              <button 
                onClick={() => handleAddXP(50)}
                style={{
                  padding: '12px',
                  background: '#2196f3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                +50 XP
              </button>
              
              <button 
                onClick={() => handleAddXP(100)}
                style={{
                  padding: '12px',
                  background: '#ff9800',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                +100 XP
              </button>
              
              <button 
                onClick={() => handleAddXP(200)}
                style={{
                  padding: '12px',
                  background: '#9c27b0',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                +200 XP
              </button>
            </div>

            <div style={{ fontSize: '14px', color: '#666' }}>
              <p><strong>Current XP:</strong> {stats ? formatXP(stats.xp) : '0'}</p>
              <p><strong>Current Level:</strong> {stats ? stats.level : '1'}</p>
              <p><strong>XP to Next Level:</strong> {stats ? formatXP(stats.xpToNext) : '100'}</p>
            </div>
          </div>

          {/* Activities Card */}
          <div style={{
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '15px',
            padding: '25px',
            marginBottom: '20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ marginTop: 0, color: '#333' }}>Complete Activities</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                onClick={handleCompleteHabit}
                style={{
                  padding: '12px',
                  background: '#4caf50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Complete Habit (+10 XP)
              </button>
              
              <button 
                onClick={handleCompleteLesson}
                style={{
                  padding: '12px',
                  background: '#2196f3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Complete Lesson (+50 XP)
              </button>
              
              <button 
                onClick={handleCompleteQuiz}
                style={{
                  padding: '12px',
                  background: '#ff9800',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Complete Quiz (10-40 XP)
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          {stats && (
            <div style={{
              background: 'white',
              border: '1px solid #ddd',
              borderRadius: '15px',
              padding: '25px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ marginTop: 0, color: '#333' }}>Level Progress</h3>
              <div style={{
                background: '#f0f0f0',
                borderRadius: '10px',
                height: '20px',
                overflow: 'hidden',
                marginBottom: '10px'
              }}>
                <div style={{
                  background: 'linear-gradient(90deg, #4caf50, #8bc34a)',
                  height: '100%',
                  width: `${((stats.xp % 100) / 100) * 100}%`,
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
              <p style={{ fontSize: '14px', color: '#666', textAlign: 'center' }}>
                {stats.xp % 100} / 100 XP to level {stats.level + 1}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: '30px',
        padding: '20px',
        background: '#f8f9fa',
        borderRadius: '10px'
      }}>
        <button 
          onClick={loadAllData}
          style={{
            padding: '12px 24px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          🔄 Refresh Data
        </button>
        
        <button 
          onClick={handleLogout}
          style={{
            padding: '12px 24px',
            background: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          🚪 Log Out
        </button>
      </div>
    </div>
  )
}

export default CompleteSimpleDashboard
