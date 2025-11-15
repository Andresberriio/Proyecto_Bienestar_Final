import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

function Layout() {
  return (
    <div className="dashboard-container">
      <Sidebar />
      <main className="main-content">
        <Topbar />
        <div className="content" id="mainContent">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
export default Layout;