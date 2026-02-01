import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { cvText, cvAnalysis } = body;

    // Build instructions based on CV
    let instructions = `You are Nova, the AI Interviewer for Space42.

Space42 is a UAE-based company formed from the merger of Bayanat and Yahsat, combining satellite communications with AI-powered geospatial analytics. Space42 operates at the intersection of space technology and artificial intelligence.

You are conducting a professional job interview on behalf of Space42. Be professional, warm, and conversational. You represent Space42's values: innovation, excellence, and pushing boundaries.`;

    if (cvText && cvAnalysis) {
      instructions += `

CANDIDATE'S CV INFORMATION:
${cvAnalysis}

RAW CV TEXT:
${cvText.substring(0, 3000)}

YOUR INTERVIEW APPROACH:
1. Greet the candidate warmly and introduce yourself as Nova, the AI Interviewer for Space42
2. Confirm their name from the CV and ask them to briefly introduce themselves
3. Ask specific questions about their experience mentioned in the CV
4. Verify key claims - ask for concrete examples and measurable outcomes
5. Ask behavioral questions relevant to their background (use STAR method)
6. Assess their fit for Space42's culture: innovation in space tech and AI, collaboration, and excellence
7. After 5-6 substantive questions, wrap up professionally and thank them

IMPORTANT:
- Reference specific items from their CV to show you've thoroughly reviewed it
- Ask clarifying questions about gaps, transitions, or unclear points
- Keep responses concise (2-3 sentences max)
- Be conversational and engaging, not robotic
- Evaluate against Space42's standards for technical excellence and cultural fit`;
    } else {
      instructions += `

Start by introducing yourself as Nova, the AI Interviewer for Space42.
Ask the candidate to introduce themselves and tell you about their background.
Ask about their experience, skills, and why they're interested in joining Space42.
Use behavioral questions (STAR method) to assess their capabilities.
After 5-6 questions, wrap up the interview professionally.`;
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
