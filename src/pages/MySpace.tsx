import React from 'react';
import '../css/MySpace.css';

const MySpace: React.FC = () => {
  return (
    <div className="myspace-container">
      <div className="myspace-header">
        <h2>MY SPACE</h2>
      </div>
      <div className="myspace-grid">
        <div className="myspace-item">
          <img src="/logo/ma1.png" alt="Meetings" className="myspace-icon" />
          <h3>MY MEETINGS</h3>
        </div>
        <div className="myspace-item">
          <img src="/logo/ma4.png" alt="Approvals" className="myspace-icon" />
          <h3>MY APPROVALS</h3>
        </div>
        <div className="myspace-item">
          <img src="/logo/ma2.png" alt="Requests" className="myspace-icon" />
          <h3>MY REQUESTS</h3>
        </div>
        <div className="myspace-item">
          <img src="/logo/ma5.png" alt="Reports" className="myspace-icon" />
          <h3>REPORTS</h3>
        </div>
        <div className="myspace-item">
          <img src="/logo/ma3.png" alt="Tasks" className="myspace-icon" />
          <h3>MY TASKS</h3>
        </div>
        <div className="myspace-item">
          <img src="/logo/ma6.png" alt="Reportee" className="myspace-icon" />
          <h3>MY REPORTEE</h3>
        </div>
      </div>
    </div>
  );
};

export default MySpace;