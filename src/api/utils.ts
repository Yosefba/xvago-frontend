// ---------- utils ----------

import { Message } from '../types/chat';
import { http } from './client';

/**
 * Parse a raw SSE chunk into an array of complete events.
 * Returns any leftover (incomplete) text that must be prepended to the next chunk.
 */
export function parseSseChunk(chunk: string, leftover: string): { events: string[]; leftover: string } {
    // prepend the previous incomplete line
    const data = leftover + chunk;
    // SSE frames are terminated by a double‑newline (\n\n or \r\n\r\n)
    const parts = data.split(/\r?\n\r?\n/);
    // The last part may be incomplete – keep it for the next read
    const leftoverNext = parts.pop() ?? '';
    return { events: parts, leftover: leftoverNext };
}

/**
 * Extract the useful payload from a single SSE event.
 * Returns:
 *   - {type:'transcription', transcription:string} for voice message transcription
 *   - {type:'token', token:string} for normal data frames
 *   - {type:'done'} when the server sends event: done
 *   - {type:'error', message:string} for error events
 *   - {type:'status', status:string, statusMessage?:string} for status updates
 *   - null for comment lines (": …") or unknown frames
 */
export function decodeSseEvent(
    event: string,
): { type: string; token?: string; errorMessage?: string; message?: Message; title?: string; status?: string; statusMessage?: string; transcription?: string } | null {
    // Remove any trailing newline characters
    const lines = event.split(/\r?\n/).filter(Boolean);

    // Ignore comment lines that start with ':'
    if (lines[0]?.startsWith(':')) return null;

    // Find optional “event:” line
    const eventLine = lines.find(l => l.startsWith('event:'));
    const eventName = eventLine ? eventLine.replace(/^event:\s*/, '').trim() : null;

    // Find the “data:” line (there can be several – we join them with \n)
    const dataLines = lines.filter(l => l.startsWith('data:'));
    const rawData = dataLines.map(l => l.replace(/^data:\s*/, '')).join('\n');

    // 1️⃣  DONE event – the server signals stream end
    if (eventName === 'done') {
        return { type: 'done' };
    }

    // 2️⃣  ERROR event – forward the message to the UI
    if (eventName === 'error') {
        try {
            const payload = JSON.parse(rawData);
            return { type: 'error', message: payload?.message ?? 'Unknown error' };
        } catch {
            return { type: 'error', errorMessage: rawData };
        }
    }

    // 3️⃣  STATUS event – progress updates (thinking, searching, etc.)
    if (eventName === 'status') {
        try {
            const payload = JSON.parse(rawData);
            return {
                type: 'status',
                status: payload.status,
                statusMessage: payload.message
            };
        } catch {
            return { type: 'status', status: rawData };
        }
    }

    // 4️⃣  TRANSCRIPTION event – voice message transcription
    if (eventName === 'transcription') {
        try {
            const payload = JSON.parse(rawData);
            return {
                type: 'transcription',
                transcription: payload.text || payload.transcription
            };
        } catch {
            return { type: 'transcription', transcription: rawData };
        }
    }

    // 5️⃣  DATA event – the normal token payload
    if (rawData) {
        try {
            // The server sends `{ token: "..." }`
            const payload = JSON.parse(rawData);
            if (typeof payload?.token === 'string') {
                return { type: 'token', token: payload.token };
            }
            if (payload?.message) {
                return { type: 'message', message: payload.message };
            }
            if (payload?.title) {
                return { type: 'title', title: payload.title };
            }
        } catch {
            // In rare cases the server might send plain text (no JSON)
            // – treat the whole string as a token.
            return { type: 'token', token: rawData };
        }
    }

    return null;
}
