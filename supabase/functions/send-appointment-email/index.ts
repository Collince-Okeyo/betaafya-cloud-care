
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AppointmentEmailRequest {
  patientName: string;
  patientEmail: string;
  appointmentDate: string;
  appointmentTime: string;
  doctorName: string;
  appointmentType?: string;
  location?: string;
  notes?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      patientName, 
      patientEmail, 
      appointmentDate, 
      appointmentTime, 
      doctorName, 
      appointmentType = "Medical Checkup",
      location = "Main Hospital Building, Floor 2",
      notes 
    }: AppointmentEmailRequest = await req.json();

    if (!patientEmail) {
      throw new Error("Patient email is required");
    }

    const formattedDate = new Date(appointmentDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const emailResponse = await resend.emails.send({
      from: "MedCare Appointments <appointments@resend.dev>",
      to: [patientEmail],
      subject: `Your Upcoming Appointment with Dr. ${doctorName}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 30px; background-color: #f0f8ff; padding: 15px; border-radius: 6px;">
            <h1 style="color: #1e40af; margin-bottom: 10px; font-size: 24px;">Your Appointment is Scheduled</h1>
            <p style="color: #4b5563; font-size: 16px;">Hello ${patientName}, we're looking forward to seeing you</p>
          </div>

          <div style="background-color: #f8fafc; padding: 25px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #3b82f6;">
            <h2 style="color: #1e40af; margin-bottom: 20px; font-size: 20px; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px;">Appointment Details</h2>
            <p style="margin: 12px 0; color: #4b5563; line-height: 1.6;"><strong style="color: #1e40af;">Date:</strong> ${formattedDate}</p>
            <p style="margin: 12px 0; color: #4b5563; line-height: 1.6;"><strong style="color: #1e40af;">Time:</strong> ${appointmentTime}</p>
            <p style="margin: 12px 0; color: #4b5563; line-height: 1.6;"><strong style="color: #1e40af;">Doctor:</strong> Dr. ${doctorName}</p>
            <p style="margin: 12px 0; color: #4b5563; line-height: 1.6;"><strong style="color: #1e40af;">Appointment Type:</strong> ${appointmentType}</p>
            <p style="margin: 12px 0; color: #4b5563; line-height: 1.6;"><strong style="color: #1e40af;">Location:</strong> ${location}</p>
            ${notes ? `<p style="margin: 12px 0; color: #4b5563; line-height: 1.6;"><strong style="color: #1e40af;">Additional Notes:</strong> ${notes}</p>` : ''}
          </div>

          <div style="margin-top: 30px; padding: 20px; background-color: #f0f9ff; border-radius: 6px;">
            <h3 style="color: #1e40af; margin-bottom: 15px; font-size: 18px;">Important Reminders</h3>
            <ul style="color: #4b5563; padding-left: 20px; line-height: 1.6;">
              <li style="margin-bottom: 10px;">Please arrive <strong>15 minutes</strong> before your scheduled appointment time</li>
              <li style="margin-bottom: 10px;">Bring your insurance card and a valid photo ID</li>
              <li style="margin-bottom: 10px;">Bring a list of any medications you're currently taking</li>
              <li style="margin-bottom: 10px;">If you need to reschedule, please contact us at least 24 hours in advance</li>
            </ul>
          </div>

          <div style="margin-top: 30px; background-color: #f8fafc; padding: 20px; border-radius: 6px;">
            <h3 style="color: #1e40af; margin-bottom: 15px; font-size: 18px;">Need to Change Your Appointment?</h3>
            <p style="color: #4b5563; line-height: 1.6;">
              If you need to reschedule or cancel your appointment, please contact our office at:
            </p>
            <p style="color: #1e40af; font-weight: bold; margin: 10px 0; font-size: 16px;">📞 (555) 123-4567</p>
            <p style="color: #4b5563; line-height: 1.6;">
              Or reply to this email with your request.
            </p>
          </div>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; text-align: center; color: #6b7280; font-size: 14px;">
            <p style="margin: 5px 0;">Thank you for choosing our medical services</p>
            <p style="margin: 5px 0; color: #9ca3af;">© 2023 MedCare Health Services. All rights reserved.</p>
          </div>
        </div>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error sending appointment email:", error);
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
