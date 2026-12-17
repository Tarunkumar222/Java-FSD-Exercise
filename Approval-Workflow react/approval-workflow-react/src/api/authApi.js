import api from "./axiosConfig";

async function getCsrfHeaders() {
  try {
    const response = await api.get("/api/auth/csrf");
    const csrf = response.data;

    return {
      [csrf.headerName]: csrf.token,
    };
  } catch (error) {
    console.error("CSRF TOKEN ERROR");
    console.error("ERROR NAME:", error.name);
    console.error("ERROR MESSAGE:", error.message);
    console.error("ERROR CODE:", error.code);
    console.error("FULL ERROR:", error);
    throw error;
  }
}

export async function registerUser(userData) {
  try {
    const headers = await getCsrfHeaders();

    console.log("Sending registration request...");

    const response = await api.post(
      "/api/auth/register",
      userData,
      { headers }
    );

    console.log("Registration successful!");
    console.log("STATUS:", response.status);
    console.log("RESPONSE:", response.data);

    return response.data;
  } catch (error) {
    console.error("REGISTRATION ERROR");
    console.error("ERROR NAME:", error.name);
    console.error("ERROR MESSAGE:", error.message);
    console.error("ERROR CODE:", error.code);
    console.error("ERROR STATUS:", error.response?.status);
    console.error("ERROR DATA:", error.response?.data);
    console.error("FULL ERROR:", error);

    throw error;
  }
}

export async function loginUser(credentials) {
  try {
    const headers = await getCsrfHeaders();

    const response = await api.post(
      "/api/auth/login",
      credentials,
      { headers }
    );

    return response.data;
  } catch (error) {
    console.error("LOGIN ERROR:", error.message);
    console.error("LOGIN RESPONSE:", error.response?.data);
    throw error;
  }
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