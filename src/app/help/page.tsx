import { CircleHelp, Mail, MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/site-header";

export default function HelpPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-8">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Support</p>
          <h1 className="mt-2 text-2xl font-bold text-brand-ink sm:text-3xl">Help Center</h1>
          <p className="mt-2 text-slate-600">Quick help for rental, payment, and verification questions.</p>
        </div>
        <section className="grid gap-4 lg:grid-cols-3">
          {[
            { title: "Booking help", detail: "Change dates, check verification, or review handover status.", icon: CircleHelp },
            { title: "WhatsApp support", detail: "Chat with operations staff during active rental hours.", icon: MessageCircle },
            { title: "Email support", detail: "Get payment and document verification assistance.", icon: Mail },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <article className="rounded border border-slate-200 bg-white p-5 shadow-sm" key={item.title}>
                <Icon className="size-5 text-brand-blue" aria-hidden="true" />
                <h2 className="mt-4 text-lg font-bold text-brand-ink">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
              </article>
            );
          })}
        </section>
      </main>
    </>
  );
}
