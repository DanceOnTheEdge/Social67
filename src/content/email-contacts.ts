/**
 * The one Resend segment for every email list (decision 0011): "Dance On The Edge contacts".
 * The Social 67 calendar sign-up, its monthly draft and the Dance On The Edge newsletter all
 * use it. Topics, not segments, decide who gets which email: every topic defaults to opted
 * out, so a broadcast labelled with a topic reaches only the people opted in to it. Every
 * broadcast to this segment must carry a topic. Not a secret: useless without the API key.
 */
export const CONTACTS_SEGMENT_ID = "e0471a79-b264-46b8-88a5-ef0754b4f65a";
