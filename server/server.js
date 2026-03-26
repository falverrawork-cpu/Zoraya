import "dotenv/config";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const PORT = Number.parseInt(process.env.PORT || "8787", 10);
const CASHFREE_ENVIRONMENT = process.env.CASHFREE_ENVIRONMENT === "production" ? "production" : "sandbox";
const CASHFREE_API_BASE_URL =
  CASHFREE_ENVIRONMENT === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
const CASHFREE_API_VERSION = process.env.CASHFREE_API_VERSION || "2025-01-01";
const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID || "";
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY || "";
const PRODUCT_UNIT_PRICE = 799;
const PRODUCT_NAME = "Moroccan Argan Hair Oil";
const PRODUCT_DESCRIPTION = "Lightweight gloss, soft finish, everyday repair.";
const PRODUCT_IMAGE_URL = "https://ik.imagekit.io/Falverra/Zoraya/Product%20photos/4.png";

const app = express();

app.disable("x-powered-by");
app.use(express.json());

const formatErrorMessage = (error) => {
  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  if (error && typeof error === "object") {
    if (typeof error.message === "string" && error.message.trim()) {
      return error.message.trim();
    }

    if (typeof error.error_description === "string" && error.error_description.trim()) {
      return error.error_description.trim();
    }

    if (typeof error.type === "string" && error.type.trim()) {
      return error.type.trim();
    }
  }

  return "Cashfree request failed.";
};

const ensureCashfreeConfig = () => {
  if (CASHFREE_APP_ID && CASHFREE_SECRET_KEY) {
    return null;
  }

  return "Cashfree is not configured yet. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY to your environment before taking payments.";
};

const resolveAppBaseUrl = (request) => {
  const forwardedProto = String(request.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  const forwardedHost = String(request.headers["x-forwarded-host"] || "").split(",")[0].trim();
  const protocol = forwardedProto || request.protocol || "http";
  const host = forwardedHost || request.get("host") || `localhost:${PORT}`;

  return `${protocol}://${host}`;
};

const createMerchantOrderId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();

  return `HOZ-${timestamp}-${suffix}`.slice(0, 45);
};

const createCustomerId = (details) => {
  const base = [details.email, details.number, details.name]
    .filter(Boolean)
    .join("_")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 24);

  return `cust_${base || crypto.randomBytes(6).toString("hex")}`;
};

const normalizePhoneForCashfree = (value) => {
  const digits = String(value || "").replace(/\D+/g, "");

  if (digits.length === 10) {
    return digits;
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(-10);
  }

  if (digits.length > 10) {
    return digits.slice(-10);
  }

  return "";
};

const normalizeCheckoutDetails = (details) => {
  const source = details && typeof details === "object" ? details : {};

  return {
    name: String(source.name || "").trim(),
    email: String(source.email || "").trim().toLowerCase(),
    number: String(source.number || "").trim(),
    house_flat: String(source.house_flat || "").trim(),
    full_address: String(source.full_address || "").trim(),
    city: String(source.city || "").trim(),
    state: String(source.state || "").trim(),
    pin_code: String(source.pin_code || "").trim(),
  };
};

const buildCashfreeHeaders = () => ({
  "Content-Type": "application/json",
  "x-api-version": CASHFREE_API_VERSION,
  "x-client-id": CASHFREE_APP_ID,
  "x-client-secret": CASHFREE_SECRET_KEY,
  "x-request-id": crypto.randomUUID(),
  "x-idempotency-key": crypto.randomUUID(),
});

const callCashfree = async (pathname, options = {}) => {
  const headers = Object.fromEntries(
    Object.entries({
      ...buildCashfreeHeaders(),
      ...(options.headers || {}),
    }).filter(([, value]) => value !== undefined && value !== null && value !== "")
  );

  const response = await fetch(`${CASHFREE_API_BASE_URL}${pathname}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(formatErrorMessage(payload));
    error.statusCode = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
};

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    cashfreeConfigured: Boolean(CASHFREE_APP_ID && CASHFREE_SECRET_KEY),
    environment: CASHFREE_ENVIRONMENT,
  });
});

app.post("/api/payments/cashfree/order", async (request, response) => {
  const configError = ensureCashfreeConfig();

  if (configError) {
    response.status(503).json({ error: configError });
    return;
  }

  const quantityValue = Number.parseInt(String(request.body?.quantity ?? ""), 10);
  const quantity = Number.isFinite(quantityValue) && quantityValue > 0 ? quantityValue : 0;
  const details = normalizeCheckoutDetails(request.body?.details);
  const phone = normalizePhoneForCashfree(details.number);

  if (!quantity) {
    response.status(400).json({ error: "Add at least one item before starting payment." });
    return;
  }

  if (!details.name || !details.email || !phone) {
    response.status(400).json({ error: "Name, email, and a valid phone number are required to create a payment order." });
    return;
  }

  try {
    const orderId = createMerchantOrderId();
    const appBaseUrl = resolveAppBaseUrl(request);
    const returnUrl = `${appBaseUrl}?view=checkout&cashfree_return=1&order_id={order_id}`;
    const productDetailsUrl = `${appBaseUrl}?view=product`;
    const orderAmount = Number((PRODUCT_UNIT_PRICE * quantity).toFixed(2));
    const cashfreeOrder = await callCashfree("/orders", {
      method: "POST",
      body: JSON.stringify({
        order_id: orderId,
        order_amount: orderAmount,
        order_currency: "INR",
        customer_details: {
          customer_id: createCustomerId(details),
          customer_name: details.name,
          customer_email: details.email,
          customer_phone: phone,
        },
        order_meta: {
          return_url: returnUrl,
        },
        products: {
          one_click_checkout: {
            enabled: true,
            conditions: [
              {
                action: "ALLOW",
                key: "features",
                values: ["checkoutCollectAddress", "checkoutAuthenticate"],
              },
            ],
          },
        },
        cart_details: {
          cart_items: [
            {
              item_id: "rooted-radiance-argan-oil",
              item_name: PRODUCT_NAME,
              item_description: PRODUCT_DESCRIPTION,
              item_details_url: productDetailsUrl,
              item_image_url: PRODUCT_IMAGE_URL,
              item_original_unit_price: PRODUCT_UNIT_PRICE,
              item_discounted_unit_price: PRODUCT_UNIT_PRICE,
              item_quantity: quantity,
              item_currency: "INR",
            },
          ],
        },
        order_note: `${PRODUCT_NAME} x${quantity}`,
        order_tags: {
          city: details.city,
          pin_code: details.pin_code,
          quantity: String(quantity),
          product: PRODUCT_NAME,
        },
      }),
    });

    response.json({
      environment: CASHFREE_ENVIRONMENT,
      orderAmount: cashfreeOrder.order_amount,
      orderId: cashfreeOrder.order_id,
      orderStatus: cashfreeOrder.order_status,
      paymentSessionId: cashfreeOrder.payment_session_id,
      returnUrl,
    });
  } catch (error) {
    response.status(error.statusCode || 500).json({
      error: formatErrorMessage(error.payload || error),
    });
  }
});

app.get("/api/payments/cashfree/order/:orderId", async (request, response) => {
  const configError = ensureCashfreeConfig();

  if (configError) {
    response.status(503).json({ error: configError });
    return;
  }

  const orderId = String(request.params.orderId || "").trim();

  if (!orderId) {
    response.status(400).json({ error: "Order ID is required." });
    return;
  }

  try {
    const order = await callCashfree(`/orders/${encodeURIComponent(orderId)}`, {
      method: "GET",
    });

    response.json({
      cashfreeOrderId: order.cf_order_id,
      orderAmount: order.order_amount,
      orderId: order.order_id,
      orderStatus: order.order_status,
      paymentSessionId: order.payment_session_id,
    });
  } catch (error) {
    response.status(error.statusCode || 500).json({
      error: formatErrorMessage(error.payload || error),
    });
  }
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(distDir));

  app.get(/^\/(?!api).*/, (_request, response) => {
    response.sendFile(path.join(distDir, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`House of Zoraya server listening on http://localhost:${PORT}`);
});
