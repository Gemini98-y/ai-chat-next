import { create } from 'zustand';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

type ChatStore = {
  messages: Message[];
  loading: boolean;
  addMessage: (msg: Message) => void;
  updateMessage: (index: number, content: string) => void;
  setLoading: (loading: boolean) => void;
};

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  loading: false,

  addMessage: (msg) => {
    set({
      messages: [...get().messages, msg],
    });
  },

  updateMessage: (index, content) => {
    set({
      messages: get().messages.map((m, i) =>
        i === index ? { ...m, content } : m
      ),
    });
  },

  setLoading: (loading) => {
    set({ loading });
  },
}));