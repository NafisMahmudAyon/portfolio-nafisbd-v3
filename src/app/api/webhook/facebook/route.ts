import { after, NextRequest, NextResponse } from "next/server";
import {
  handleIncomingFacebookMessage,
  type FacebookMessagingEvent,
} from "@/lib/server/facebook-messenger";
import {
  handleIncomingFacebookComment,
  type FacebookCommentEventValue,
} from "@/lib/server/facebook-reply";

export const maxDuration = 60;

interface FacebookWebhookEntry {
  changes?: Array<{
    field?: string;
    value?: FacebookCommentEventValue;
  }>;
  messaging?: FacebookMessagingEvent[];
}

interface FacebookWebhookPayload {
  object?: string;
  entry?: FacebookWebhookEntry[];
}

/**
 * GET Handler — Meta Webhook Verification Handshake.
 * Meta calls this when configuring the Callback URL in the App Dashboard.
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const mode = searchParams.get("hub.mode");
    const token = searchParams.get("hub.verify_token");
    const challenge = searchParams.get("hub.challenge");

    const cleanExpected = (
      process.env.FB_VERIFY_TOKEN ||
      process.env.FACEBOOK_VERIFY_TOKEN ||
      process.env.FB_WEBHOOK_VERIFY_TOKEN ||
      ""
    )
      .replace(/^['"]|['"]$/g, "")
      .trim();

    if (!cleanExpected) {
      console.error(
        "[Facebook Webhook GET] FB_VERIFY_TOKEN is not configured in environment variables",
      );
      return new Response("Server configuration error: FB_VERIFY_TOKEN missing", {
        status: 500,
      });
    }

    const cleanToken = (token || "").replace(/^['"]|['"]$/g, "").trim();

    if (mode === "subscribe" && cleanToken === cleanExpected) {
      return new Response(challenge || "", {
        status: 200,
        headers: { "Content-Type": "text/plain" },
      });
    }

    console.warn("[Facebook Webhook GET] Verification token mismatch.");
    return new Response("Forbidden: Invalid verification token", { status: 403 });
  } catch (err) {
    console.error("[Facebook Webhook GET Error]:", err);
    return new Response("Internal Server Error", { status: 500 });
  }
}

/**
 * POST Handler — Real-time Meta Page Feed Comment & Messenger Events.
 * Schedules background execution via Next.js `after()` so Meta immediately
 * receives `200 EVENT_RECEIVED` without retry storms.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as FacebookWebhookPayload;

    if (body.object === "page") {
      const entries = body.entry || [];

      after(async () => {
        for (const entry of entries) {
          for (const change of entry.changes || []) {
            if (change.field === "feed" && change.value) {
              try {
                const res = await handleIncomingFacebookComment(change.value);
                console.log("[Facebook Webhook POST] Processed comment event:", res);
              } catch (err) {
                console.error("[Facebook Webhook POST] Error processing comment:", err);
              }
            }
          }

          for (const msgEvent of entry.messaging || []) {
            if (msgEvent.message || msgEvent.postback) {
              try {
                const res = await handleIncomingFacebookMessage(msgEvent);
                console.log("[Facebook Webhook POST] Processed messenger event:", res);
              } catch (err) {
                console.error(
                  "[Facebook Webhook POST] Error processing messenger event:",
                  err,
                );
              }
            }
          }
        }
      });

      return NextResponse.json({ status: "EVENT_RECEIVED" }, { status: 200 });
    }

    return NextResponse.json({ status: "IGNORED" }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error parsing payload";
    console.error("[Facebook Webhook POST Error]:", message);
    return NextResponse.json(
      { status: "ERROR_HANDLED", message },
      { status: 200 },
    );
  }
}

