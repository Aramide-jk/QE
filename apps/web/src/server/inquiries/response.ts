export function toInquiryResponse(
  inquiry: any,
  vendor: { id: string; name: string },
  messages: any[],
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
