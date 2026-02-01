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
            content: `You are an HR assessment specialist for Space42, a technology company in the space and AI industry.
Analyze the interview transcript and provide a structured assessment report.`
          },
          {
            role: "user",
            content: `Based on this interview transcript, provide a comprehensive assessment:

CV ANALYSIS:
${cvAnalysis || "Not provided"}

INTERVIEW TRANSCRIPT:
${transcript.join("\n")}

Provide an assessment with these sections:

## Overall Impression
Brief summary of the candidate (2-3 sentences)

## Strengths Identified
- List 3-4 key strengths demonstrated in the interview

## Areas of Concern
- List any gaps, inconsistencies, or areas needing follow-up

## Skills Verified
Which skills from the CV were confirmed through the conversation?

## Recommendation
- STRONG CANDIDATE / CONSIDER / NOT RECOMMENDED
- Brief justification

## Suggested Next Steps
What should happen next in the hiring process?

Keep the assessment professional and actionable.`
          }
        ],
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      console.error("Assessment failed:", await response.text());
      return NextResponse.json({ error: "Failed to generate assessment" }, { status: 500 });
    }

    const data = await response.json();
    const assessment = data.choices?.[0]?.message?.content || null;

    return NextResponse.json({ assessment });
  } catch (error) {
    console.error("Assessment error:", error);
    return NextResponse.json({ error: "Failed to generate assessment" }, { status: 500 });
  }
}
