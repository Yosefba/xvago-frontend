'use client';
import { MessageCirclePlus, MoreVertical, Trash2, Edit3, Pin, PinOff, XCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { useEffect, useMemo, useState } from 'react';
import { useChat } from '../../../contexts/ChatContext';
import { Chat } from '../../../types/chat';
import { useTranslations } from 'next-intl';
import EmptyStateComponent from './EmptyStateComponent';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ChatListProps {
  /** When `false` the sidebar collapses – only the avatar & title stay visible. */
  isExpanded: boolean;
  /** Callback when a chat is selected */
  onChatSelect?: () => void;
}

export const ChatList: React.FC<ChatListProps> = ({ isExpanded, onChatSelect }) => {
  const t = useTranslations();

  const { chats, selectedChat, selectChat, deselectChat, pinChat, deleteChat, renameChat } = useChat();

  const [error, setError] = useState<string | null>(null);
  const [showErrorSnack, setShowErrorSnack] = useState(false);
  const [openMenuChatId, setOpenMenuChatId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<string | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [chatToRename, setChatToRename] = useState<string | null>(null);
  const [newChatTitle, setNewChatTitle] = useState('');

  const { pinnedChats, unpinnedChats } = useMemo(() => {
    const pinned = chats
      .filter(c => c.isPinned)
      .toSorted((c1, c2) => new Date(c2.finishedAt).getTime() - new Date(c1.finishedAt).getTime());
    const unpinned = chats
      .filter(c => !c.isPinned)
      .toSorted((c1, c2) => new Date(c2.finishedAt).getTime() - new Date(c1.finishedAt).getTime());
    return { pinnedChats: pinned, unpinnedChats: unpinned };
  }, [chats]);

  /* -------------------------------------------------------------
   *  Context menu handlers
   * ------------------------------------------------------------- */
  const handleOpenMenu = (event: React.MouseEvent, chatId: string) => {
    event.preventDefault();
    event.stopPropagation();
    setOpenMenuChatId(chatId);
  };

  const handleCloseMenu = () => {
    setOpenMenuChatId(null);
  };

  const handleDeleteChat = (chatId: string) => {
    handleCloseMenu();
    setChatToDelete(chatId);
    setDeleteConfirmOpen(true);
  };

  useEffect(() => {
    if (showErrorSnack) {
      const timer = setTimeout(() => {
        setShowErrorSnack(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [showErrorSnack]);

  const confirmDelete = async () => {
    if (!chatToDelete) return;

    try {
      await deleteChat(chatToDelete);
      setDeleteConfirmOpen(false);
      setChatToDelete(null);
    } catch (err) {
      console.error('Failed to delete chat', err);
      setError(t('chatList.errors.deleteFailed'));
      setShowErrorSnack(true);
    }
  };

  const handleRenameChat = (chatId: string) => {
    handleCloseMenu();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      setChatToRename(chatId);
      setNewChatTitle(chat.title);
      setRenameDialogOpen(true);
    }
  };

  const confirmRename = async () => {
    if (!chatToRename || !newChatTitle.trim()) return;

    try {
      await renameChat(chatToRename, newChatTitle.trim());
      setRenameDialogOpen(false);
      setChatToRename(null);
      setNewChatTitle('');
    } catch (err) {
      console.error('Failed to rename chat', err);
      setError(t('chatList.errors.renameFailed'));
      setShowErrorSnack(true);
    }
  };

  const handlePinChat = async (chatId: string) => {
    handleCloseMenu();
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;

    const newPinStatus = !chat.isPinned;

    try {
      await pinChat(chatId, newPinStatus);
    } catch (err) {
      console.error('Failed to pin/unpin chat', err);
      setError(newPinStatus ? t('chatList.errors.pinFailed') : t('chatList.errors.unpinFailed'));
      setShowErrorSnack(true);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderChatRow = (chat: Chat) => {
    const isSelected = selectedChat?.id === chat?.id;
    const isMenuOpen = openMenuChatId === chat?.id;

    const chatRow = (
      <button
        key={chat?.id}
        type="button"
        onClick={() => {
          selectChat(chat);
          onChatSelect?.();
        }}
        onContextMenu={e => handleOpenMenu(e, chat?.id)}
        aria-selected={isSelected}
        className={`group hover:bg-accent m relative flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left transition-colors focus-visible:outline-none ${isSelected ? 'bg-accent' : ''} `}
      >
        {/* Text ------------------------------------------------------ */}
        <div className="w-0 min-w-0 flex-1 overflow-hidden">
          <p className="text-foreground truncate text-sm font-medium">{chat?.title || t('chatList.untitledChat')}</p>
          <p className="text-muted-foreground text-xs">{formatDate(chat?.finishedAt)}</p>
        </div>

        {/* Context menu icon – visible on hover or when selected */}
        {isExpanded && (
          <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">
            <DropdownMenu open={isMenuOpen} onOpenChange={open => setOpenMenuChatId(open ? chat?.id : null)}>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <div className="relative flex items-center">
                        {/* Gradient fade overlay - extends from left and covers button area */}
                        <div
                          className={`absolute -left-12 h-full w-20 bg-linear-to-r from-transparent ${isSelected ? 'to-accent' : 'to-background group-hover:to-accent'} pointer-events-none transition-opacity duration-200 ${isSelected || isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} `}
                        />

                        <Button
                          variant="secondary"
                          size="icon"
                          className={`chat-menu-button relative z-10 h-8 w-8 rounded-full transition-all hover:bg-gray-200 ${isSelected || isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} `}
                          onClick={e => {
                            e.stopPropagation();
                          }}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>{t('chatList.moreOptions')}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <DropdownMenuContent align="end" className="w-36" onClick={e => e.stopPropagation()}>
                <DropdownMenuItem
                  onClick={e => {
                    e.stopPropagation();
                    handleRenameChat(chat?.id);
                  }}
                >
                  <Edit3 className="h-4 w-4" />
                  <span className="text-sm font-medium">{t('chatList.contextMenu.rename')}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={e => {
                    e.stopPropagation();
                    handlePinChat(chat?.id);
                  }}
                >
                  {chat?.isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                  <span className="text-sm font-medium">
                    {chat?.isPinned ? t('chatList.contextMenu.unpin') : t('chatList.contextMenu.pin')}
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={e => {
                    e.stopPropagation();
                    handleDeleteChat(chat?.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="text-sm font-medium">{t('chatList.contextMenu.delete')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </button>
    );

    return chatRow;
  };

  /* -------------------------------------------------------------
   *  Main markup
   * ------------------------------------------------------------- */
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-visible rounded-none bg-inherit shadow-none">
      {/* -------------------------------------------------
       *   Header – title + New‑chat button
       * ------------------------------------------------- */}
      <div className="flex items-center justify-end pr-3">
        <Button
          onClick={deselectChat}
          variant="outline"
          className="border-border h-10 w-full cursor-pointer rounded-xl bg-gray-200 transition-all duration-200 ease-in-out hover:bg-gray-300"
        >
          <span className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
            <MessageCirclePlus size={18} />
            {t('chatList.newChat')}
          </span>
        </Button>
      </div>
      <ScrollArea className="mt-4 -mr-3 flex flex-1 flex-col overflow-y-hidden">
        {chats?.length ? (
          <>
            {/* Pinned section */}
            {pinnedChats.length > 0 && (
              <div className="animate-in fade-in slide-in-from-top-1 duration-300">
                {isExpanded && (
                  <p className="text-muted-foreground block px-3 pt-1 text-[0.75rem] font-semibold tracking-wider">
                    {t('chatList.pinned')}
                  </p>
                )}
                {pinnedChats.map(c => renderChatRow(c))}
              </div>
            )}

            {/* Unpinned section */}
            {unpinnedChats.length > 0 && (
              <div className="animate-in fade-in slide-in-from-top-1 delay-50 duration-300">
                {isExpanded && pinnedChats.length > 0 && (
                  <p className="text-muted-foreground block px-3 pt-1 text-[0.75rem] font-semibold tracking-wider">
                    {t('chatList.allChats')}
                  </p>
                )}
                {unpinnedChats.map(c => renderChatRow(c))}
              </div>
            )}
          </>
        ) : (
          // Empty state
          <EmptyStateComponent isExpanded={isExpanded} />
        )}
      </ScrollArea>

      {/* -------------------------------------------------
       *   Error snackbar – disappears after 4 s
       * ------------------------------------------------- */}
      {showErrorSnack && (
        <div className="animate-in fade-in slide-in-from-bottom-2 fixed bottom-6 left-6 z-50">
          <Alert variant="destructive" className="max-w-md pr-10 shadow-lg">
            <AlertDescription className="text-sm">{error}</AlertDescription>
            <button
              onClick={() => setShowErrorSnack(false)}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 opacity-70 transition-opacity hover:bg-white/10 hover:opacity-100"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </Alert>
        </div>
      )}

      {/* -------------------------------------------------
       *   Delete confirmation dialog
       * ------------------------------------------------- */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('chatList.deleteDialog.title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('chatList.deleteDialog.description')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmOpen(false)}>{t('chatList.deleteDialog.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t('chatList.deleteDialog.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* -------------------------------------------------
       *   Rename dialog
       * ------------------------------------------------- */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t('chatList.renameDialog.title')}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="chat-title">{t('chatList.renameDialog.label')}</Label>
              <Input
                id="chat-title"
                autoFocus
                type="text"
                value={newChatTitle}
                onChange={e => setNewChatTitle(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && newChatTitle.trim()) {
                    confirmRename();
                  }
                }}
                maxLength={200}
              />
              <p className="text-muted-foreground text-sm">{`${newChatTitle.length}/200 ${t('chatList.renameDialog.charactersHelper')}`}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameDialogOpen(false)}>
              {t('chatList.renameDialog.cancel')}
            </Button>
            <Button onClick={confirmRename} disabled={!newChatTitle.trim()}>
              {t('chatList.renameDialog.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
