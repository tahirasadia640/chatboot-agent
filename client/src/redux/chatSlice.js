// redux/chatSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  messages: [], // Stores all chat messages
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addMessage: (state, action) => {
      // action.payload should be { sender: 'user' | 'bot', text: 'message text' }
      state.messages.push(action.payload);
    },
    clearMessages: (state) => {
      state.messages = [];
    },
  },
});

export const { addMessage, clearMessages } = chatSlice.actions;

export default chatSlice.reducer;
