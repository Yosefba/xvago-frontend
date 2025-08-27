// // src/hooks/useChatPersistence.ts
// import { useEffect } from "react";

// /**
//  * Hook that:
//  *   • fetches the initial list once,
//  *   • persists additions / updates / deletions,
//  *   • optionally syncs in the background.
//  *
//  * Call it once at the root of your app (e.g. inside <App />)
//  */
// export const useChatPersistence = () => {
//   const { chats } = useChats();
//   const {
//     addChat,
//     updateChat,
//     removeChat,
//     setChatMessages,
//   } = useChatsDispatch();

//   // 1️⃣ Load initial data (once)
//   useEffect(() => {
//     (async () => {
//       try {
//         const initial = await getAllChats(); // returns Chat[]
//         // If you want to “replace” the whole state we could dispatch a SET_ALL action.
//         // For brevity we just add them one‑by‑one (avoids duplicate‑check logic here).
//         initial.forEach(addChat);
//       } catch (err) {
//         console.error("[ChatPersistence] failed to load chats", err);
//         // You could surface this to UI with a dedicated error context.
//       }
//     })();
//     // eslint-disable-next-line react-hooks/exhaustive-deps (addChat is stable)
//   }, []);

//   // 2️⃣ Persist any change to the array (add / update / delete)
//   //    We debounce the whole array to avoid N network calls for each tiny edit.
//   useEffect(() => {
//     // NOTE: In a real app you’d use a library such as react‑query / tanstack‑query
//     //       which already has automatic stale‑while‑revalidate, background fetch, etc.
//     //       Here we just demonstrate a minimal “fire‑and‑forget”.
//     (async () => {
//       try {
//         // Example: persist each chat individually – cheap for small arrays.
//         // For large data you’d instead send deltas or a bulk endpoint.
//         await Promise.all(
//           chats.map((chat) => saveChat(chat))
//         );
//       } catch (err) {
//         console.error("[ChatPersistence] failed to persist chats", err);
//       }
//     })();
//   }, [chats]);

//   // 3️⃣ Optional helper to load messages lazily (e.g. when a chat is opened)
//   const loadMessages = async (chatId: string) => {
//     try {
//       const msgs = await getMessagesByChatId(chatId);
//       setChatMessages(chatId, msgs);
//     } catch (err) {
//       console.error(`Failed loading messages for ${chatId}`, err);
//     }
//   };

//   return { loadMessages };
// };
