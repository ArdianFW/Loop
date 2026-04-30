"use client";

import { useParams } from "next/navigation";
import { CheckoutFlow } from "@/components/checkout-flow";
import { SiteHeader } from "@/components/site-header";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";

export default function CheckoutPage() {
  const params = useParams<{ id: string }>();
  const deviceId = params.id;
  const { data: device, error, isLoading } = useApi(() => apiClient.devices.get(deviceId), null, [deviceId]);

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-8">
        {isLoading ? (
          <section className="rounded border border-slate-200 bg-white p-8 text-slate-600 shadow-sm">
            Loading checkout data from API...
          </section>
        ) : null}
        {error ? (
          <section className="rounded border border-red-200 bg-red-50 p-8 font-semibold text-red-700">
            {error}
          </section>
        ) : null}
        {device ? <CheckoutFlow device={device} /> : null}
      </main>
    </>
  );
}
