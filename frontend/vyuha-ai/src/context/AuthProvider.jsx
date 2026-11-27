import { useState } from "react";
import AuthContext from "./AuthContext";

const getUserFromToken = (token) => {
  if (!token) {
    return null;
  }

  try {
    const payload = JSON.parse(
      atob(token.split(".")[1])
    );

    return {
      id: payload.userId,
      role: payload.role,
    };
  } catch (error) {
    console.error(
      "Failed to decode authentication token:",
      error
    );

    return null;
  }
};

/*
  Read the full user profile (name, email, role)
  that was stored in localStorage at login time.
*/
const getProfileFromStorage = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const existingToken =
    localStorage.getItem("token");

  const [token, setToken] =
    useState(existingToken || null);

  const [user, setUser] = useState(
    getUserFromToken(existingToken)
  );

  /*
    profile holds the full user object:
    { name, email, role, ... }
    hydrated from localStorage on page refresh.
  */
  const [profile, setProfile] = useState(
    getProfileFromStorage()
  );

  /*
    login() accepts the JWT and the full user
    profile object returned by the API.
  */
  const login = (jwtToken, userProfile) => {
    localStorage.setItem(
      "token",
      jwtToken
    );

    const decodedUser =
      getUserFromToken(jwtToken);

    setToken(jwtToken);
    setUser(decodedUser);

    if (userProfile) {
      setProfile(userProfile);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        profile,
        role: user?.role || null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};