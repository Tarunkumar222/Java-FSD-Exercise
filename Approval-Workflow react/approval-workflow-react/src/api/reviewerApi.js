import api from "./axiosConfig";

async function getCsrfHeaders() {
  const response = await api.get("/api/auth/csrf");
  const csrf = response.data;

  return {
    [csrf.headerName]: csrf.token,
  };
}

export async function getAssignedRequests(reviewerId, filters = {}) {
  const response = await api.get("/api/requests", {
    params: {
      assignedReviewerId: reviewerId,
      page: 0,
      size: 100,
      ...filters,
    },
  });

  return response.data.data;
}

export async function approveRequest(id, reason = "") {
  const headers = await getCsrfHeaders();

  const response = await api.post(
    `/api/requests/${id}/approve`,
    { reason },
    { headers }
  );

  return response.data.data;
}

export async function rejectRequest(id, reason = "") {
  const headers = await getCsrfHeaders();

  const response = await api.post(
    `/api/requests/${id}/reject`,
    { reason },
    { headers }
  );

  return response.data.data;
}

export async function escalateRequest(id) {
  const headers = await getCsrfHeaders();

  const response = await api.post(
    `/api/requests/${id}/escalate`,
    {},
    { headers }
  );

  return response.data.data;
}