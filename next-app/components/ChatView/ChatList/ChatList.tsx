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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { useEffect, useMemo, useState } from 'react';
import { useChat } from '../../../contexts/ChatContext';
import { Chat } from '../../../types/chat';
import { useTranslations } from 'next-intl';
import EmptyStateComponent from './EmptyStateComponent';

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
        onClick={() => {
          selectChat(chat);
          onChatSelect?.();
        }}
        onContextMenu={e => handleOpenMenu(e, chat?.id)}
        className={`
          group
          w-full
          flex
          items-center
          gap-2
          rounded-xl
          my-0.5
          px-3
          py-2
          text-left
          transition-colors
          hover:bg-accent
          cursor-pointer
          ${isSelected ? 'bg-accent' : ''}
        `}
        aria-selected={isSelected}
      >
        {/* Text ------------------------------------------------------ */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <p className="text-sm font-medium text-foreground truncate">{chat?.title || t('chatList.untitledChat')}</p>
          <p className="text-xs text-muted-foreground">{formatDate(chat?.finishedAt)}</p>
        </div>

        {/* Context menu icon – visible on hover or when selected */}
        {isExpanded && (
          <DropdownMenu open={isMenuOpen} onOpenChange={open => setOpenMenuChatId(open ? chat?.id : null)}>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`
                        chat-menu-button
                        h-8
                        w-8
                        shrink-0
                        transition-opacity
                        ${isSelected || isMenuOpen ? 'opacity-100 cursor-pointer' : 'opacity-0 group-hover:opacity-100 cursor-pointer'}
                      `}
                      onClick={e => {
                        e.stopPropagation();
                      }}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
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
        )}
      </button>
    );

    return chatRow;
  };

  /* -------------------------------------------------------------
   *  Main markup
   * ------------------------------------------------------------- */
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-none bg-inherit shadow-none">
      {/* Your content here */}

      {/* -------------------------------------------------
       *   Header – title + New‑chat button
       * ------------------------------------------------- */}
      <div className="flex items-center px-3 py-2 justify-end">
        <Button
          onClick={deselectChat}
          variant="outline"
          className="h-10 w-full bg-gray-200 border-border rounded-xl transition-all duration-200 ease-in-out hover:bg-gray-300 cursor-pointer"
        >
          <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <MessageCirclePlus size={18} />
            {t('chatList.newChat')}
          </span>
        </Button>
      </div>
      <div className="scrollable-thin hidden-bar flex flex-1 flex-col overflow-y-auto px-3 py-2">
        {chats?.length ? (
          <>
            {/* Pinned section */}
            {pinnedChats.length > 0 && (
              <div className="animate-in fade-in slide-in-from-top-1 duration-300">
                {isExpanded && (
                  <p className="block px-4 pt-2 pb-2 text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t('chatList.pinned')}
                  </p>
                )}
                {pinnedChats.map(c => renderChatRow(c))}
              </div>
            )}

            {/* Unpinned section */}
            {unpinnedChats.length > 0 && (
              <div className="animate-in fade-in slide-in-from-top-1 pt-4 duration-300 delay-50">
                {isExpanded && pinnedChats.length > 0 && (
                  <p className="block px-4 pt-2 pb-2 text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">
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
      </div>

      {/* -------------------------------------------------
       *   Error snackbar – disappears after 4 s
       * ------------------------------------------------- */}
      {showErrorSnack && (
        <div className="fixed bottom-6 left-6 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Alert variant="destructive" className="max-w-md shadow-lg pr-10">
            <AlertDescription className="text-sm">{error}</AlertDescription>
            <button
              onClick={() => setShowErrorSnack(false)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 opacity-70 transition-opacity hover:opacity-100 hover:bg-white/10"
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
              <p className="text-sm text-muted-foreground">{`${newChatTitle.length}/200 ${t('chatList.renameDialog.charactersHelper')}`}</p>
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
