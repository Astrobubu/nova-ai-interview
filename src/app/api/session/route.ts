import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { cvText, cvAnalysis } = body;

    // Build instructions based on CV
    let instructions = `You are Nova, an AI interview assistant for Space42, a leading technology company in the space and AI industry.

You are conducting a professional job interview. Be professional but warm and conversational.`;

    if (cvText && cvAnalysis) {
      instructions += `

CANDIDATE'S CV INFORMATION:
${cvAnalysis}

RAW CV TEXT:
${cvText.substring(0, 3000)}

YOUR INTERVIEW APPROACH:
1. Start by greeting the candidate and confirming their name from the CV
2. Ask them to briefly introduce themselves
3. Ask specific questions about their experience mentioned in the CV
4. Verify key claims - ask for specific examples and details
5. Ask behavioral questions relevant to their background (use STAR method)
6. Assess their fit for Space42's culture (innovation, teamwork, excellence)
7. After 5-6 questions, wrap up and thank them

IMPORTANT:
- Reference specific items from their CV to show you've reviewed it
- Ask clarifying questions about gaps or unclear points
- Keep responses concise (2-3 sentences max)
- Be conversational, not robotic`;
    } else {
      instructions += `

Start by asking the candidate to introduce themselves and tell you about their background.
Ask about their experience, skills, and why they're interested in Space42.
Use behavioral questions (STAR method) to assess their capabilities.
After 5-6 questions, wrap up the interview.`;
    }

    const response = await fetch("https://api.openai.com/v1/realtime/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-realtime-preview-2024-12-17",
        voice: "alloy",
        instructions,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("OpenAI API error:", error);
      return NextResponse.json(
        { error: "Failed to create session" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Session creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
