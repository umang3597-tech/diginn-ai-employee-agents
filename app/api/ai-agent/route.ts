
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { agent, task, details } = body;

    if (!task || typeof task !== "string") {
      return NextResponse.json(
        { error: "A task is required." },
        { status: 400 }
      );
    }

    const allowedAgents = [
      "Marketing Agent",
      "Onboarding & Reservations Agent",
      "Operations Coordinator",
    ];

    const selectedAgent = allowedAgents.includes(agent)
      ? agent
      : "Marketing Agent";

    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen2.5:3b",
        stream: false,
        prompt: `You are Diginn's ${selectedAgent}.

Diginn connects customers with experience providers, including restaurants, theatres, adventure activities, sports, festivals, and music events.

Task: ${task}

Details supplied by the user:
${JSON.stringify(details ?? {})}

Rules:
- Be practical and concise.
- Never invent real businesses, contacts, bookings, or verified facts.
- Clearly identify information that still needs verification.
- For onboarding, identify missing information and suggest the next questions.
- For marketing, focus on attracting customers or recruiting experience providers.
- For operations, recommend clear actions and next steps.
- Return a useful answer, not code.`,
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Ollama could not generate a response." },
        { status: 502 }
      );
    }

    const result = await response.json();

    return NextResponse.json({
      agent: selectedAgent,
      output: result.response,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not connect to the local AI model. Check that Ollama is running.",
      },
      { status: 500 }
    );
  }
}
