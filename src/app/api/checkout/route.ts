import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

// ── Prices ────────────────────────────────────────────────────────────────────
// Set your retail prices here (in cents).
// Make sure they cover Lulu's print cost + your desired margin.
// Lulu production cost for The Bear's Aggression (Digest 5.5x8.5, 341pp, B&W),
// both CONFIRMED via the Lulu Pricing Calculator:
//   Softcover (Perfect Bound, glossy): $10.52/book
//   Hardcover (Case Wrap, matte):      $19.21/book
// Audiobook and eBook are digital downloads — no Lulu print job, no shipping address.
type Format = "hardcover" | "softcover" | "audiobook" | "ebook";

const PHYSICAL_FORMATS: Format[] = ["hardcover", "softcover"];

const PRICES: Record<Format, { name: string; description: string; amount: number }> = {
  hardcover: {
    name: "The Bear's Aggression — Hardcover",
    description: "Case-laminate hardback edition by M.R. Ocha",
    amount: 2999, // $29.99
  },
  softcover: {
    name: "The Bear's Aggression — Softcover",
    description: "Perfect-bound paperback edition by M.R. Ocha",
    amount: 1999, // $19.99
  },
  audiobook: {
    name: "The Bear's Aggression — Audiobook",
    description: "Full unabridged audiobook download, narrated by Dwight",
    amount: 1299, // $12.99
  },
  ebook: {
    name: "The Bear's Aggression — eBook",
    description: "Digital eBook edition by M.R. Ocha",
    amount: 1099, // $10.99
  },
};

export async function POST(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-09-30.endive",
  });

  const { format } = await req.json() as { format: Format };

  if (!PRICES[format]) {
    return NextResponse.json({ error: "Invalid format" }, { status: 400 });
  }

  const price = PRICES[format];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
  const isPhysical = PHYSICAL_FORMATS.includes(format);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: price.amount,
          product_data: {
            name: price.name,
            description: price.description,
            images: [`${siteUrl}/book-cover-hardback.jpg`],
          },
        },
      },
    ],
    // Only physical editions need an address — Lulu ships worldwide.
    // Audiobook is a digital download, so skip shipping collection entirely.
    ...(isPhysical && {
      shipping_address_collection: {
        allowed_countries: [
          "US", "CA", "GB", "AU", "DE", "FR", "IT", "ES", "NL",
          "BE", "AT", "CH", "SE", "NO", "DK", "FI", "PL", "PT",
          "IE", "NZ", "JP", "SG", "HK", "MX", "BR", "IN",
        ],
      },
    }),
    // Pass format through so the webhook knows what to fulfill
    metadata: { format },
    success_url: `${siteUrl}/order/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/order`,
  });

  return NextResponse.json({ url: session.url });
}
