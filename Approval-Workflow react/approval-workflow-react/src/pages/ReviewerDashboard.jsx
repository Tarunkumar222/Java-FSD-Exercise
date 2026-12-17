import { useEffect, useState } from "react";

import { getCurrentUser, logoutUser } from "../api/authApi";

import {
  getAssignedRequests,
  approveRequest,
  rejectRequest,
  escalateRequest,
} from "../api/reviewerApi";

import { getRequestById } from "../api/requestApi";

function ReviewerDashboard() {
  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("Loading dashboard...");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const response = await getCurrentUser();
      const currentUser = response.data;

      setUser(currentUser);
      await loadRequests(currentUser.id);
      setMessage("");
    } catch (error) {
      console.error("REVIEWER DASHBOARD ERROR:", error);
      setMessage("Unable to load reviewer dashboard. Please login again.");
    }
  }

  async function loadRequests(reviewerId = user?.id) {
    if (!reviewerId) return;

    try {
      const filters = {};

      if (statusFilter) filters.status = statusFilter;
      if (priorityFilter) filters.priority = priorityFilter;
      if (categoryFilter) filters.category = categoryFilter;

      const response = await getAssignedRequests(reviewerId, filters);
      setRequests(response.content || []);
    } catch (error) {
      console.error("REQUEST FETCH ERROR:", error);
      setMessage(
        error.response?.data?.message || "Unable to load assigned requests."
      );
    }
  }

  async function handleApprove(id) {
    setLoading(true);
    setMessage("");

    try {
      await approveRequest(id, reason);
      setMessage("Request approved successfully!");
      setReason("");
      setSelectedRequest(null);
      await loadRequests();
    } catch (error) {
      console.error("APPROVE ERROR:", error);
      setMessage(
        error.response?.data?.message || "Unable to approve request."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleReject(id) {
    setLoading(true);
    setMessage("");

    try {
      await rejectRequest(id, reason);
      setMessage("Request rejected successfully!");
      setReason("");
      setSelectedRequest(null);
      await loadRequests();
    } catch (error) {
      console.error("REJECT ERROR:", error);
      setMessage(
        error.response?.data?.message || "Unable to reject request."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleEscalate(id) {
    setLoading(true);
    setMessage("");

    try {
      await escalateRequest(id);
      setMessage("Request escalated successfully!");
      setSelectedRequest(null);
      await loadRequests();
    } catch (error) {
      console.error("ESCALATE ERROR:", error);
      setMessage(
        error.response?.data?.message || "Unable to escalate request."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleViewDetails(id) {
    try {
      const response = await getRequestById(id);
      setSelectedRequest(response);
      setReason("");
    } catch (error) {
      console.error("DETAIL ERROR:", error);
      setMessage("Unable to load request details.");
    }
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

  const pendingCount = requests.filter(
    (r) => r.status === "PENDING"
  ).length;

  const approvedCount = requests.filter(
    (r) => r.status === "APPROVED"
  ).length;

  const rejectedCount = requests.filter(
    (r) => r.status === "REJECTED"
  ).length;

  return (
    <div className="auth-container">
      <div
        className="auth-card"
        style={{ maxWidth: "950px", width: "100%" }}
      >
        <h1>Approval Workflow</h1>
        <h2>Reviewer Dashboard</h2>

        <h3>Welcome, {user.name}!</h3>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>

        <hr />

        <h2>Request Overview</h2>

        <p>Total Assigned Requests: {requests.length}</p>
        <p>Pending Requests: {pendingCount}</p>
        <p>Approved Requests: {approvedCount}</p>
        <p>Rejected Requests: {rejectedCount}</p>

        <hr />

        <h2>Filter Requests</h2>

        <label>Status</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="ESCALATED">ESCALATED</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="CLOSED">CLOSED</option>
        </select>

        <br /><br />

        <label>Priority</label>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>

        <br /><br />

        <label>Category</label>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="IT">IT</option>
          <option value="HR">HR</option>
          <option value="PROCUREMENT">PROCUREMENT</option>
          <option value="FINANCE">FINANCE</option>
          <option value="GENERAL">GENERAL</option>
        </select>

        <br /><br />

        <button onClick={() => loadRequests()}>
          Apply Filters
        </button>

        <button
          onClick={() => {
            setStatusFilter("");
            setPriorityFilter("");
            setCategoryFilter("");
            setTimeout(() => loadRequests(), 0);
          }}
          style={{ marginLeft: "10px" }}
        >
          Reset Filters
        </button>

        <hr />

        <h2>My Assigned Requests</h2>

        {requests.length === 0 ? (
          <p>No assigned requests found.</p>
        ) : (
          requests.map((request) => (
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

              {(request.status === "PENDING" ||
                request.status === "ESCALATED") && (
                <>
                  <button
                    disabled={loading}
                    onClick={() => handleApprove(request.id)}
                    style={{ marginLeft: "8px" }}
                  >
                    Approve
                  </button>

                  <button
                    disabled={loading}
                    onClick={() => handleReject(request.id)}
                    style={{ marginLeft: "8px" }}
                  >
                    Reject
                  </button>
                </>
              )}

              {request.status === "PENDING" && (
                <button
                  disabled={loading}
                  onClick={() => handleEscalate(request.id)}
                  style={{ marginLeft: "8px" }}
                >
                  Escalate
                </button>
              )}
            </div>
          ))
        )}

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

            <p><b>Title:</b> {selectedRequest.title}</p>
            <p><b>Description:</b> {selectedRequest.description}</p>
            <p><b>Category:</b> {selectedRequest.category}</p>
            <p><b>Priority:</b> {selectedRequest.priority}</p>
            <p><b>Status:</b> {selectedRequest.status}</p>
            <p><b>Request No:</b> {selectedRequest.requestNo}</p>
            <p><b>Created At:</b> {formatDate(selectedRequest.createdAt)}</p>
            <p><b>Submitted At:</b> {formatDate(selectedRequest.submittedAt)}</p>

            <h3>Decision Reason</h3>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1000}
              rows="4"
              placeholder="Enter optional approval or rejection reason"
              style={{ width: "100%", padding: "10px" }}
            />

            {(selectedRequest.status === "PENDING" ||
              selectedRequest.status === "ESCALATED") && (
              <>
                <button
                  disabled={loading}
                  onClick={() => handleApprove(selectedRequest.id)}
                >
                  Approve
                </button>

                <button
                  disabled={loading}
                  onClick={() => handleReject(selectedRequest.id)}
                  style={{ marginLeft: "8px" }}
                >
                  Reject
                </button>
              </>
            )}

            <button
              onClick={() => setSelectedRequest(null)}
              style={{ marginLeft: "8px" }}
            >
              Close Details
            </button>
          </div>
        )}

        {message && <p>{message}</p>}

        <hr />

        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}

export default ReviewerDashboard;