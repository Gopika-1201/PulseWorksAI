
import { useEffect, useState } from "react";
import axios from "axios";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:3000/api/tasks")
      .then(res => setTasks(res.data))
      .catch(err => console.log(err));
  }, []);

  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    task => task.status === "pending"
  ).length;

  const completedTasks = tasks.filter(
    task => task.status === "completed"
  ).length;

  const inProgressTasks = tasks.filter(
    task => task.status === "in progress"
  ).length;

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome to PulseWorks Task Management System</p>

      <div className="dashboard-cards">

        <div className="dashboard-card">
          <h3>Total Tasks</h3>
          <h2>{totalTasks}</h2>
        </div>

        <div className="dashboard-card">
          <h3>Pending</h3>
          <h2>{pendingTasks}</h2>
        </div>

        <div className="dashboard-card">
          <h3>In Progress</h3>
          <h2>{inProgressTasks}</h2>
        </div>

        <div className="dashboard-card">
          <h3>Completed</h3>
          <h2>{completedTasks}</h2>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
