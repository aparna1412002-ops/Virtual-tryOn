// src/pages/AdminDashboard.js
import React from 'react';

const AdminDashboard = () => {
  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <h2 style={styles.sidebarHeader}>Admin Panel</h2>
        <ul style={styles.sidebarList}>
          <li style={styles.sidebarItem}>Add Product</li>
          <li style={styles.sidebarItem}>View Products</li>
          <li style={styles.sidebarItem}>View Users</li>
          <li style={styles.sidebarItem}>Settings</li>
          <li style={styles.sidebarItem}>Logout</li>
        </ul>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <h1 style={styles.header}>Hello Admin</h1>
        {/* Add more dashboard content here */}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f9f9f9',
  },
  sidebar: {
    width: '250px',
    backgroundColor: '#333',
    color: 'white',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  sidebarHeader: {
    fontSize: '24px',
    marginBottom: '30px',
  },
  sidebarList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    width: '100%',
  },
  sidebarItem: {
    fontSize: '18px',
    padding: '10px',
    width: '100%',
    cursor: 'pointer',
    borderBottom: '1px solid #444',
  },
  sidebarItemHover: {
    backgroundColor: '#555',
  },
  mainContent: {
    flex: 1,
    padding: '20px',
    textAlign: 'center',
  },
  header: {
    fontSize: '32px',
    color: '#333',
  },
};

export default AdminDashboard;
