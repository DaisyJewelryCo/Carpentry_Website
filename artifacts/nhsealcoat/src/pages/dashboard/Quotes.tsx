import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListQuotes, useUpdateQuote } from "@workspace/api-client-react";
import { getListQuotesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { X, ChevronDown } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-blue-500/10 text-blue-700",
  approved: "bg-green-500/10 text-green-700",
  rejected: "bg-red-500/10 text-red-700",
  converted: "bg-secondary/10 text-yellow-700",
};

type Quote = {
  id: number; leadId: number; leadName?: string | null; serviceType: string;
  squareFootage: number; basePrice: number; crackSealingAddon?: number | null;
  travelFee?: number | null; totalPrice: number; status: string; notes?: string | null;
  createdAt: string; updatedAt: string;
};

function QuoteDrawer({ quote, onClose }: { quote: Quote; onClose: () => void }) {
  const updateQuote = useUpdateQuote();
  const qc = useQueryClient();
  const [status, setStatus] = useState(quote.status);
  const [notes, setNotes] = useState(quote.notes ?? "");

  const save = () => {
    updateQuote.mutate(
      { id: quote.id, data: { status: status as "draft" | "sent" | "approved" | "rejected" | "converted", notes } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListQuotesQueryKey() });
          onClose();
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-md w-full max-w-md p-6 space-y-4 z-10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-black uppercase tracking-tight text-sm">Quote #{quote.id}</h3>
            <p className="text-xs text-muted-foreground">{quote.leadName ?? `Lead #${quote.leadId}`} · {quote.serviceType}</p>
          </div>
          <button onClick={onClose}><X size={16} /></button>
        </div>
        <div className="border border-border rounded-sm">
          {[
            { label: "Square Footage", value: `${quote.squareFootage.toLocaleString()} sq ft` },
            { label: "Base Price", value: `$${quote.basePrice.toFixed(2)}` },
            { label: "Crack Sealing", value: `$${(quote.crackSealingAddon ?? 0).toFixed(2)}` },
            { label: "Travel Fee", value: `$${(quote.travelFee ?? 0).toFixed(2)}` },
          ].map((row, i) => (
            <div key={i} className="flex justify-between px-4 py-2.5 border-b border-border last:border-b-0 text-sm">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-semibold">{row.value}</span>
            </div>
          ))}
          <div className="flex justify-between px-4 py-3 bg-muted/50 font-black text-sm">
            <span>Total</span>
            <span className="text-secondary">${quote.totalPrice.toFixed(2)}</span>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="select-quote-status">
            {["draft", "sent", "approved", "rejected", "converted"].map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-sm border border-border bg-background text-sm resize-none" data-testid="textarea-quote-notes" />
        </div>
        <div className="flex gap-3">
          <button onClick={save} disabled={updateQuote.isPending} className="flex-1 h-9 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm" data-testid="button-save-quote">
            {updateQuote.isPending ? "Saving..." : "Save"}
          </button>
          <button onClick={onClose} className="h-9 px-4 border border-border rounded-sm text-sm">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function Quotes() {
  const [filterStatus, setFilterStatus] = useState("");
  const [selected, setSelected] = useState<Quote | null>(null);

  const { data: quotes = [], isLoading } = useListQuotes(
    { status: filterStatus || undefined },
    { query: { queryKey: getListQuotesQueryKey({ status: filterStatus || undefined }) } }
  );

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="h-9 px-3 rounded-sm border border-border bg-background text-sm"
            data-testid="select-filter-quote-status"
          >
            <option value="">All Statuses</option>
            {["draft", "sent", "approved", "rejected", "converted"].map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <div className="text-xs text-muted-foreground font-semibold">{quotes.length} quotes</div>
        </div>

        <div className="border border-border rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                {["#", "Customer", "Service", "Sq Ft", "Total", "Status", "Date", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-bold uppercase tracking-wide px-4 py-3 text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(4)].map((_, i) => <tr key={i} className="border-b border-border"><td colSpan={8} className="px-4 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td></tr>)
              ) : quotes.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-sm text-muted-foreground">No quotes yet</td></tr>
              ) : quotes.map((q) => (
                <tr key={q.id} className="border-b border-border hover:bg-muted/30 cursor-pointer" onClick={() => setSelected(q)} data-testid={`row-quote-${q.id}`}>
                  <td className="px-4 py-3 font-bold text-muted-foreground">#{q.id}</td>
                  <td className="px-4 py-3 font-semibold">{q.leadName ?? `Lead #${q.leadId}`}</td>
                  <td className="px-4 py-3 text-muted-foreground capitalize">{q.serviceType}</td>
                  <td className="px-4 py-3 text-muted-foreground">{q.squareFootage.toLocaleString()}</td>
                  <td className="px-4 py-3 font-bold">${q.totalPrice.toFixed(0)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[q.status] ?? "bg-muted"}`}>{q.status}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(q.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><ChevronDown size={14} className="text-muted-foreground -rotate-90" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selected && <QuoteDrawer quote={selected} onClose={() => setSelected(null)} />}
    </DashboardLayout>
  );
}
