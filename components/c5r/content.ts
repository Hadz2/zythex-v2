/**
 * Concept 5 Refined: every operational detail and campaign in one place.
 * Anything marked placeholder must be confirmed before launch: no shipping times, carriers,
 * guarantees or policies are stated until Zythex supplies them.
 */

export const SHIPPING_POINTS = [
  {
    id: "processing",
    icon: "clock",
    t: "Order processing",
    d: "Orders are checked and prepared once payment clears.",
    more: "Processing times and order cut-off will be listed here.",
    placeholder: true,
  },
  {
    id: "packaging",
    icon: "box",
    t: "Protective packaging",
    d: "Vials travel upright in a moulded insert, wrapped in tissue inside a rigid mailer.",
    more: "Final packaging materials will be confirmed with the packaging supplier.",
    placeholder: true,
  },
  {
    id: "options",
    icon: "truck",
    t: "Shipping options",
    d: "Choose a delivery option at checkout.",
    more: "Carriers, service levels and regions will be listed here.",
    placeholder: true,
  },
  {
    id: "tracking",
    icon: "pin",
    t: "Delivery tracking",
    d: "A tracking link is emailed when your order ships.",
    more: "The tracking provider will be confirmed before launch.",
    placeholder: true,
  },
  {
    id: "support",
    icon: "chat",
    t: "Customer support",
    d: "Questions about an order? Contact the Zythex team.",
    more: "Support hours and contact channels will be listed here.",
    placeholder: true,
  },
] as const;

export const JOURNEY = [
  { id: "confirmed", t: "Order confirmed", d: "You get an email with your order number and a summary of what you ordered." },
  { id: "preparing", t: "Being prepared", d: "Each item is picked and checked against your order." },
  { id: "packed", t: "Packed", d: "Your order is packed and sealed in a Zythex mailer." },
  { id: "dispatched", t: "Dispatched", d: "The parcel is handed to the carrier and your tracking link goes live." },
  { id: "delivered", t: "Delivered", d: "Your Zythex box arrives. Tracking shows it as delivered." },
] as const;

/** Reusable campaign slot. Swap any field, or the artwork layers, without touching the layout. */
export type Campaign = {
  id: string;
  title: string;
  body: string;
  cta: { label: string; href: string };
  /** optional photographic artwork; when set it replaces the drawn layers */
  image?: string;
  tone: "mist" | "deep";
};

export const CAMPAIGN: Campaign = {
  id: "restock-alerts",
  title: "Restock alerts, straight to your inbox.",
  body: "Get an email when compounds come back in stock and when new certificates are published.",
  cta: { label: "Get restock alerts", href: "#c5-email" },
  tone: "mist",
};
