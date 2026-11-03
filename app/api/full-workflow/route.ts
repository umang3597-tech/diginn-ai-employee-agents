
import { NextResponse } from "next/server";

export const runtime = "nodejs";

async function runAgent(
  baseUrl: string,
  agent: string,
  task: string,
  details: Record<string, unknown>
): Promise<string> {
  const response = await fetch(`${baseUrl}/api/ai-agent`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agent, task, details }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `${agent} failed.`);
  }

  return String(data.output || "");
}

async function saveWorkflowItem(
  baseUrl: string,
  body: Record<string, unknown>
) {
  const response = await fetch(`${baseUrl}/api/workflow`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Could not save workflow record.");
  }

  return data.item;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const businessName = String(body.businessName || "").trim();
    const category = String(body.category || "General").trim();
    const email = String(body.email || "").trim();

    if (!businessName) {
      return NextResponse.json(
        { error: "Enter a business or experience provider name." },
        { status: 400 }
      );
    }

    const baseUrl = new URL(request.url).origin;

    const inputDetails = {
      businessName,
      category,
      email: email || "Not provided",
      source: "Diginn Full Workflow Coordinator",
      humanReviewRequired: true,
    };

    // 1. Marketing Agent
    const marketing = await runAgent(
      baseUrl,
      "Marketing Agent",
      "Prepare a partner acquisition plan and a draft outreach message for this provider. Do not send it. Identify what must be verified.",
      inputDetails
    );

    // 2. Onboarding & Reservations Agent
    const onboarding = await runAgent(
      baseUrl,
      "Onboarding & Reservations Agent",
      "Qualify this provider for Diginn. Identify missing information, onboarding questions, verification requirements, and the next handoff.",
      { ...inputDetails, marketingPlan: marketing }
    );

    // 3. Operations Coordinator
    const operations = await runAgent(
      baseUrl,
      "Operations Coordinator",
      "Coordinate the next steps based on the marketing and onboarding results. Identify incomplete information and assign clear follow-up actions. Do not claim that external actions were completed.",
      { ...inputDetails, marketingPlan: marketing, onboardingAssessment: onboarding }
    );

    // Save the lead and all three AI outputs.
    const lead = await saveWorkflowItem(baseUrl, {
      action: "add-lead",
      title: businessName,
      category,
      details: {
        ...inputDetails,
        marketingOutput: marketing,
        onboardingOutput: onboarding,
        operationsOutput: operations,
      },
    });

    // Create persistent follow-up tasks.
    const tasks = [];

    tasks.push(await saveWorkflowItem(baseUrl, {
      action: "add-task",
      title: `Review marketing plan: ${businessName}`,
      category,
      owner: "Marketing Agent",
      details: { leadId: lead.id, output: marketing },
    }));

    tasks.push(await saveWorkflowItem(baseUrl, {
      action: "add-task",
      title: `Review AI qualification: ${businessName}`,
      category,
      owner: "Onboarding & Reservations Agent",
      details: { leadId: lead.id, output: onboarding },
    }));

    tasks.push(await saveWorkflowItem(baseUrl, {
      action: "add-task",
      title: `Review operations handoff: ${businessName}`,
      category,
      owner: "Operations Coordinator",
      details: { leadId: lead.id, output: operations },
    }));

    return NextResponse.json({
      success: true,
      message: "All three agents completed their internal workflow.",
      lead,
      agents: {
        marketing,
        onboarding,
        operations,
      },
      tasks,
      externalActionsSent: false,
      humanReviewRequired: true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The full workflow failed.",
      },
      { status: 500 }
    );
  }
}
