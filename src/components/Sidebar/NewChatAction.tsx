// /* ──────────────────────────────────────────────────────────────────────────────
//    NewChatAction – a sidebar action that lets a logged‑in user start a new chat
//    and see a short history of recent chats.
//    --------------------------------------------------------------------------- */
// import React, { useEffect, useState, useCallback, useRef } from "react";
// import {
//   Box,
//   IconButton,
//   Tooltip,
//   useTheme,
//   List,
//   ListItem,
//   ListItemText,
//   Divider,
//   CircularProgress,
//   Alert,
//   Button,
// } from "@mui/material";
// import { Chat as ChatIcon } from "@mui/icons-material";
// import { useNavigate } from "react-router-dom";

// import { useChats } from "../../hooks/ChatsProvider";
// import { getUserChats, createChat, Chats } from "../../api/chatApi";

// /* ──────────────────────────────────────────────────────────────────────────────
//    Props – keep them tiny and explicit.
//    --------------------------------------------------------------------------- */
// export interface NewChatActionProps {
//   /** Logged‑in user – `null` while the auth state is being resolved. */
//   user: any;
//   /** Auth loading flag – whilst true the component renders nothing. */
//   loading: boolean;
//   /** Whether the sidebar is expanded (full button) or collapsed (icon). */
//   isExpanded: boolean;
// }

// /* ──────────────────────────────────────────────────────────────────────────────
//    UI helpers – they keep the main component tidy.
//    --------------------------------------------------------------------------- */
// const NewChatButton = ({
//   expanded,
//   onClick,
// }: {
//   expanded: boolean;
//   onClick: () => void;
// }) => {
//   const theme = useTheme();

//   return expanded ? (
//     <Button
//       variant="outlined"
//       fullWidth
//       startIcon={<ChatIcon />}
//       onClick={onClick}
//       sx={{
//         justifyContent: "flex-start", // mimic the old custom button
//         textTransform: "none",
//       }}
//     >
//       New Chat
//     </Button>
//   ) : (
//     <Tooltip title="New Chat" placement="right">
//       <IconButton
//         aria-label="New chat"
//         onClick={onClick}
//         sx={{ color: theme.palette.text.secondary, alignSelf: "center" }}
//       >
//         <ChatIcon />
//       </IconButton>
//     </Tooltip>
//   );
// };

// const EmptyState = () => (
//   <ListItem>
//     <ListItemText primary="No recent chats…" />
//   </ListItem>
// );

// const ChatList = ({
//   chats,
//   onSelect,
// }: {
//   chats: Chats[];
//   onSelect: (chatId: string) => void;
// }) => (
//   <List disablePadding>
//     {chats.map((chat) => (
//       <ListItem
//         button
//         key={chat.id}
//         onClick={() => onSelect(chat.id)}
//         sx={{ borderRadius: 1, "&:hover": { backgroundColor: "action.hover" } }}
//       >
//         <ListItemText primary={chat.title} />
//       </ListItem>
//     ))}
//   </List>
// );

// /* ──────────────────────────────────────────────────────────────────────────────
//    NewChatAction – the exported component.
//    --------------------------------------------------------------------------- */
// export const NewChatAction: React.FC<NewChatActionProps> = ({
//   user,
//   loading,
//   isExpanded,
// }) => {
//   const theme = useTheme();
//   const navigate = useNavigate();

//   /* Global chat store (from your ChatsProvider) */
//   const { chats, setChats } = useChats();

//   /* Local UI state */
//   const [isLoading, setIsLoading] = useState(false);
//   const [fetchError, setFetchError] = useState<string | null>(null);
//   const isMounted = useRef(true); // guard against setState after unmount
//   /* -------------------------------------------------------------------------
//      1️⃣  Load recent chats when the user becomes available.
//      -------------------------------------------------------------------------- */
//   useEffect(() => {
//     // clean‑up flag – prevents state updates after unmount
//     isMounted.current = true;
//     if (!user?.id) {
//       // No user → nothing to fetch.
//       return;
//     }

//     const fetchRecent = async () => {
//       setIsLoading(true);
//       setFetchError(null);
//       try {
//         const { chats: fetched } = await getUserChats(user.id, 1);
//         if (isMounted.current) {
//           setChats(fetched);
          
//         }
//       } catch (err) {
//         if (isMounted.current) {
//           const msg =
//           err instanceof Error ? err.message : "Failed to load chats.";
//           setFetchError(msg);
//           console.error("[NewChatAction] getUserChats error:", err);
//         }
//       } finally {
//         if (isMounted.current) setIsLoading(false);
//       }
//     };

//     fetchRecent();

//     return () => {
//       isMounted.current = false;
//     };
//   }, [user?.id]);


//   const handleNewChat = useCallback(async () => {
//     console.log(user)
//     if (!user?.id) return;

//     navigate(`/`);

//   }, [user?.id, navigate]);


//   if (!user || loading) {
//     return null;
//   }


//   return (
//     <Box
//       sx={{
//         display: "flex",
//         flexDirection: "column",
//         flexGrow: 1,
//         p: theme.spacing(2),
//         gap: theme.spacing(2),
//         overflowY: "auto",
//         height: "100%", // ensure it scrolls inside the sidebar
//       }}
//     >
//       {/* ────── NEW‑CHAT BUTTON / ICON ────── */}
//       <NewChatButton expanded={isExpanded} onClick={handleNewChat} />

//       {/* ────── DIVIDER ────── */}
//       <Divider />

//       {/* ────── ERROR MESSAGE (if any) ────── */}
//       {fetchError && <Alert severity="error">{fetchError}</Alert>}

//       {/* ────── LOADING SPINNER (while fetching history) ────── */}
//       {isLoading && (
//         <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
//           <CircularProgress size={24} />
//         </Box>
//       )}

//       {/* ────── CHAT HISTORY (only when sidebar is expanded) ────── */}
//       {isExpanded && !isLoading && (
//         <>
//           {chats?.length ? (
//             <ChatList
//               chats={chats}
//               onSelect={(id) => navigate(`/chats/${id}`)}
//             />
//           ) : (
//             <EmptyState />
//           )}
//         </>
//       )}
//     </Box>
//   );
// };

// export default NewChatAction;
