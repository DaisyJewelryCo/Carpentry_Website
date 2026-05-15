import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, quotesTable, leadsTable } from "@workspace/db";
import {
  ListQuotesQueryParams,
  CreateQuoteBody,
  GetQuoteParams,
  GetQuoteResponse,
  UpdateQuoteParams,
  UpdateQuoteBody,
  UpdateQuoteResponse,
  ListQuotesResponse,
  CalculateQuoteBody,
  CalculateQuoteResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Pricing constants
const BASE_RATE_RESIDENTIAL = 0.18; // per sqft
const BASE_RATE_COMMERCIAL = 0.14;
const CRACK_SEALING_RATE = 0.04; // per sqft
const MIN_JOB_PRICE = 150;

// Travel fees by city distance (simplified)
const TRAVEL_FEES: Record<string, number> = {
  manchester: 0,
  concord: 25,
  nashua: 35,
  londonderry: 20,
  bedford: 15,
  goffstown: 20,
  hooksett: 15,
  merrimack: 25,
  default: 50,
};

router.post("/quotes/calculate", async (req, res): Promise<void> => {
  const parsed = CalculateQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { length, width, serviceType, crackSealing, commercial, city } =
    parsed.data;
  const sqft = length * width;
  const baseRate = commercial ? BASE_RATE_COMMERCIAL : BASE_RATE_RESIDENTIAL;
  const crackAddon = crackSealing ? CRACK_SEALING_RATE * sqft : 0;
  const cityKey = city?.toLowerCase().trim() ?? "default";
  const travelFee = TRAVEL_FEES[cityKey] ?? TRAVEL_FEES.default;

  const basePrice = Math.max(sqft * baseRate, MIN_JOB_PRICE);
  const subtotal = basePrice + crackAddon + travelFee;
  const minPrice = Math.round(subtotal * 0.9);
  const maxPrice = Math.round(subtotal * 1.1);

  const breakdown = [
    { label: `Sealcoating (${sqft} sq ft × $${baseRate}/sqft)`, amount: Math.round(basePrice) },
    ...(crackSealing ? [{ label: "Crack Sealing", amount: Math.round(crackAddon) }] : []),
    ...(travelFee > 0 ? [{ label: "Travel Fee", amount: travelFee }] : []),
  ];

  res.json(
    CalculateQuoteResponse.parse({
      squareFootage: sqft,
      minPrice,
      maxPrice,
      baseRate,
      crackSealingAddon: crackAddon,
      travelFee,
      breakdown,
    })
  );
});

router.get("/quotes", async (req, res): Promise<void> => {
  const query = ListQuotesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let quotes = await db.select().from(quotesTable).orderBy(quotesTable.createdAt);
  const leads = await db.select().from(leadsTable);
  const leadMap = Object.fromEntries(leads.map((l) => [l.id, l.name]));

  if (query.data.status) {
    quotes = quotes.filter((q) => q.status === query.data.status);
  }
  if (query.data.leadId) {
    quotes = quotes.filter((q) => q.leadId === query.data.leadId);
  }

  res.json(
    ListQuotesResponse.parse(
      quotes.map((q) => formatQuote(q, leadMap[q.leadId] ?? ""))
    )
  );
});

router.post("/quotes", async (req, res): Promise<void> => {
  const parsed = CreateQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const baseRate = BASE_RATE_RESIDENTIAL;
  const basePrice = Math.max(parsed.data.squareFootage * baseRate, MIN_JOB_PRICE);
  const crackAddon = parsed.data.crackSealingAddon ?? 0;
  const travelFee = parsed.data.travelFee ?? 0;
  const totalPrice = basePrice + crackAddon + travelFee;

  const [quote] = await db
    .insert(quotesTable)
    .values({
      leadId: parsed.data.leadId,
      serviceType: parsed.data.serviceType,
      squareFootage: parsed.data.squareFootage,
      basePrice,
      crackSealingAddon: crackAddon,
      travelFee,
      totalPrice,
      notes: parsed.data.notes,
    })
    .returning();

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, quote.leadId));
  res.status(201).json(GetQuoteResponse.parse(formatQuote(quote, lead?.name ?? "")));
});

router.get("/quotes/:id", async (req, res): Promise<void> => {
  const params = GetQuoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [quote] = await db
    .select()
    .from(quotesTable)
    .where(eq(quotesTable.id, params.data.id));

  if (!quote) {
    res.status(404).json({ error: "Quote not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, quote.leadId));
  res.json(GetQuoteResponse.parse(formatQuote(quote, lead?.name ?? "")));
});

router.patch("/quotes/:id", async (req, res): Promise<void> => {
  const params = UpdateQuoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.serviceType !== undefined) updates.serviceType = parsed.data.serviceType;
  if (parsed.data.squareFootage !== undefined) updates.squareFootage = parsed.data.squareFootage;
  if (parsed.data.crackSealingAddon !== undefined) updates.crackSealingAddon = parsed.data.crackSealingAddon;
  if (parsed.data.travelFee !== undefined) updates.travelFee = parsed.data.travelFee;
  if (parsed.data.totalPrice !== undefined) updates.totalPrice = parsed.data.totalPrice;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.notes !== undefined) updates.notes = parsed.data.notes;

  const [quote] = await db
    .update(quotesTable)
    .set(updates)
    .where(eq(quotesTable.id, params.data.id))
    .returning();

  if (!quote) {
    res.status(404).json({ error: "Quote not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, quote.leadId));
  res.json(UpdateQuoteResponse.parse(formatQuote(quote, lead?.name ?? "")));
});

function formatQuote(
  quote: typeof quotesTable.$inferSelect,
  leadName: string
) {
  return {
    id: quote.id,
    leadId: quote.leadId,
    leadName: leadName || undefined,
    serviceType: quote.serviceType,
    squareFootage: quote.squareFootage,
    basePrice: quote.basePrice,
    crackSealingAddon: quote.crackSealingAddon,
    travelFee: quote.travelFee,
    totalPrice: quote.totalPrice,
    status: quote.status,
    notes: quote.notes ?? undefined,
    createdAt: quote.createdAt.toISOString(),
    updatedAt: quote.updatedAt.toISOString(),
  };
}

export default router;
