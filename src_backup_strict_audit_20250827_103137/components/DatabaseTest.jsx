// Simple Test Component - To verify database connection works
import React, { useState, useEffect } from 'react'
import { getCurrentUser, getCurrentXP } from '../utils/simpleDatabase'

function SimpleTest() {
  const [user, setUser] = useState(null)
  const [xp, setXp] = useState(0)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    testConnection()
  }, [])

  async function testConnection() {
    setLoading(true)
    setMessage('Testing connection...')
    
    try {
      // Test 1: Get current user
      const currentUser = await getCurrentUser()
      setUser(currentUser)
      
      if (currentUser) {
        setMessage('✅ User found: ' + currentUser.email)
        
        // Test 2: Get XP
        const currentXP = await getCurrentXP()
        setXp(currentXP)
        setMessage('✅ Connection successful! User: ' + currentUser.email + ', XP: ' + currentXP)
      } else {
        setMessage('❌ No user logged in')
      }
    } catch (error) {
      setMessage('❌ Error: ' + error.message)
    }
    
    setLoading(false)
  }

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Testing Database Connection...</h2>
        <p>{message}</p>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Database Connection Test</h1>
      
      <div style={{
        background: message.includes('✅') ? '#e8f5e8' : '#ffe8e8',
        border: message.includes('✅') ? '1px solid #4caf50' : '1px solid #f44336',
        padding: '15px',
        borderRadius: '5px',
        marginBottom: '20px'
      }}>
        <strong>Status:</strong> {message}
      </div>

      {user && (
        <div style={{
          background: 'white',
          border: '1px solid #ddd',
          borderRadius: '10px',
          padding: '20px',
          marginBottom: '20px'
        }}>
          <h3>User Information</h3>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>User ID:</strong> {user.id}</p>
          <p><strong>Current XP:</strong> {xp}</p>
        </div>
      )}

      <button 
        onClick={testConnection}
        style={{
          padding: '10px 20px',
          background: '#2196f3',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        Test Again
      </button>
    </div>
  )
}

export default SimpleTest
