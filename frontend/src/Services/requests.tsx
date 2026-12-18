import axios from "axios";
import type { newApplicationType } from "../Types/ApplicationType";

// The JWT is stored in memory and attached to protected API requests.
let token: string | null = null;

const api = axios.create({
  baseURL: "/api",
});

// Automatically log the user out if the server rejects a request as unauthorized.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Skip login, a wrong password also returns 401
    if (
      error.response?.status === 401 &&
      !error.config?.url?.startsWith("/login")
    ) {
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

// Store the JWT in memory so every authenticated request can reuse it.
export function setToken(newToken: string | null) {
  token = newToken ? `Bearer ${newToken}` : null;
}

// Fetch the current user's application board from the backend.
export async function getAll() {
  const config = {
    headers: { Authorization: token },
  };
  const response = await api.get("/applications", config);
  return response.data;
}

// Create a new job application record for the authenticated user.
export async function create(application: newApplicationType) {
  const config = {
    headers: { Authorization: token },
  };
  const response = await api.post("/applications", application, config);
  return response.data;
}

// Remove a specific application by id.
export async function remove(applicationid: string) {
  const config = {
    headers: { Authorization: token },
  };
  const response = await api.delete(`/applications/${applicationid}`, config);
  return response.data;
}

// Authenticate a user and get a JWT back from the server.
export async function login(credentials: {
  password: string;
  username: string;
}) {
  const response = await api.post("/login", credentials);
  return response.data;
}

// Register a new user account.
export async function register(credentials: {
  username: string;
  password: string;
}) {
  const response = await api.post("/users", credentials);
  return response.data;
}
