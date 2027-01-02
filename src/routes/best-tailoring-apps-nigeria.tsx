import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingLayout } from "@/components/jaylor/marketing-layout";
import { StitchDivider } from "@/components/jaylor/stitch-divider";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/best-tailoring-apps-nigeria")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Best Tailoring & Fashion Business Apps in Nigeria (2027 Guide)" },
      {
        name: "description",
        content:
          "An honest comparison of the top tailoring and fashion business management apps in Nigeria for 2027 — measurements, order tracking, payments and WhatsApp reminders, including Jaylor.",
      },
      { property: "og:title", content: "Best Tailoring Apps in Nigeria (2027 Guide)" },
      {
        property: "og:description",
        content:
          "Comparing the top apps Nigerian tailors and fashion houses use to manage orders, measurements and payments.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jaylor.com.ng/best-tailoring-apps-nigeria" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: BestTailoringApps,
});

type Support = "yes" | "partial" | "no";

const ROWS: {
  app: string;
  startingPrice: string;
  offline: Support;
  payments: Support;
  whatsapp: Support;
  bestFor: string;
  jaylor?: boolean;
}[] = [
  {
    app: "Jaylor",
    startingPrice: "Free, 30-day Growth trial",
    offline: "yes",
    payments: "yes",
    whatsapp: "yes",
    bestFor:
      "Tailors and fashion houses who want orders, measurements, client tracking links and payment collection in one place, with a free plan to start on",
    jaylor: true,
  },
  {
    app: "OgaTailor",
    startingPrice: "Free (up to 10 orders), from ₦1,000/month",
    offline: "yes",
    payments: "no",
    whatsapp: "partial",
    bestFor: "A simple offline measurement book and order tracker for a solo tailor",
  },
  {
    app: "Tailora",
    startingPrice: "Not publicly listed at time of writing",
    offline: "partial",
    payments: "partial",
    whatsapp: "yes",
    bestFor:
      "Full order lifecycles with deposit/balance tracking and WhatsApp-first client updates",
  },
  {
    app: "TailorPady",
    startingPrice: "Free (limited), Pro around ₦1,200/month",
    offline: "partial",
    payments: "no",
    whatsapp: "no",
    bestFor: "Shops that split work into cutting/sewing/finishing stages and track fabric stock",
  },
  {
    app: "Sentralbee",
    startingPrice: "Free (up to 20 orders/month), Pro around ₦7,500/month",
    offline: "partial",
    payments: "partial",
    whatsapp: "no",
    bestFor: "Bigger fashion houses needing production boards and per-piece costing",
  },
  {
    app: "Bumpa",
    startingPrice: "From ₦55,000/year",
    offline: "no",
    payments: "yes",
    whatsapp: "no",
    bestFor:
      "Ready-to-wear ecommerce sellers who need a storefront and POS more than custom-fit order tracking",
  },
];

const FAQS = [
  {
    q: "What is the best tailoring app in Nigeria?",
    a: "It depends on how you work. For a solo tailor who just needs an offline measurement book, something like OgaTailor is simple and free to start. For a shop that wants to track orders, take deposits, collect payments, and remind clients on WhatsApp all in one place — and start completely free before ever entering a card — Jaylor is built for that. Larger fashion houses with staff and production stages may prefer Sentralbee or TailorPady.",
  },
  {
    q: "What is the best app for measuring size and client measurements?",
    a: "Any of the apps on this page can store client measurements. What differs is what happens after the measurement is saved. Jaylor's Measurement Passport keeps a client's saved measurements attached to their profile across every future order, so they never have to repeat them to you or to another tailor who uses Jaylor, and it's searchable the moment they want a new order made.",
  },
  {
    q: "Is there a free tailoring business app in Nigeria?",
    a: "Yes — several apps, including Jaylor, OgaTailor, TailorPady and Sentralbee, offer a free tier. Jaylor's Free plan supports unlimited clients and tap-to-send WhatsApp messages with no time limit, and every new store also gets a 30-day trial of the paid Growth plan to try the full feature set before deciding.",
  },
  {
    q: "Can I collect payments from clients through a tailoring app?",
    a: "Jaylor includes Jaylor Pay, a built-in way to record and collect payments against an order's balance, with a fee that drops as you move up plans (1.5% on Free, down to 0.7% on Business). Not every app on this list includes payment collection — check the table above before assuming it's included.",
  },
];

function SupportIcon({ value }: { value: Support }) {
  if (value === "yes") return <Check className="mx-auto size-5 text-paid" />;
  if (value === "partial")
    return <span className="mx-auto block text-center text-xs text-muted-foreground">Partial</span>;
  return <Minus className="mx-auto size-5 text-muted-foreground" />;
}

function BestTailoringApps() {
  return (
    <MarketingLayout>
      <section className="mx-auto w-full max-w-4xl px-5 py-14 lg:px-10 lg:py-20">
        <p className="text-sm uppercase tracking-wide text-gold">Updated for 2027</p>
        <h1 className="mt-3 font-heading text-4xl lg:text-5xl">
          Best Tailoring &amp; Fashion Business Apps in Nigeria
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          If you're searching for the best way to manage orders, measurements and payments as a
          tailor or fashion house in Nigeria, here's an honest look at the main options — including
          where we think Jaylor fits, and where it doesn't.
        </p>
      </section>

      <StitchDivider />

      <section className="mx-auto w-full max-w-5xl px-5 py-14 lg:px-10">
        <h2 className="font-heading text-2xl lg:text-3xl">At a glance</h2>
        <p className="mt-2 text-muted-foreground">
          Pricing and features change often — treat this as a starting point and confirm current
          details on each app's own site before deciding.
        </p>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-3 pr-4 font-medium">App</th>
                <th className="py-3 pr-4 font-medium">Starting price</th>
                <th className="py-3 pr-4 text-center font-medium">Works offline</th>
                <th className="py-3 pr-4 text-center font-medium">Collects payments</th>
                <th className="py-3 pr-4 text-center font-medium">WhatsApp reminders</th>
                <th className="py-3 font-medium">Best for</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr
                  key={row.app}
                  className={cn("border-b border-border/60 align-top", row.jaylor && "bg-gold/5")}
                >
                  <td className="py-4 pr-4 font-medium">
                    {row.jaylor ? <span className="text-gold">{row.app}</span> : row.app}
                  </td>
                  <td className="py-4 pr-4 text-muted-foreground">{row.startingPrice}</td>
                  <td className="py-4 pr-4 text-center">
                    <SupportIcon value={row.offline} />
                  </td>
                  <td className="py-4 pr-4 text-center">
                    <SupportIcon value={row.payments} />
                  </td>
                  <td className="py-4 pr-4 text-center">
                    <SupportIcon value={row.whatsapp} />
                  </td>
                  <td className="py-4 text-muted-foreground">{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <StitchDivider />

      <section className="mx-auto w-full max-w-3xl px-5 py-14 lg:px-10">
        <h2 className="font-heading text-2xl lg:text-3xl">Why tailors choose Jaylor</h2>
        <ul className="mt-6 space-y-4 text-muted-foreground">
          <li>
            <strong className="text-foreground">Every order tracked, every naira collected.</strong>{" "}
            Orders, measurements, materials and payments all live in one place instead of split
            across a notebook and a phone.
          </li>
          <li>
            <strong className="text-foreground">Jaylor Pay for collecting balances.</strong> Record
            a payment against an order's balance directly, with a platform fee that drops as you
            grow (1.5% on Free down to 0.7% on Business).
          </li>
          <li>
            <strong className="text-foreground">Measurement Passport.</strong> A client's
            measurements are saved to their own profile, searchable for every future order — they
            never repeat themselves.
          </li>
          <li>
            <strong className="text-foreground">
              Works in English, Pidgin, Hausa, Yoruba and Igbo.
            </strong>{" "}
            Built for how Nigerian shops actually talk to their staff and clients.
          </li>
          <li>
            <strong className="text-foreground">Free to start, no card required.</strong> A real
            Free plan plus a 30-day Growth trial, so you can see if it fits before paying anything.
          </li>
        </ul>
        <Button asChild size="lg" className="mt-8">
          <Link to="/auth" search={{ mode: "signup" }}>
            Start free
          </Link>
        </Button>
      </section>

      <StitchDivider />

      <section className="mx-auto w-full max-w-3xl px-5 py-14 lg:px-10">
        <h2 className="font-heading text-2xl lg:text-3xl">Common questions</h2>
        <Accordion type="single" collapsible className="mt-6">
          {FAQS.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </MarketingLayout>
  );
}
