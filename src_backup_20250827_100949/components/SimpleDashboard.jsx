// Simple Dashboard Component - Easy to understand for beginners!
// This shows how to use the simple database functions

import React, { useState, useEffect } from 'react'
import { 
  getAllUserData, 
  addXP, 
  getCurrentXP, 
  calculateLevel, 
  formatXP,
  updateUsername,
  uploadAvatar
} from '../utils/simpleDatabase'

function SimpleDashboard() {
  // State variables (like variables that can change)
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [newUsername, setNewUsername] = useState('')

  // Load user data when component starts
  useEffect(() => {
    loadUserData()
  }, [])

  // Function to load user data
  async function loadUserData() {
    setLoading(true)
    try {
      const data = await getAllUserData()
      setUserData(data)
      setMessage('Data loaded successfully!')
    } catch (error) {
      setMessage('Error loading data: ' + error.message)
    }
    setLoading(false)
  }

  // Function to add XP
  async function handleAddXP() {
    try {
      const success = await addXP(50, 'manual')
      if (success) {
        setMessage('+50 XP added!')
        // Reload data to show new XP
        await loadUserData()
      } else {
        setMessage('Failed to add XP')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Function to complete a lesson
  async function handleCompleteLesson() {
    try {
      const success = await addXP(100, 'lesson')
      if (success) {
        setMessage('Lesson completed! +100 XP')
        await loadUserData()
      } else {
        setMessage('Failed to complete lesson')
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
        await loadUserData()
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
        await loadUserData()
      } else {
        setMessage('Failed to upload avatar')
      }
    } catch (error) {
      setMessage('Error: ' + error.message)
    }
  }

  // Show loading screen
  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Loading...</h2>
        <p>Please wait while we load your data</p>
      </div>
    )
  }

  // Show error if no user data
  if (!userData) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Not Logged In</h2>
        <p>Please log in to see your dashboard</p>
      </div>
    )
  }

  // Calculate level from XP
  const currentXP = userData.progress ? userData.progress.total_xp || 0 : 0
  const level = calculateLevel(currentXP)
  const formattedXP = formatXP(currentXP)

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '20px',
        borderRadius: '10px',
        marginBottom: '20px'
      }}>
        <h1>Welcome, {userData.profile?.username || 'User'}!</h1>
        <p>Level {level} • {formattedXP} XP</p>
      </div>

      {/* Message Display */}
      {message && (
        <div style={{
          background: '#e8f5e8',
          border: '1px solid #4caf50',
          padding: '10px',
          borderRadius: '5px',
          marginBottom: '20px'
        }}>
          {message}
        </div>
      )}

      {/* User Info Card */}
      <div style={{
        background: 'white',
        border: '1px solid #ddd',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3>Your Profile</h3>
        
        {/* Avatar */}
        <div style={{ marginBottom: '15px' }}>
          <img 
            src={userData.profile?.avatar_url || '/default-avatar.png'} 
            alt="Avatar"
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              border: '3px solid #667eea'
            }}
          />
          <br />
          <input 
            type="file" 
            accept="image/*"
            onChange={handleAvatarUpload}
            style={{ marginTop: '10px' }}
          />
        </div>

        {/* Username Update */}
        <div style={{ marginBottom: '15px' }}>
          <label>Username: </label>
          <input
            type="text"
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            placeholder="Enter new username"
            style={{
              padding: '8px',
              marginRight: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
          <button 
            onClick={handleUpdateUsername}
            style={{
              padding: '8px 16px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Update
          </button>
        </div>

        {/* Current Username Display */}
        <p><strong>Current Username:</strong> {userData.profile?.username || 'Not set'}</p>
        <p><strong>Email:</strong> {userData.user?.email}</p>
      </div>

      {/* XP Actions Card */}
      <div style={{
        background: 'white',
        border: '1px solid #ddd',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3>Earn XP</h3>
        
        <div style={{ marginBottom: '15px' }}>
          <button 
            onClick={handleAddXP}
            style={{
              padding: '12px 24px',
              background: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              marginRight: '10px',
              fontSize: '16px'
            }}
          >
            Add 50 XP
          </button>
          
          <button 
            onClick={handleCompleteLesson}
            style={{
              padding: '12px 24px',
              background: '#2196f3',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Complete Lesson (+100 XP)
          </button>
        </div>

        <p><strong>Current XP:</strong> {formattedXP}</p>
        <p><strong>Current Level:</strong> {level}</p>
        <p><strong>XP to Next Level:</strong> {formatXP((level * 100) - currentXP)}</p>
      </div>

      {/* Progress Bar */}
      <div style={{
        background: 'white',
        border: '1px solid #ddd',
        borderRadius: '10px',
        padding: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3>Level Progress</h3>
        <div style={{
          background: '#f0f0f0',
          borderRadius: '10px',
          height: '20px',
          overflow: 'hidden'
        }}>
          <div style={{
            background: 'linear-gradient(90deg, #4caf50, #8bc34a)',
            height: '100%',
            width: `${((currentXP % 100) / 100) * 100}%`,
            transition: 'width 0.3s ease'
          }}></div>
        </div>
        <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
          {currentXP % 100} / 100 XP to level {level + 1}
        </p>
      </div>

      {/* Refresh Button */}
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button 
          onClick={loadUserData}
          style={{
            padding: '10px 20px',
            background: '#ff9800',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Refresh Data
        </button>
      </div>
    </div>
  )
}

export default SimpleDashboard
