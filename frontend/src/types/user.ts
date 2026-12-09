/** Backend'in döndürdüğü kullanıcı (register, login, /auth/me). Parola hiçbir zaman gelmez. */
export interface User {
  _id: string;
  name: string;
  email: string;
}

/** POST /auth/login yanıtı. */
export interface LoginResponse {
  token: string;
  user: User;
}
