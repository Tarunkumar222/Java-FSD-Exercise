
import api from "./axiosConfig";

async function getCsrfHeaders() {
  const response = await api.get("/api/auth/csrf");
  const csrf = response.data.data;

  return {
    [csrf.headerName]: csrf.token,
  };
}

export async function registerUser(userData) {
  const headers = await getCsrfHeaders();

  const response = await api.post(
    "/api/auth/register",
    userData,
    { headers }
  );

  return response.data;
}

export async function loginUser(credentials) {
  const headers = await getCsrfHeaders();

  const response = await api.post(
    "/api/auth/login",
    credentials,
    { headers }
  );

  return response.data;
}

export async function logoutUser() {
  const headers = await getCsrfHeaders();

  const response = await api.post(
    "/api/auth/logout",
    {},
    { headers }
  );

  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get("/api/users/me");
  return response.data;
}
