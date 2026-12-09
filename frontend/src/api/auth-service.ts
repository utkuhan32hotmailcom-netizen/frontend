import type { LoginResponse, User } from "../types/user";
import { api } from "./client";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

/** POST /auth/register — 201 yeni kullanıcı, 409 e-posta zaten kayıtlı. */
export async function register(input: RegisterInput): Promise<User> {
  const { data } = await api.post<User>("/auth/register", input);
  return data;
}

/** POST /auth/login — { token, user }; yanlış bilgide 401. */
export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>("/auth/login", { email, password });
  return data;
}

/** GET /auth/me — token'ın sahibi. Token yok ya da geçersizse 401. */
export async function getCurrentUser(): Promise<User> {
  const { data } = await api.get<User>("/auth/me");
  return data;
}
