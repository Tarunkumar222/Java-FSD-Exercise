import api from "./axiosConfig";

async function getCsrfHeaders() {
  const response = await api.get("/api/auth/csrf");
  const csrf = response.data;

  return {
    [csrf.headerName]: csrf.token,
  };
}

export async function createRequest(requestData) {
  const headers = await getCsrfHeaders();

  const response = await api.post(
    "/api/requests",
    requestData,
    { headers }
  );

  return response.data.data;
}

export async function getRequests() {
  const response = await api.get("/api/requests");
  return response.data.data;
}

export async function getRequestById(id) {
  const response = await api.get(`/api/requests/${id}`);
  return response.data.data;
}

export async function submitRequest(id) {
  const headers = await getCsrfHeaders();

  const response = await api.post(
    `/api/requests/${id}/submit`,
    {},
    { headers }
  );

  return response.data.data;
}

export async function updateRequest(id, requestData) {
  const headers = await getCsrfHeaders();

  const response = await api.put(
    `/api/requests/${id}`,
    requestData,
    { headers }
  );

  return response.data.data;
}

export async function deleteRequest(id) {
  const headers = await getCsrfHeaders();

  const response = await api.delete(
    `/api/requests/${id}`,
    { headers }
  );

  return response.data;
}