import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Import useAuth

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { currentUser } = useAuth(); // Get current user from context

  // Redirect if already logged in
  React.useEffect(() => {
    if (currentUser) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert('Please enter email and password');
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert('Login successful');
      // Navigate to home page after successful login
      navigate('/');
    } catch (error) {
      alert('Login failed: ' + error.message);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert('Please enter email and password');
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert('Admin login successful');
      // Navigate to admin page after successful login
      navigate('/admin');
    } catch (error) {
      alert('Admin login failed: ' + error.message);
    }
  };

  const styles = {
    container: {
      height: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'linear-gradient(to right, #43cea2, #185a9d)',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    },
    formWrapper: {
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      padding: '2.5rem',
      borderRadius: '20px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
      width: '100%',
      maxWidth: '420px',
      border: '1px solid rgba(255, 255, 255, 0.2)',
    },
    heading: {
      textAlign: 'center',
      marginBottom: '2rem',
      fontSize: '2.2rem',
      color: '#1a365d',
      fontWeight: '700',
      background: 'linear-gradient(135deg, #43cea2, #185a9d)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
    },
    input: {
      width: '100%',
      padding: '1rem',
      marginBottom: '1.2rem',
      borderRadius: '12px',
      border: '2px solid #e2e8f0',
      fontSize: '1rem',
      outline: 'none',
      transition: 'all 0.3s ease',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
    },
    inputFocus: {
      borderColor: '#43cea2',
      boxShadow: '0 0 0 3px rgba(67, 206, 162, 0.1)',
      backgroundColor: 'white',
    },
    button: {
      width: '100%',
      padding: '1rem',
      background: 'linear-gradient(135deg, #43cea2, #185a9d)',
      color: '#fff',
      border: 'none',
      borderRadius: '12px',
      fontSize: '1.1rem',
      fontWeight: '600',
      cursor: 'pointer',
      marginBottom: '12px',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(67, 206, 162, 0.3)',
    },
    adminButton: {
      width: '100%',
      padding: '1rem',
      background: 'linear-gradient(135deg, #e53e3e, #c53030)',
      color: '#fff',
      border: 'none',
      borderRadius: '12px',
      fontSize: '1.1rem',
      fontWeight: '600',
      cursor: 'pointer',
      marginBottom: '12px',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(229, 62, 62, 0.3)',
    },
    bottomText: {
      textAlign: 'center',
      marginTop: '1.2rem',
      fontSize: '0.95rem',
      color: '#4a5568',
    },
    link: {
      color: '#185a9d',
      textDecoration: 'none',
      fontWeight: '600',
      marginLeft: '5px',
      transition: 'color 0.3s ease',
    },
    adminLink: {
      color: '#e53e3e',
      textDecoration: 'none',
      fontWeight: '600',
      marginLeft: '5px',
      transition: 'color 0.3s ease',
    },
    buttonGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    },
    welcomeText: {
      textAlign: 'center',
      marginBottom: '1.5rem',
      fontSize: '1rem',
      color: '#718096',
      fontWeight: '500',
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.formWrapper}>
        <h2 style={styles.heading}>Welcome Back</h2>
        <p style={styles.welcomeText}>Sign in to your account to continue</p>
        
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          style={styles.input}
          onFocus={(e) => {
            e.target.style.borderColor = '#43cea2';
            e.target.style.boxShadow = '0 0 0 3px rgba(67, 206, 162, 0.1)';
            e.target.style.backgroundColor = 'white';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e2e8f0';
            e.target.style.boxShadow = 'none';
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
          }}
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          style={styles.input}
          onFocus={(e) => {
            e.target.style.borderColor = '#43cea2';
            e.target.style.boxShadow = '0 0 0 3px rgba(67, 206, 162, 0.1)';
            e.target.style.backgroundColor = 'white';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e2e8f0';
            e.target.style.boxShadow = 'none';
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
          }}
          required
        />
        
        <div style={styles.buttonGroup}>
          <button 
            type="submit" 
            onClick={handleLogin} 
            style={styles.button}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(67, 206, 162, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(67, 206, 162, 0.3)';
            }}
          >
            Login as User
          </button>
          <button 
            type="button" 
            onClick={handleAdminLogin} 
            style={styles.adminButton}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(229, 62, 62, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(229, 62, 62, 0.3)';
            }}
          >
            Login as Admin
          </button>
        </div>

        <div style={styles.bottomText}>
          <span>Forgot your password?</span>
          <Link to="/forgot-password" style={styles.link}>Reset Password</Link>
        </div>

        <div style={styles.bottomText}>
          <span>New here?</span>
          <Link to="/create-account" style={styles.link}>Create Account</Link>
        </div>

        <div style={styles.bottomText}>
          <span>Admin access?</span>
          <Link to="/admin" style={styles.adminLink}>Admin Dashboard</Link>
        </div>
      </form>
    </div>
  );
}

export default LoginPage;