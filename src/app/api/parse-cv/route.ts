import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");

    // Send to OpenAI Vision API to extract text from PDF
    const extractResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `This is a CV/Resume PDF. Extract ALL the text content from it, preserving the structure. Include:
- Name and contact info
- Work experience (company, role, dates, descriptions)
- Education
- Skills
- Any other sections

Return the full extracted text.`
              },
              {
                type: "file",
                file: {
                  filename: file.name,
                  file_data: `data:application/pdf;base64,${base64}`
                }
              }
            ]
          }
        ],
        max_tokens: 2000,
      }),
    });

    if (!extractResponse.ok) {
      const errText = await extractResponse.text();
      console.error("Extract failed:", errText);
      return NextResponse.json({ error: "Failed to read PDF" }, { status: 500 });
    }

    const extractData = await extractResponse.json();
    const cvText = extractData.choices?.[0]?.message?.content || "";

    if (!cvText || cvText.length < 50) {
      return NextResponse.json({ error: "Could not extract text from PDF" }, { status: 400 });
    }

    // Now analyze the CV
    const analysisResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an HR assistant analyzing CVs for Space42, a technology company in the space and AI industry.`
          },
          {
            role: "user",
            content: `Analyze this CV and provide a structured summary:

${cvText}

Provide:
1. Candidate name
2. Current/most recent role
3. Years of experience (estimate)
4. Key skills (top 5)
5. Suitable positions at a tech company
6. Key points to verify in interview

Keep it concise.`
          }
        ],
        max_tokens: 500,
      }),
    });

    let analysis = null;
    if (analysisResponse.ok) {
      const analysisData = await analysisResponse.json();
      analysis = analysisData.choices?.[0]?.message?.content || null;
    }

    return NextResponse.json({
      cvText,
      analysis,
    });
  } catch (error) {
    console.error("CV parsing error:", error);
    return NextResponse.json({ error: "Failed to parse CV" }, { status: 500 });
  }
}
