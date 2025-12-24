import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  to: string;
  userName: string;
  type: "workshop_registration" | "event_registration" | "welcome";
  itemTitle?: string;
  itemDate?: string;
  itemLocation?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, userName, type, itemTitle, itemDate, itemLocation }: NotificationRequest = await req.json();

    let subject = "";
    let html = "";

    switch (type) {
      case "welcome":
        subject = "Welcome to Numidians! 🎉";
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #10b981;">Welcome to Numidians, ${userName}!</h1>
            <p>We're excited to have you join our community at Numidia Institute of Technology.</p>
            <p>Here's what you can do:</p>
            <ul>
              <li>📚 Register for workshops on AI, Cybersecurity, and more</li>
              <li>🏠 Book study rooms and gaming rooms</li>
              <li>⚽ Join football teams and track matches</li>
              <li>👥 Connect with fellow students</li>
            </ul>
            <p>Visit your dashboard to get started!</p>
            <p>Best regards,<br>The Numidians Team</p>
          </div>
        `;
        break;

      case "workshop_registration":
        subject = `Registration Confirmed: ${itemTitle}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #10b981;">Registration Confirmed! 🎓</h1>
            <p>Hi ${userName},</p>
            <p>You have successfully registered for the following workshop:</p>
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h2 style="margin: 0 0 10px 0; color: #1f2937;">${itemTitle}</h2>
              ${itemDate ? `<p style="margin: 5px 0;"><strong>Date:</strong> ${itemDate}</p>` : ""}
              ${itemLocation ? `<p style="margin: 5px 0;"><strong>Location:</strong> ${itemLocation}</p>` : ""}
            </div>
            <p>Don't forget to mark your calendar!</p>
            <p>Best regards,<br>The Numidians Team</p>
          </div>
        `;
        break;

      case "event_registration":
        subject = `You're Registered: ${itemTitle}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #10b981;">Event Registration Confirmed! 🎉</h1>
            <p>Hi ${userName},</p>
            <p>You have successfully registered for:</p>
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h2 style="margin: 0 0 10px 0; color: #1f2937;">${itemTitle}</h2>
              ${itemDate ? `<p style="margin: 5px 0;"><strong>Date:</strong> ${itemDate}</p>` : ""}
              ${itemLocation ? `<p style="margin: 5px 0;"><strong>Location:</strong> ${itemLocation}</p>` : ""}
            </div>
            <p>We look forward to seeing you there!</p>
            <p>Best regards,<br>The Numidians Team</p>
          </div>
        `;
        break;

      default:
        throw new Error("Invalid notification type");
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Numidians <onboarding@resend.dev>",
        to: [to],
        subject,
        html,
      }),
    });

    const emailData = await emailResponse.json();

    if (!emailResponse.ok) {
      throw new Error(emailData.message || "Failed to send email");
    }

    console.log("Email sent successfully:", emailData);

    return new Response(JSON.stringify(emailData), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
