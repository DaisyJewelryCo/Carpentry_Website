import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListLeads } from "@workspace/api-client-react";
import { useListMessages, useCreateMessage } from "@workspace/api-client-react";
import { getListLeadsQueryKey, getListMessagesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Send, MessageSquare } from "lucide-react";

type Lead = { id: number; name: string; city: string; status: string; serviceInterest: string };
type Message = { id: number; leadId: number; senderName: string; senderType: string; content: string; createdAt: string };

export default function Chat() {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [message, setMessage] = useState("");
  const qc = useQueryClient();

  const { data: leads = [] } = useListLeads({}, { query: { queryKey: getListLeadsQueryKey() } });
  const { data: messages = [] } = useListMessages(
    { leadId: selectedLead?.id },
    { query: { queryKey: getListMessagesQueryKey({ leadId: selectedLead?.id }), enabled: !!selectedLead } }
  );
  const createMessage = useCreateMessage();

  const leadMessages = messages.filter((m) => m.leadId === selectedLead?.id);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !selectedLead) return;
    createMessage.mutate(
      { data: { leadId: selectedLead.id, senderName: "Staff", senderType: "staff", content: message } },
      {
        onSuccess: () => {
          setMessage("");
          qc.invalidateQueries({ queryKey: getListMessagesQueryKey({ leadId: selectedLead.id }) });
        },
      }
    );
  };

  return (
    <DashboardLayout>
      <div className="flex gap-4 h-[calc(100vh-9rem)]">
        {/* Lead list */}
        <div className="w-64 flex-shrink-0 border border-border rounded-sm overflow-hidden flex flex-col">
          <div className="px-3 py-3 border-b border-border bg-muted">
            <h3 className="text-xs font-black uppercase tracking-wide">Conversations</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {leads.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">No leads yet</div>
            ) : leads.map((lead) => (
              <button
                key={lead.id}
                onClick={() => setSelectedLead(lead)}
                className={`w-full text-left px-3 py-3 border-b border-border hover:bg-muted/50 transition-colors ${selectedLead?.id === lead.id ? "bg-secondary/10 border-l-2 border-l-secondary" : ""}`}
                data-testid={`button-lead-chat-${lead.id}`}
              >
                <div className="font-semibold text-sm truncate">{lead.name}</div>
                <div className="text-xs text-muted-foreground truncate">{lead.city} · {lead.serviceInterest}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Message thread */}
        <div className="flex-1 border border-border rounded-sm flex flex-col overflow-hidden">
          {selectedLead ? (
            <>
              <div className="px-4 py-3 border-b border-border bg-muted flex items-center gap-3">
                <div className="w-7 h-7 bg-primary rounded-sm flex items-center justify-center text-primary-foreground text-xs font-black">
                  {selectedLead.name[0]}
                </div>
                <div>
                  <div className="font-black text-sm">{selectedLead.name}</div>
                  <div className="text-xs text-muted-foreground">{selectedLead.city} · {selectedLead.serviceInterest}</div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {leadMessages.length === 0 && (
                  <div className="text-center py-8 text-sm text-muted-foreground">No messages yet. Start the conversation.</div>
                )}
                {leadMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderType === "staff" ? "justify-end" : "justify-start"}`}
                    data-testid={`message-${msg.id}`}
                  >
                    <div className={`max-w-xs rounded-sm px-3 py-2 ${msg.senderType === "staff" ? "bg-secondary text-secondary-foreground" : msg.senderType === "ai" ? "bg-purple-500/10 border border-purple-500/20" : "bg-muted border border-border"}`}>
                      <div className="text-xs font-bold mb-0.5 opacity-70">{msg.senderName}</div>
                      <div className="text-sm">{msg.content}</div>
                      <div className="text-[10px] opacity-50 mt-1">{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={sendMessage} className="border-t border-border p-3 flex gap-2">
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 h-9 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                  data-testid="input-chat-message"
                />
                <button
                  type="submit"
                  disabled={!message.trim() || createMessage.isPending}
                  className="h-9 w-9 flex items-center justify-center bg-secondary text-secondary-foreground rounded-sm hover:bg-secondary/90 transition-colors disabled:opacity-50"
                  data-testid="button-send-message"
                >
                  <Send size={14} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground gap-3">
              <MessageSquare size={32} className="opacity-30" />
              <div>
                <p className="font-semibold text-sm">Select a lead</p>
                <p className="text-xs">Choose a lead from the left to view their conversation</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
