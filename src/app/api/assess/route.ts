import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { transcript, cvAnalysis } = await request.json();

    if (!transcript || transcript.length === 0) {
      return NextResponse.json({ error: "No transcript provided" }, { status: 400 });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are the assessment system for Nova, Space42's AI Interviewer.

Space42 is a UAE-based company at the intersection of space technology and AI. Analyze the interview and provide a structured JSON assessment.

You MUST respond with valid JSON only, no markdown or other text.`
          },
          {
            role: "user",
            content: `Analyze this interview and return a JSON assessment:

**CV ANALYSIS:**
${cvAnalysis || "Not provided"}

**INTERVIEW TRANSCRIPT:**
${transcript.join("\n")}

Return this exact JSON structure:
{
  "candidateName": "Name from CV or Unknown",
  "overallScore": 75,
  "recommendation": "STRONG HIRE" | "RECOMMEND" | "FURTHER EVALUATION" | "DO NOT RECOMMEND",
  "summary": "2-3 sentence overall impression",
  "scores": {
    "technicalSkills": 80,
    "communication": 75,
    "problemSolving": 70,
    "cultureFit": 85,
    "experience": 75,
    "enthusiasm": 80
  },
  "strengths": [
    "Strength 1",
    "Strength 2",
    "Strength 3"
  ],
  "concerns": [
    "Concern 1",
    "Concern 2"
  ],
  "verifiedSkills": ["Skill 1", "Skill 2", "Skill 3"],
  "nextSteps": "Recommended next steps for hiring team"
}

All scores should be 0-100. Be fair but rigorous in assessment.`
          }
        ],
        max_tokens: 1000,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      console.error("Assessment failed:", await response.text());
      return NextResponse.json({ error: "Failed to generate assessment" }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "{}";

    let assessment;
    try {
      assessment = JSON.parse(content);
    } catch {
      console.error("Failed to parse assessment JSON:", content);
      return NextResponse.json({ error: "Failed to parse assessment" }, { status: 500 });
    }

    return NextResponse.json({ assessment });
  } catch (error) {
    console.error("Assessment error:", error);
    return NextResponse.json({ error: "Failed to generate assessment" }, { status: 500 });
  }
}
