import { useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateProfileUser,
} from "../api/auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);
    setUser(data.user);
  }

  async function register(details) {
    await registerUser(details);
  }

  async function updateProfile(details) {
    const data = await updateProfileUser(details);
    setUser(data.user);
    return data;
  }

  function updateUser(nextUser) {
    setUser(nextUser);
  }

  async function logout() {
    await logoutUser();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        updateProfile,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
