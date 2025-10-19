import { useEffect, useCallback, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { chatApi } from '../api/chatApi';

/** How many messages we request per page */
const PAGE_LIMIT = 30;

/**
 * Hook that
 *   – loads the first page whenever `chatId` changes,
 *   – provides `loadOlder` for infinite‑scroll,
 *   – keeps the scroll position stable when we prepend,
 *   – returns a stable sentinel ref for the IntersectionObserver.
 */
export const useChatHistory = (listEl: HTMLUListElement | null) => {
    const {
        selectedChat,
        appendMessages,
        prependMessages,
        resetMessages,
        setLoadingHistory,
        loadingHistory,
        messages,
        isFresh,
        setIsFresh,
    } = useChat();

    const pageRef = useRef(1); // 1‑based page counter
    const loadingOlderRef = useRef(false); // prevent parallel loads

    useEffect(() => {
        if (!selectedChat) {
            // Nothing to show – clear everything
            pageRef.current = 1;
            return;
        }

        (async () => {
            setLoadingHistory(true);
            try {
                if (isFresh.values().find((e) => e === selectedChat.id)) {  
                    return;
                } 
                const fullHistory = await chatApi.getHistory(selectedChat.id);
                const sorted = fullHistory.sort(
                    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
                );

                // 2️⃣ Reset pagination state
                
                pageRef.current = 1;

                // 3️⃣ Show the first chunk (newest) at the bottom
                const initialChunk = sorted.slice(-PAGE_LIMIT);
                resetMessages();
                appendMessages(initialChunk);

            } catch (e) {
                console.error('❌ Failed to load chat history', e);
            } finally {
                setLoadingHistory(false);
            }
        })();
    }, [selectedChat?.id]); 

    //  Load the next older page – used by the IntersectionObserver
    const loadOlder = useCallback(async () => {
        if (!selectedChat || loadingOlderRef.current) return;

        loadingOlderRef.current = true;
        const nextPage = pageRef.current + 1; // page numbers start at 1
        try {
            const older = await chatApi.getMessagesPage(selectedChat.id, nextPage, PAGE_LIMIT);

            if (older.length) {
                const sorted = older.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

                // Preserve visual scroll position while we prepend
                const prevHeight = listEl?.scrollHeight ?? 0;
                const prevTop = listEl?.scrollTop ?? 0;

                prependMessages(sorted);
                // after the render the DOM will contain the new items,
                // we adjust the scrollTop so the view stays exactly where it was.
                requestAnimationFrame(() => {
                    if (listEl) {
                        const newHeight = listEl.scrollHeight;
                        listEl.scrollTop = prevTop + (newHeight - prevHeight);
                    }
                });

                // bump the page counter
                pageRef.current = nextPage;
            }
        } catch (e) {
            console.error('❌ loadOlder failed', e);
        } finally {
            loadingOlderRef.current = false;
        }
    }, [
        selectedChat,
        prependMessages,
        // listEl is stable – it’s a ref passed from the component
    ]);

    /** -----------------------------------------------------------------
     *  IntersectionObserver – watches a sentinel element placed at the *top*
     * ----------------------------------------------------------------- */
    const sentinelRef = useCallback(
        (node: HTMLDivElement | null) => {
            if (!node || !listEl) return;

            const observer = new IntersectionObserver(
                entries => {
                    if (entries[0].isIntersecting && !loadingHistory) {
                        void loadOlder();
                    }
                },
                {
                    root: listEl,
                    rootMargin: '200px', // start loading a bit before we hit the top
                    threshold: 0,
                },
            );

            observer.observe(node);
            return () => observer.disconnect();
        },
        [listEl, loadOlder, loadingHistory],
    );

    return { sentinelRef, loadingHistory };
};
