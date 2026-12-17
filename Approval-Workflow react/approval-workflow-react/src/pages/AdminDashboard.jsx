import { useEffect, useState } from "react";
import {
  getAllUsers,
  updateUserStatus,
  getAllRequests,
  assignRequest
} from "../api/adminApi";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedReviewers, setSelectedReviewers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [userResponse, requestResponse] = await Promise.all([
        getAllUsers(),
        getAllRequests()
      ]);

      setUsers(userResponse.data?.content || []);
      setRequests(requestResponse?.content || []);

    } catch (err) {
      console.error("DASHBOARD ERROR:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleStatusChange(user) {
    try {
      setError("");
      setMessage("");

      await updateUserStatus(user.id, !user.active);

      setMessage("User status updated successfully.");
      await loadDashboard();

    } catch (err) {
      console.error("STATUS ERROR:", err);
      setError("Unable to update user status.");
    }
  }

  async function handleAssign(requestId) {
    const reviewerId = selectedReviewers[requestId];

    if (!reviewerId) {
      setError("Please select a reviewer.");
      return;
    }

    try {
      setError("");
      setMessage("");

      await assignRequest(requestId, reviewerId);

      setMessage("Request assigned successfully!");

      setSelectedReviewers((previous) => ({
        ...previous,
        [requestId]: ""
      }));

      await loadDashboard();

    } catch (err) {
      console.error("ASSIGNMENT ERROR:", err);
      setError(
        err.response?.data?.message ||
        "Unable to assign request. Please check backend."
      );
    }
  }

  const filteredUsers = users.filter((user) => {
    const value = search.toLowerCase();

    return (
      user.name?.toLowerCase().includes(value) ||
      user.email?.toLowerCase().includes(value) ||
      user.role?.toLowerCase().includes(value)
    );
  });

  const reviewers = users.filter(
    (user) => user.role === "REVIEWER" && user.active
  );

  return (
    <div style={{
      padding: "30px",
      background: "#f1f5f9",
      minHeight: "100vh"
    }}>

      <h1>Admin Dashboard</h1>
      <p>Approval Workflow Management System</p>

      <button type="button" onClick={loadDashboard}>
        Refresh Dashboard
      </button>

      <button
        type="button"
        onClick={() => window.location.href = "/login"}
      >
        Logout
      </button>

      {message && (
        <p style={{ color: "green", fontWeight: "bold" }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: "red", fontWeight: "bold" }}>
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          {/* USER MANAGEMENT */}

          <h2>User Management</h2>
          <h3>Total Users: {users.length}</h3>

          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{
              padding: "10px",
              width: "300px"
            }}
          />

          <div style={{ overflowX: "auto" }}>
            <table
              border="1"
              cellPadding="12"
              style={{
                width: "100%",
                background: "white",
                marginTop: "20px"
              }}
            >
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.active ? "Active" : "Inactive"}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(user)}
                      >
                        {user.active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="5">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <hr />

          {/* REQUEST ASSIGNMENT */}

          <h2>Request Assignment</h2>
          <h3>Total Requests: {requests.length}</h3>

          {reviewers.length === 0 && (
            <p style={{ color: "red" }}>
              No active reviewers available.
            </p>
          )}

          {requests.length === 0 ? (
            <p>No requests available.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                border="1"
                cellPadding="12"
                style={{
                  width: "100%",
                  background: "white",
                  marginTop: "20px"
                }}
              >
                <thead>
                  <tr>
                    <th>Request Number</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Select Reviewer</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id}>
                      <td>
                        {request.requestNumber || request.id}
                      </td>

                      <td>
                        {request.title || request.description || "-"}
                      </td>

                      <td>{request.category}</td>
                      <td>{request.priority}</td>
                      <td>{request.status}</td>

                      <td>
                        <select
                          value={selectedReviewers[request.id] || ""}
                          onChange={(event) =>
                            setSelectedReviewers((previous) => ({
                              ...previous,
                              [request.id]: event.target.value
                            }))
                          }
                        >
                          <option value="">Select Reviewer</option>

                          {reviewers.map((reviewer) => (
                            <option
                              key={reviewer.id}
                              value={reviewer.id}
                            >
                              {reviewer.name} ({reviewer.email})
                            </option>
                          ))}
                        </select>
                      </td>

                      <td>
                        <button
                          type="button"
                          disabled={
                            request.status !== "PENDING" ||
                            reviewers.length === 0
                          }
                          onClick={() => handleAssign(request.id)}
                        >
                          Assign
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default AdminDashboard;