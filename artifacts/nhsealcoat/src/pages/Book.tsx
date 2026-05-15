import { useState } from "react";
import { Link } from "wouter";
import { PageLayout } from "@/components/Layout";
import { useGetAvailability, useCreateAppointment, useCreateLead } from "@workspace/api-client-react";
import { getGetAvailabilityQueryKey } from "@workspace/api-client-react";
import { Calendar, Clock, CheckCircle, ArrowRight, ArrowLeft } from "lucide-react";

type Step = "service" | "datetime" | "contact" | "done";

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getNextDays(n: number) {
  const days: Date[] = [];
  const start = new Date();
  start.setDate(start.getDate() + 1);
  while (days.length < n) {
    if (start.getDay() !== 0) days.push(new Date(start));
    start.setDate(start.getDate() + 1);
  }
  return days;
}

export default function Book() {
  const [step, setStep] = useState<Step>("service");
  const [service, setService] = useState("sealcoating");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [contact, setContact] = useState({ name: "", email: "", phone: "", address: "", city: "" });

  const days = getNextDays(14);
  const startDate = days[0].toISOString().split("T")[0];
  const endDate = days[days.length - 1].toISOString().split("T")[0];

  const { data: slots } = useGetAvailability(
    { startDate, endDate, serviceType: service },
    { query: { queryKey: getGetAvailabilityQueryKey({ startDate, endDate, serviceType: service }), enabled: step === "datetime" } }
  );

  const createLead = useCreateLead();
  const createAppointment = useCreateAppointment();

  const timesForDate = (slots ?? []).filter((s) => s.date === selectedDate && s.available).map((s) => s.time);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    createLead.mutate(
      {
        data: {
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          address: contact.address,
          city: contact.city,
          serviceInterest: service,
          source: "booking-form",
        },
      },
      {
        onSuccess: (lead) => {
          createAppointment.mutate(
            {
              data: {
                leadId: lead.id,
                serviceType: service,
                scheduledDate: selectedDate,
                scheduledTime: selectedTime,
                address: contact.address,
                city: contact.city,
              },
            },
            { onSuccess: () => setStep("done") }
          );
        },
      }
    );
  };

  return (
    <PageLayout>
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">
            <Calendar size={12} className="mr-1.5" />
            Schedule Service
          </div>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-3">Book an Appointment</h1>
          <p className="text-muted-foreground text-sm">Pick a service, select a time slot, and we'll confirm within 2 hours.</p>
        </div>

        {step === "service" && (
          <div className="space-y-5">
            <h2 className="font-black uppercase tracking-tight text-lg">What service do you need?</h2>
            <div className="space-y-3">
              {[
                { value: "sealcoating", label: "Driveway Sealcoating", price: "From $150" },
                { value: "crack-sealing", label: "Crack Sealing", price: "From $75" },
                { value: "sealcoating-crack", label: "Sealcoating + Crack Sealing", price: "From $200" },
                { value: "line-striping", label: "Line Striping / Parking Lot", price: "Custom quote" },
                { value: "estimate", label: "Free On-Site Estimate", price: "No charge" },
              ].map((svc) => (
                <label
                  key={svc.value}
                  className={`flex items-center justify-between p-4 border-2 rounded-sm cursor-pointer transition-all ${service === svc.value ? "border-secondary bg-secondary/5" : "border-border hover:border-secondary/50"}`}
                  data-testid={`option-service-${svc.value}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${service === svc.value ? "border-secondary" : "border-muted-foreground"}`}>
                      {service === svc.value && <div className="w-2 h-2 rounded-full bg-secondary" />}
                    </div>
                    <input type="radio" name="service" value={svc.value} checked={service === svc.value} onChange={() => setService(svc.value)} className="sr-only" />
                    <span className="font-semibold text-sm">{svc.label}</span>
                  </div>
                  <span className="text-xs font-bold text-muted-foreground">{svc.price}</span>
                </label>
              ))}
            </div>
            <button
              onClick={() => setStep("datetime")}
              className="w-full h-11 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm flex items-center justify-center gap-2"
              data-testid="button-next-datetime"
            >
              Pick a Date & Time <ArrowRight size={14} />
            </button>
          </div>
        )}

        {step === "datetime" && (
          <div className="space-y-6">
            <h2 className="font-black uppercase tracking-tight text-lg">Pick a Date</h2>
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((day) => {
                const ds = day.toISOString().split("T")[0];
                const hasSlots = (slots ?? []).some((s) => s.date === ds && s.available);
                return (
                  <button
                    key={ds}
                    onClick={() => { setSelectedDate(ds); setSelectedTime(""); }}
                    disabled={!hasSlots}
                    className={`p-2 rounded-sm text-center transition-all text-xs ${selectedDate === ds ? "bg-secondary text-secondary-foreground font-bold" : hasSlots ? "border border-border hover:border-secondary font-semibold" : "border border-border opacity-30 cursor-not-allowed"}`}
                    data-testid={`button-date-${ds}`}
                  >
                    <div className="text-[10px] text-muted-foreground mb-0.5">{WEEK_DAYS[day.getDay()]}</div>
                    {day.getDate()}
                  </button>
                );
              })}
            </div>

            {selectedDate && (
              <div>
                <h3 className="font-black uppercase tracking-tight text-sm mb-3">Available Times for {selectedDate}</h3>
                <div className="grid grid-cols-3 gap-2">
                  {timesForDate.map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`h-10 rounded-sm text-xs font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1 ${selectedTime === t ? "bg-secondary text-secondary-foreground" : "border border-border hover:border-secondary"}`}
                      data-testid={`button-time-${t}`}
                    >
                      <Clock size={10} /> {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setStep("service")} className="h-11 px-5 border border-border font-bold uppercase tracking-wide rounded-sm hover:border-secondary transition-colors text-sm flex items-center gap-2" data-testid="button-back-service">
                <ArrowLeft size={14} /> Back
              </button>
              <button
                onClick={() => setStep("contact")}
                disabled={!selectedDate || !selectedTime}
                className="flex-1 h-11 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-40"
                data-testid="button-next-contact"
              >
                Continue <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {step === "contact" && (
          <form onSubmit={handleBook} className="space-y-4">
            <h2 className="font-black uppercase tracking-tight text-lg mb-1">Your Information</h2>
            <div className="bg-muted rounded-sm px-4 py-3 text-xs font-semibold flex items-center gap-2 mb-2">
              <Calendar size={12} />
              {selectedDate} at {selectedTime} — {service.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Name *</label>
                <input type="text" required value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" data-testid="input-book-name" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Phone *</label>
                <input type="tel" required value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" data-testid="input-book-phone" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Email *</label>
              <input type="email" required value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" data-testid="input-book-email" />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Street Address *</label>
                <input type="text" required value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" data-testid="input-book-address" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">City *</label>
                <input type="text" required value={contact.city} onChange={(e) => setContact({ ...contact, city: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" data-testid="input-book-city" />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setStep("datetime")} className="h-11 px-5 border border-border font-bold uppercase tracking-wide rounded-sm hover:border-secondary transition-colors text-sm flex items-center gap-2" data-testid="button-back-datetime">
                <ArrowLeft size={14} /> Back
              </button>
              <button type="submit" disabled={createLead.isPending || createAppointment.isPending} className="flex-1 h-11 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm disabled:opacity-60" data-testid="button-confirm-booking">
                {createLead.isPending || createAppointment.isPending ? "Booking..." : "Confirm Booking"}
              </button>
            </div>
          </form>
        )}

        {step === "done" && (
          <div className="text-center space-y-5 py-8">
            <CheckCircle size={48} className="text-secondary mx-auto" />
            <h2 className="text-2xl font-black uppercase tracking-tight">Appointment Requested!</h2>
            <p className="text-muted-foreground text-sm">We'll confirm your appointment at {selectedDate} {selectedTime} within 2 hours by phone or email.</p>
            <div className="bg-muted rounded-sm p-4 text-sm font-semibold">
              {selectedDate} at {selectedTime} — {service.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link href="/quote" className="inline-flex h-11 px-6 items-center justify-center rounded-sm border border-border font-bold uppercase tracking-wide hover:border-secondary transition-colors text-sm" data-testid="link-get-quote">
                Get Quote
              </Link>
              <Link href="/" className="inline-flex h-11 px-6 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="link-back-home">
                Back to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
