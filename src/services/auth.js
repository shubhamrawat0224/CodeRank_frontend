const KEY = "coderank_token";
const USER_KEY = "coderank_user";

export const saveToken = (token) => {
  localStorage.setItem(KEY, token);
};
export const getToken = () => localStorage.getItem(KEY);
export const clearToken = () => {
  localStorage.removeItem(KEY);
  localStorage.removeItem(USER_KEY);
};
export const saveUser = (user) =>
  localStorage.setItem(USER_KEY, JSON.stringify(user));
export const getUser = () => {
  const s = localStorage.getItem(USER_KEY);
  return s ? JSON.parse(s) : null;
};
