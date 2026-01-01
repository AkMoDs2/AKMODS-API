import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import * as cheerio from "https://esm.sh/cheerio@1.0.0-rc.12";

// 🔐 LOGIN DETAILS (YAHAN CHANGE KARNA HAI)
const EMAIL = "afaquekhan839@gmail.com";       // example: test@gmail.com
const PASSWORD = "afaquekhan786"; // example: 123456

// 🔗 IVASMS URLs
const LOGIN_URL = "https://www.ivasms.com/login";
const MESSAGE_URL = "https://www.ivasms.com/portal/live/my_sms";

serve(async (req) => {
  if (req.method !== "GET") {
    return new Response(
      JSON.stringify({ error: "GET only" }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    // 🔐 LOGIN REQUEST
    const loginRes = await fetch(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0"
      },
      body: new URLSearchParams({
        email: EMAIL,
        password: PASSWORD
      }),
      redirect: "manual"
    });

    const cookie = loginRes.headers.get("set-cookie");
    if (!cookie) {
      return new Response(
        JSON.stringify({ error: "Login failed" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    // 📩 FETCH MESSAGES PAGE
    const msgRes = await fetch(MESSAGE_URL, {
      headers: {
        "Cookie": cookie,
        "User-Agent": "Mozilla/5.0"
      }
    });

    const html = await msgRes.text();
    const $ = cheerio.load(html);

    let messages: string[] = [];

    // 🧠 SIMPLE SMS PICK (TABLE ROWS)
    $("tr").each((_, row) => {
      const text = $(row).text().trim();
      if (text.length > 20) {
        messages.push(text);
      }
    });

    return new Response(
      JSON.stringify({
        success: true,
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
