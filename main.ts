import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import * as cheerio from "https://esm.sh/cheerio@1.0.0-rc.12";

// 🔐 LOGIN DETAILS (REFERENCE)
const USERNAME = "afaquekhan";   // example: afaquekhan839
const PASSWORD = "Afaquekhan786";   // example: yourpassword

// 🔐 SESSION COOKIE (BROWSER SE COPY)
const COOKIE = "COOKIE_HERE";

// 📩 SMS PAGE
const MESSAGE_URL = "https://www.139.99.63.204/ints/agent/SMSCDRReports";

serve(async (_req) => {
  try {
    const res = await fetch(MESSAGE_URL, {
      headers: {
        "Cookie": COOKIE,
        "User-Agent": "Mozilla/5.0",
        "Accept": "text/html"
      }
    });

    if (!res.ok) {
      return new Response(
        JSON.stringify({ error: "Session expired. Login again & update cookie." }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    let messages: string[] = [];

    // 🧠 Read SMS table rows
    $("tr").each((_, row) => {
      const text = $(row).text().replace(/\s+/g, " ").trim();
      if (text.length > 20) messages.push(text);
    });

    return new Response(
      JSON.stringify({
        success: true,
        account: { username: USERNAME, password_set: PASSWORD !== "PASSWORD_HERE" },
        total_messages: messages.length,
        messages
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (e) {
    return new Response(
      JSON.stringify({ error: e.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
