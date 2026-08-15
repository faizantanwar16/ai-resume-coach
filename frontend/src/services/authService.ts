import api from "./api";

export interface AuthResponse {
  _id: string;
  name: string;
  email: string;
  token: string;
}

export const signup = async (
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>("/auth/signup", {
    name,
    email,
    password,
  });
  return data;
};

export const login = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>("/auth/login", {
    email,
    password,
  });
  return data;
};