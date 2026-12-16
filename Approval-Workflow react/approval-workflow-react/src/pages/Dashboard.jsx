
import { useEffect, useState } from "react";
import { getCurrentUser, logoutUser } from "../api/authApi";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("Loading dashboard...");

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await getCurrentUser();
        setUser(response.data);
        setMessage("");
      } catch (error) {
        setMessage("Please login to access the dashboard.");
      }
    }

    loadUser();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
      window.location.href = "/login";
    } catch (error) {
      setMessage("Logout failed. Please try again.");
    }
  };

  if (!user) {
    return <div className="auth-container">{message}</div>;
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Approval Workflow</h1>
        <h2>Dashboard</h2>

        <p>Welcome, {user.name}!</p>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>
        <p>Active: {user.active ? "Yes" : "No"}</p>

        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}

export default Dashboard;
