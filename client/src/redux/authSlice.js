import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: localStorage.getItem("token") || null,
  isAuthenticated: !!localStorage.getItem("token"),
  user: JSON.parse(localStorage.getItem("user")) || null,
  avatar: localStorage.getItem("avatar") || null, // ✅ add avatar
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      state.avatar = user.avatar || null; // ✅ get avatar from user data
      state.isAuthenticated = true;

      // ✅ Save everything in localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      if (user.avatar) localStorage.setItem("avatar", user.avatar);
    },

    logout: (state) => {
      state.token = null;
      state.user = null;
      state.avatar = null; // ✅ clear avatar
      state.isAuthenticated = false;

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("avatar");
    },

    // ✅ New: update avatar after upload
    updateAvatar: (state, action) => {
      const newAvatar = action.payload;
      state.avatar = newAvatar;

      // update user object as well
      if (state.user) {
        state.user.avatar = newAvatar;
        localStorage.setItem("user", JSON.stringify(state.user));
      }

      localStorage.setItem("avatar", newAvatar);
    },
  },
});

export const { login, logout, updateAvatar } = authSlice.actions;
export default authSlice.reducer;
