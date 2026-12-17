import { useEffect, useState } from "react";

import { getCurrentUser, logoutUser } from "../api/authApi";

import {
  createRequest,
  getRequests,
  getRequestById,
  submitRequest,
  updateRequest,
  deleteRequest,
} from "../api/requestApi";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const [message, setMessage] = useState("Loading dashboard...");
  const [requestMessage, setRequestMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "IT",
    priority: "MEDIUM",
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const response = await getCurrentUser();
      setUser(response.data);
      setMessage("");

      await loadRequests();
    } catch (error) {
      console.error("DASHBOARD ERROR:", error);
      setMessage("Please login to access the dashboard.");
    }
  }

  async function loadRequests() {
    try {
      const response = await getRequests();
      setRequests(response.content || []);
    } catch (error) {
      console.error("REQUEST FETCH ERROR:", error);
      setRequestMessage(
        error.response?.data?.message || "Unable to load requests."
      );
    }
  }

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  function resetForm() {
    setEditingId(null);

    setForm({
      title: "",
      description: "",
      category: "IT",
      priority: "MEDIUM",
    });
  }

  async function handleSaveRequest(event) {
    event.preventDefault();

    setLoading(true);
    setRequestMessage("");

    try {
      if (editingId) {
        await updateRequest(editingId, form);
        setRequestMessage("Request updated successfully!");
      } else {
        await createRequest(form);
        setRequestMessage("Draft request created successfully!");
      }

      resetForm();
      await loadRequests();
    } catch (error) {
      console.error("SAVE REQUEST ERROR:", error);

      setRequestMessage(
        error.response?.data?.message ||
        "Unable to save request."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleEditRequest(request) {
    if (request.status !== "DRAFT") {
      setRequestMessage("Only DRAFT requests can be edited.");
      return;
    }

    setEditingId(request.id);

    setForm({
      title: request.title || "",
      description: request.description || "",
      category: request.category || "IT",
      priority: request.priority || "MEDIUM",
    });

    setRequestMessage("Editing draft request.");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleDeleteRequest(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this draft?"
    );

    if (!confirmed) return;

    try {
      await deleteRequest(id);

      setRequestMessage("Draft deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      if (selectedRequest?.id === id) {
        setSelectedRequest(null);
      }

      await loadRequests();
    } catch (error) {
      console.error("DELETE ERROR:", error);

      setRequestMessage(
        error.response?.data?.message ||
        "Unable to delete request."
      );
    }
  }

  async function handleSubmitRequest(id) {
    try {
      await submitRequest(id);

      setRequestMessage("Request submitted successfully!");

      await loadRequests();
    } catch (error) {
      console.error("SUBMIT ERROR:", error);

      setRequestMessage(
        error.response?.data?.message ||
        "Unable to submit request."
      );
    }
  }

  async function handleViewDetails(id) {
    setDetailLoading(true);
    setSelectedRequest(null);

    try {
      const request = await getRequestById(id);
      setSelectedRequest(request);
    } catch (error) {
      console.error("DETAIL ERROR:", error);

      setRequestMessage(
        error.response?.data?.message ||
        "Unable to load request details."
      );
    } finally {
      setDetailLoading(false);
    }
  }

  function displayUser(value, fallback = "Not available") {
    if (!value) return fallback;

    if (typeof value === "object") {
      return value.name || fallback;
    }

    return value;
  }

  function formatDate(date) {
    if (!date) return "Not available";
    return new Date(date).toLocaleString();
  }

  async function handleLogout() {
    try {
      await logoutUser();
      window.location.href = "/login";
    } catch (error) {
      console.error("LOGOUT ERROR:", error);
      setMessage("Logout failed.");
    }
  }

  if (!user) {
    return <div className="auth-container">{message}</div>;
  }

  return (
    <div className="auth-container">
      <div
        className="auth-card"
        style={{ maxWidth: "850px", width: "100%" }}
      >
        <h1>Approval Workflow</h1>
        <h2>Dashboard</h2>

        <h3>Welcome, {user.name}!</h3>

        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>
        <p>Active: {user.active ? "Yes" : "No"}</p>

        <hr />

        <h2>
          {editingId ? "Edit Draft Request" : "Create New Request"}
        </h2>

        <form onSubmit={handleSaveRequest}>
          <input
            type="text"
            name="title"
            placeholder="Request Title"
            value={form.title}
            onChange={handleChange}
            maxLength="120"
            required
          />

          <br /><br />

          <textarea
            name="description"
            placeholder="Request Description"
            value={form.description}
            onChange={handleChange}
            maxLength="2000"
            rows="4"
            required
            style={{ width: "100%", padding: "10px" }}
          />

          <br /><br />

          <label>Category</label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            style={{ width: "100%", padding: "10px" }}
          >
            <option value="IT">IT</option>
            <option value="HR">HR</option>
            <option value="PROCUREMENT">PROCUREMENT</option>
            <option value="FINANCE">FINANCE</option>
            <option value="GENERAL">GENERAL</option>
          </select>

          <br /><br />

          <label>Priority</label>

          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            style={{ width: "100%", padding: "10px" }}
          >
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>

          <br /><br />

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : editingId
              ? "Update Request"
              : "Create Request"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              style={{ marginLeft: "10px" }}
            >
              Cancel Edit
            </button>
          )}
        </form>

        {requestMessage && <p>{requestMessage}</p>}

        <hr />

        <h2>My Requests</h2>

        {requests.length === 0 ? (
          <p>No requests found.</p>
        ) : (
          requests.map((request) => {
            const isDraft = request.status === "DRAFT";

            return (
              <div
                key={request.id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "15px",
                  marginBottom: "15px",
                  textAlign: "left",
                }}
              >
                <h3>{request.title}</h3>

                <p><b>Request No:</b> {request.requestNo}</p>
                <p><b>Category:</b> {request.category}</p>
                <p><b>Priority:</b> {request.priority}</p>
                <p><b>Status:</b> {request.status}</p>

                <button onClick={() => handleViewDetails(request.id)}>
                  View Details
                </button>

                <button
                  disabled={!isDraft}
                  onClick={() => handleEditRequest(request)}
                  style={{ marginLeft: "8px" }}
                >
                  Edit Draft
                </button>

                <button
                  disabled={!isDraft}
                  onClick={() => handleDeleteRequest(request.id)}
                  style={{ marginLeft: "8px" }}
                >
                  Delete Draft
                </button>

                {isDraft && (
                  <button
                    onClick={() => handleSubmitRequest(request.id)}
                    style={{ marginLeft: "8px" }}
                  >
                    Submit Request
                  </button>
                )}

                {!isDraft && (
                  <p style={{ fontSize: "13px" }}>
                    Editing and deleting are available only for draft requests.
                  </p>
                )}
              </div>
            );
          })
        )}

        <hr />

        {detailLoading && <p>Loading request details...</p>}

        {selectedRequest && (
          <div
            style={{
              border: "2px solid #555",
              borderRadius: "10px",
              padding: "20px",
              marginTop: "20px",
              textAlign: "left",
            }}
          >
            <h2>Request Details</h2>

            <p><b>Request No:</b> {selectedRequest.requestNo}</p>
            <p><b>Title:</b> {selectedRequest.title}</p>
            <p><b>Description:</b> {selectedRequest.description}</p>
            <p><b>Category:</b> {selectedRequest.category}</p>
            <p><b>Priority:</b> {selectedRequest.priority}</p>
            <p><b>Status:</b> {selectedRequest.status}</p>

            <p>
              <b>Created By:</b>{" "}
              {displayUser(selectedRequest.createdBy)}
            </p>

            <p>
              <b>Assigned Reviewer:</b>{" "}
              {displayUser(
                selectedRequest.assignedReviewer,
                "Not assigned"
              )}
            </p>

            <p>
              <b>Created At:</b>{" "}
              {formatDate(selectedRequest.createdAt)}
            </p>

            <p>
              <b>Submitted At:</b>{" "}
              {formatDate(selectedRequest.submittedAt)}
            </p>

            <p>
              <b>Updated At:</b>{" "}
              {formatDate(selectedRequest.updatedAt)}
            </p>

            <hr />

            <h3>Request History</h3>

            {selectedRequest.history?.length > 0 ? (
              selectedRequest.history.map((item, index) => (
                <div
                  key={index}
                  style={{
                    borderLeft: "3px solid #555",
                    padding: "10px",
                    marginBottom: "12px",
                  }}
                >
                  {Object.entries(item).map(([key, value]) => (
                    <p key={key}>
                      <b>{key}:</b>{" "}
                      {value == null
                        ? "Not available"
                        : typeof value === "object"
                        ? JSON.stringify(value)
                        : String(value)}
                    </p>
                  ))}
                </div>
              ))
            ) : (
              <p>No history available.</p>
            )}

            <button onClick={() => setSelectedRequest(null)}>
              Close Details
            </button>
          </div>
        )}

        <br />

        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}

export default Dashboard;