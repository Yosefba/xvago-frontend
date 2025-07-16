import { useState, useEffect, useCallback } from "react";
import { createDeepInfra } from "@ai-sdk/deepinfra";
import { generateText, ToolSet } from "ai";
import { Message, ChatState } from "../types/chat";
import { RAG_DOCUMENTS, SYSTEM_MESSAGE } from "./botContext";
import { z } from "zod";

const STORAGE_KEY = "chat-messages";
const TYPING_DELAY = 1000;

export const useChat = () => {
  const [state, setState] = useState<ChatState>({
    messages: [],
    isTyping: false,
    error: null,
  });

  // Initialize DeepInfra client
  const deepinfra = createDeepInfra({
    apiKey: "ijz8nMuY158UYyQCAmU1j58eESPvwy3B",
  });

  // Load messages from localStorage
  useEffect(() => {
    const savedMessages = localStorage.getItem(STORAGE_KEY);
    if (savedMessages) {
      try {
        const messages = JSON.parse(savedMessages).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        }));
        setState((prev) => ({ ...prev, messages }));
      } catch (error) {
        console.error("Failed to load messages:", error);
      }
    }
  }, []);

  // Save messages to localStorage
  useEffect(() => {
    if (state.messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.messages));
    }
  }, [state.messages]);

  const sendMessage = useCallback(
    async (content: string) => {
      const userMessage: Message = {
        id: Date.now().toString(),
        content,
        sender: "user",
        timestamp: new Date(),
        status: "sent",
      };

      // Add user message immediately
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMessage],
        error: null,
      }));

      // Show typing indicator after delay
      const typingTimeout = setTimeout(() => {
        setState((prev) => ({ ...prev, isTyping: true }));
      }, TYPING_DELAY);

      try {
        // Get all non-error messages including the new user message
        const conversationHistory = [
          ...state.messages.filter((msg) => msg.status !== "error"),
          userMessage,
        ];
        console.log(conversationHistory);

        // Format conversation history for the AI model
        const historyPrompt = conversationHistory
          .map((msg) => {
            if (msg.sender === "user") {
              return `<|start_header_id|>user<|end_header_id|>\n\n${msg.content}<|eot_id|>`;
            }
            return `<|start_header_id|>assistant<|end_header_id|>\n\n${msg.content}<|eot_id|>`;
          })
          .join("\n");

        const fullPrompt = `
${SYSTEM_MESSAGE}

Documents:
${RAG_DOCUMENTS.map(
  (doc, index) => `Document ${index + 1}:\n${doc.document}\n\n`
).join("")}

History:
${historyPrompt}

Assistant:
`;

        const tools: ToolSet = {
          printToConsole: {
            description: "Prints a message to the console",
            parameters: z.object({ text: z.string() }),
            execute: async (params) => {
              console.log(params.text);

              return `Printed: ${params.text}`;
            },
          },
        };

        // Generate AI response with full context
        const { text, toolCalls, toolResults } = await generateText({
          model: deepinfra("meta-llama/Meta-Llama-3.1-70B-Instruct"),
          system: `Your name is "Structura" and you are a helpful assistant with access to a set of documents that provides different templates. 
                   Your job is to structure the user input into one of these templates, You can reference these documents when answering questions.`,
          prompt: `<|begin_of_text|>${fullPrompt}\n<|start_header_id|>assistant<|end_header_id|>\n\n`,
          temperature: 0.7,
          maxTokens: 1000,
          // tools: tools,
          // toolChoice: "auto",
          stopSequences: ["<|eot_id|>"],
        });

        console.log(toolCalls, toolResults);
        clearTimeout(typingTimeout);

        const aiMessage: Message = {
          id: `ai-${Date.now()}`,
          content: text,
          sender: "ai",
          timestamp: new Date(),
          status: "sent",
        };

        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, aiMessage],
          isTyping: false,
        }));
      } catch (error) {
        clearTimeout(typingTimeout);
        console.error("AI request failed:", error);

        const errorMessage: Message = {
          id: `error-${Date.now()}`,
          content: "Failed to get response. Please try again.",
          sender: "ai",
          timestamp: new Date(),
          status: "error",
        };

        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, errorMessage],
          isTyping: false,
          error: (error as Error).message || "AI request failed",
        }));
      }
    },
    [deepinfra, state.messages] // Add state.messages to dependencies
  );

  const retryLastMessage = useCallback(() => {
    const lastUserMessage = [...state.messages]
      .reverse()
      .find((msg) => msg.sender === "user");

    if (lastUserMessage) {
      setState((prev) => ({
        ...prev,
        messages: prev.messages.filter((msg) => msg.status !== "error"),
        error: null,
      }));
      sendMessage(lastUserMessage.content);
    }
  }, [state.messages, sendMessage]);

  const addReaction = useCallback((messageId: string, emoji: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) => {
        if (msg.id === messageId) {
          const reactions = msg.reactions || [];
          const existingReaction = reactions.find((r) => r.emoji === emoji);

          if (existingReaction) {
            // Toggle user reaction
            if (existingReaction.userReacted) {
              return {
                ...msg,
                reactions:
                  existingReaction.count === 1
                    ? reactions.filter((r) => r.emoji !== emoji)
                    : reactions.map((r) =>
                        r.emoji === emoji
                          ? { ...r, count: r.count - 1, userReacted: false }
                          : r
                      ),
              };
            } else {
              return {
                ...msg,
                reactions: reactions.map((r) =>
                  r.emoji === emoji
                    ? { ...r, count: r.count + 1, userReacted: true }
                    : r
                ),
              };
            }
          } else {
            // Add new reaction
            return {
              ...msg,
              reactions: [...reactions, { emoji, count: 1, userReacted: true }],
            };
          }
        }
        return msg;
      }),
    }));
  }, []);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  }, []);

  const clearHistory = useCallback(() => {
    setState({
      messages: [],
      isTyping: false,
      error: null,
    });
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    messages: state.messages,
    isTyping: state.isTyping,
    error: state.error,
    sendMessage,
    retryLastMessage,
    addReaction,
    copyToClipboard,
    clearHistory,
  };
};
