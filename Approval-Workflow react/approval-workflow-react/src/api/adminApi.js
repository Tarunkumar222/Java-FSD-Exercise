import api from "./axiosConfig";

async function getCsrfHeaders() {
  const response = await api.get("/api/auth/csrf");
  const csrf = response.data;

  return {
    [csrf.headerName]: csrf.token
  };
}

export async function getAllUsers() {
  const response = await api.get("/api/users", {
    params: {
      page: 0,
      size: 100
    }
  });

  return response.data;
}

export async function updateUserStatus(userId, active) {
  const headers = await getCsrfHeaders();

  const response = await api.patch(
    `/api/users/${userId}/active`,
    { active },
    { headers }
  );

  return response.data;
}

export async function updateUser(userId, userData) {
  const headers = await getCsrfHeaders();

  const response = await api.put(
    `/api/users/${userId}`,
    userData,
    { headers }
  );

  return response.data;
}

export async function getAllRequests() {
  const response = await api.get("/api/requests", {
    params: {
      page: 0,
      size: 100
    }
  });

  return response.data.data;
}

export async function assignRequest(requestId, reviewerId) {
  const headers = await getCsrfHeaders();

  const response = await api.patch(
    `/api/requests/${requestId}/assign/${reviewerId}`,
    {},
    { headers }
  );

  return response.data;
}