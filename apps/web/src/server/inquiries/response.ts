interface InquiryRecord {
  id: string;
  conversation_key: string;
  buyer_name_snapshot: string;
  status: string;
  created_at: string;
  updated_at: string;
  unread_for_vendor: boolean;
  quote?: unknown;
}

interface InquiryMessageRecord {
  id: string;
  author_type: string;
  body: string;
  created_at: string;
}

export function toInquiryResponse(
  inquiry: InquiryRecord,
  vendor: { id: string; name: string },
  messages: InquiryMessageRecord[],
) {
  return {
    id: inquiry.id,
    conversationId: inquiry.conversation_key,
    businessId: vendor.id,
    vendorName: vendor.name,
    buyerName: inquiry.buyer_name_snapshot,
    body: messages.at(-1)?.body ?? "",
    status:
      inquiry.status === "AWAITING_QUOTE"
        ? "Awaiting quote"
        : inquiry.status === "QUOTED"
          ? "Quoted"
          : "Answered",
    createdAt: inquiry.created_at,
    updatedAt: inquiry.updated_at,
    unread: inquiry.unread_for_vendor,
    messages: messages.map((message) => ({
      id: message.id,
      author: message.author_type.toLowerCase(),
      body: message.body,
      createdAt: message.created_at,
    })),
    quote: inquiry.quote ?? undefined,
  };
}
