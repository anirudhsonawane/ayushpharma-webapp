/* =========================================
   AYUSH PHARMA & ENGINEERING

   VERCEL SERVERLESS FUNCTION — POST /api/contact
   Delivers contact form enquiries via Resend REST API.
   Zero extra npm dependencies required.

   Required Vercel Environment Variables:
     RESEND_API_KEY       (from resend.com dashboard)

   Optional Environment Variables:
     CONTACT_TO_EMAIL     (default: info@ayushpharmaeng.com)
     CONTACT_FROM_EMAIL   (default: Ayush Pharma Website <noreply@ayushpharmaeng.com>)
========================================= */

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
}

interface ApiResponse {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
}

interface ContactPayload {
  message?: unknown;
  acceptedPrivacy?: unknown;
  website?: unknown;
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_TO_EMAIL = "info@ayushpharmaeng.com";
const DEFAULT_FROM_EMAIL =
  "Ayush Pharma Website <noreply@ayushpharmaeng.com>";

const EMAIL_IN_TEXT_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const MAX_MESSAGE_LENGTH = 5000;
const MIN_MESSAGE_LENGTH = 3;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function sendJson(
  res: ApiResponse,
  statusCode: number,
  payload: Record<string, unknown>,
) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function getHeader(
  headers: Record<string, string | string[] | undefined>,
  key: string,
): string {
  const value = headers[key] ?? headers[key.toLowerCase()];
  if (Array.isArray(value)) return value[0] ?? "";
  return typeof value === "string" ? value : "";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const key = ip || "unknown";
  const recent = (rateBuckets.get(key) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateBuckets.set(key, recent);
    return true;
  }

  recent.push(now);
  rateBuckets.set(key, recent);

  if (rateBuckets.size > 500) {
    for (const [bucketKey, times] of rateBuckets) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        rateBuckets.delete(bucketKey);
      }
    }
  }

  return false;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function parseBody(req: ApiRequest): Promise<ContactPayload | null> {
  if (req.body && typeof req.body === "object") {
    return Promise.resolve(req.body as ContactPayload);
  }

  if (typeof req.body === "string") {
    try {
      return Promise.resolve(JSON.parse(req.body) as ContactPayload);
    } catch {
      return Promise.resolve(null);
    }
  }

  if (typeof req.on !== "function") {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const chunks: string[] = [];
    req.on!("data", (chunk: unknown) => {
      chunks.push(String(chunk));
    });
    req.on!("end", () => {
      try {
        resolve(JSON.parse(chunks.join("")) as ContactPayload);
      } catch {
        resolve(null);
      }
    });
    req.on!("error", () => resolve(null));
  });
}

function buildHtmlEmail(enquiry: string, replyEmail: string): string {
  const escapedMessage = escapeHtml(enquiry).replace(/\n/g, "<br />");
  const escapedEmail = escapeHtml(replyEmail);
  const receivedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f5f5f3;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;color:#111113;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e6eb;">
      <tr>
        <td style="padding:24px 28px;background:#071a3d;color:#ffffff;">
          <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#73d9c2;">New Website Enquiry</div>
          <div style="margin-top:6px;font-size:20px;font-weight:500;">Ayush Pharma &amp; Engineering</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <p style="margin:0 0 8px;font-size:12px;color:#7a808a;text-transform:uppercase;letter-spacing:0.08em;">Reply-To</p>
          <p style="margin:0 0 22px;font-size:15px;">
            <a href="mailto:${escapedEmail}" style="color:#0b5497;text-decoration:none;font-weight:600;">${escapedEmail}</a>
          </p>
          <p style="margin:0 0 8px;font-size:12px;color:#7a808a;text-transform:uppercase;letter-spacing:0.08em;">Message</p>
          <div style="padding:16px 18px;background:#f8f9fb;border-left:3px solid #0b5497;font-size:15px;line-height:1.6;color:#1e2026;">
            ${escapedMessage}
          </div>
          <p style="margin:24px 0 0;font-size:12px;color:#7a808a;">
            Received ${escapeHtml(receivedAt)} IST · Hit Reply to respond directly to the sender.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }

  const forwardedFor = getHeader(req.headers, "x-forwarded-for");
  const clientIp =
    forwardedFor.split(",")[0]?.trim() ||
    getHeader(req.headers, "x-real-ip") ||
    "";

  if (isRateLimited(clientIp)) {
    sendJson(res, 429, {
      error: "Too many enquiries sent. Please wait a few minutes and try again.",
    });
    return;
  }

  const body = await parseBody(req);

  if (!body) {
    sendJson(res, 400, { error: "Invalid request payload." });
    return;
  }

  // Silent success if hidden honeypot field was filled by a bot
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    sendJson(res, 200, { ok: true });
    return;
  }

  const enquiry = typeof body.message === "string" ? body.message.trim() : "";

  if (enquiry.length < MIN_MESSAGE_LENGTH) {
    sendJson(res, 400, { error: "Please enter your message before sending." });
    return;
  }

  if (enquiry.length > MAX_MESSAGE_LENGTH) {
    sendJson(res, 400, {
      error: "Your message is too long. Please keep it under 5,000 characters.",
    });
    return;
  }

  const emailMatch = enquiry.match(EMAIL_IN_TEXT_REGEX);
  if (!emailMatch) {
    sendJson(res, 400, {
      error: "Please include your email address in your message so we can reply.",
    });
    return;
  }

  if (body.acceptedPrivacy !== true) {
    sendJson(res, 400, {
      error: "Please accept the privacy notice before sending.",
    });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("[api/contact] Missing RESEND_API_KEY environment variable.");
    sendJson(res, 503, {
      error:
        "Contact service is not configured yet. Please email info@ayushpharmaeng.com directly.",
    });
    return;
  }

  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const replyEmail = emailMatch[0];

  const plainText = [
    "New website enquiry — Ayush Pharma & Engineering",
    "",
    `Reply-To: ${replyEmail}`,
    "",
    "Message:",
    enquiry,
  ].join("\n");

  try {
    const resendResponse = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: replyEmail,
        subject: `New Enquiry — ${replyEmail}`,
        text: plainText,
        html: buildHtmlEmail(enquiry, replyEmail),
      }),
    });

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text();
      console.error(
        `[api/contact] Resend error ${resendResponse.status}:`,
        errorText,
      );
      sendJson(res, 502, {
        error:
          "Could not deliver your message right now. Please email info@ayushpharmaeng.com directly.",
      });
      return;
    }

    const result = (await resendResponse.json()) as { id?: string };
    sendJson(res, 200, { ok: true, id: result.id ?? null });
  } catch (error) {
    console.error("[api/contact] Unexpected send error:", error);
    sendJson(res, 502, {
      error:
        "Could not deliver your message right now. Please email info@ayushpharmaeng.com directly.",
    });
  }
}
