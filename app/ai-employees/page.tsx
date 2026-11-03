"use client";

import { useEffect, useState } from "react";

const agents = [
  {
    name: "Marketing Agent",
    role: "Lead generation & campaigns",
    status: "Ready",
    color: "#7C3AED",
    tasks: [
      "Discover potential experience providers",
      "Prepare customer acquisition campaigns",
      "Draft partner outreach for approval",
    ],
  },
  {
    name: "Onboarding & Reservations Agent",
    role: "Customer and partner onboarding",
    status: "Ready",
    color: "#0284C7",
    tasks: [
      "Collect partner business information",
      "Qualify customer booking requests",
      "Prepare reservation confirmations for review",
    ],
  },
  {
    name: "Operations Coordinator",
    role: "Workflow & handoffs",
    status: "Ready",
    color: "#059669",
    tasks: [
      "Track pending tasks and handoffs",
      "Identify incomplete onboarding records",
      "Prepare daily operations summaries",
    ],
  },
];

const initialTasks = [
  {
    id: 1,
    title: "Find Riga adventure activity partners",
    category: "Adventure",
    owner: "Marketing Agent",
    status: "Pending",
  },
  {
    id: 2,
    title: "Prepare a theatre partner onboarding checklist",
    category: "Theatre",
    owner: "Onboarding & Reservations Agent",
    status: "Pending",
  },
  {
    id: 3,
    title: "Draft a campaign for weekend experiences",
    category: "Marketing",
    owner: "Marketing Agent",
    status: "Pending",
  },
];

export default function AIEmployeesPage() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [tasks, setTasks] = useState(initialTasks);
  const [businessType, setBusinessType] = useState("Adventure");
  const [businessName, setBusinessName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
const [workflowItems, setWorkflowItems] = useState<any[]>([]);
const [workflowLoading, setWorkflowLoading] = useState(false);  
const [activity, setActivity] = useState(
    "Demo ready. No external messages have been sent."
  );
  const [campaignType, setCampaignType] = useState("Customers");
  const [campaignCategory, setCampaignCategory] = useState("All experiences");
  const [campaign, setCampaign] = useState("");

  const completed = tasks.filter((task) => task.status === "Completed").length;

  function addTask() {
    const title = `Review ${businessType.toLowerCase()} opportunity`;
    setTasks((previous) => [
      {
        id: Date.now(),
        title,
        category: businessType,
        owner: "Operations Coordinator",
        status: "Pending",
      },
      ...previous,
    ]);
    setActivity(`New ${businessType} task added to the operations queue.`);
  }

  

async function prepareCampaign() {
  setCampaign("Generating campaign with Diginn's AI agent...");

  try {
    const response = await fetch("/api/ai-agent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        agent: "Marketing Agent",
        task:
          campaignType === "Customers"
            ? "Create a compelling marketing campaign to attract customers to Diginn. Focus on discovering experiences, including restaurants, theatres, adventure activities, sports, festivals and music events. Include a target audience, campaign message, and clear call to action."
            : "Create a partner recruitment campaign for Diginn to attract experience providers, including restaurants, theatres, adventure activities, sports venues, festivals and music events. Include a target audience, campaign message, and clear call to action.",
        details: {
          campaignType,
          category: campaignCategory,
          location: "Riga, Latvia",
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI request failed.");
    }

    setCampaign(data.output);

    setTasks((previous) => [
      {
        id: Date.now(),
        title: `Review AI-generated ${campaignCategory} campaign and identify follow-up leads`,
        category: campaignCategory,
        owner: "Onboarding & Reservations Agent",
        status: "Pending",
      },
      ...previous,
    ]);

    setActivity(
      "Marketing AI generated a campaign draft and handed a review task to Onboarding."
    );
  } catch (error) {
    setCampaign(
      `Could not generate the campaign. ${
        error instanceof Error ? error.message : "Please try again."
      }`
    );
  }
}

  
async function addLead() {
  if (!businessName.trim()) {
    setActivity("Enter a business or customer name first.");
    return;
  }

  const name = businessName.trim();
  const email = leadEmail.trim();
  const category = businessType;

  setActivity(`AI is reviewing the lead "${name}"...`);

  try {
    const response = await fetch("/api/ai-agent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        agent: "Onboarding & Reservations Agent",
        task:
          "Qualify this new Diginn experience-provider lead. Give a concise assessment, list missing information, suggest three onboarding questions, and recommend the next action. If the lead is an experience provider, explain how to verify its offerings, availability, pricing, and booking process. Do not claim that contact or verification has happened.",
        details: {
          businessName: name,
          category,
          email: email || "Not provided",
          platform: "Diginn",
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI request failed.");
    }
const saveResponse = await fetch("/api/workflow", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    action: "add-lead",
    title: name,
    category,
    details: {
      email: email || "Not provided",
      qualification: data.output,
      source: "Marketing Agent / AI qualification",
      nextStep: "Review qualification and approve partner outreach",
    },
  }),
});

if (!saveResponse.ok) {
  throw new Error("AI review completed, but saving the lead failed.");
}

await loadWorkflowItems();



    setTasks((previous) => [
      {
        id: Date.now(),
        title: `Review AI qualification: ${name}`,
        category,
        owner: "Onboarding & Reservations Agent",
        status: "Pending",
      },
      ...previous,
    ]);

    setActivity(
      `AI reviewed "${name}". Qualification results: ${data.output}`
    );
  } catch (error) {
    setActivity(
      `AI review failed: ${
        error instanceof Error ? error.message : "Please try again."
      }`
    );
  } finally {
    setBusinessName("");
    setLeadEmail("");
  }
}


 
async function runOperationsCoordinator() {
  setActivity("Operations Coordinator is reviewing the task queue...");

  try {
    const response = await fetch("/api/ai-agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agent: "Operations Coordinator",
        task: "Review the Diginn task queue. Identify priorities, incomplete work, bottlenecks, and the next three practical actions. Do not claim external actions were performed.",
        details: { tasks },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error("Operations AI request failed.");
    }

    setActivity(data.output || "Operations review completed.");
  } catch {
    setActivity(
      "Operations AI failed. Check that Ollama and the local AI server are running."
    );
  }
}  
async function loadWorkflowItems() {
  setWorkflowLoading(true);

  try {
    const response = await fetch("/api/workflow");
    const data = await response.json();

    if (!response.ok) {
      throw new Error("Failed to load workflow.");
    }

    setWorkflowItems(data.items || []);
  } catch (error) {
    setActivity("Could not load saved workflow records.");
  } finally {
    setWorkflowLoading(false);
  }
}
useEffect(() => {
  loadWorkflowItems();
}, []);


async function toggleTask(id: number) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  const updatedStatus =
    task.status === "Pending"
      ? "In Review"
      : task.status === "In Review"
        ? "Approved"
        : task.status === "Approved"
          ? "Completed"
          : "Pending";

  const prefix = "Review AI qualification: ";
  const isLeadReview = task.title.startsWith(prefix);

  try {
    if (isLeadReview) {
      const leadTitle = task.title.slice(prefix.length);
      const lead = workflowItems.find(
        (item) => item.type === "lead" && item.title === leadTitle
      );

      if (lead) {
        const response = await fetch("/api/workflow", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update-status",
            id: lead.id,
            status: updatedStatus === "Pending" ? "New Lead" : updatedStatus,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not update saved lead.");
        }

        await loadWorkflowItems();
      }
    }

    setTasks((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status: updatedStatus } : item
      )
    );

    setActivity(
      isLeadReview
        ? `Lead review moved to ${updatedStatus}.`
        : `Task moved to ${updatedStatus}.`
    );
  } catch (error) {
    setActivity(
      error instanceof Error
        ? error.message
        : "Could not update the workflow."
    );
  }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <header className="flex flex-col justify-between gap-5 border-b border-slate-800 pb-7 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-violet-400">
              DIGINN · AI WORKSPACE
            </p>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl">
              AI Employee Command Centre
            </h1>
            <p className="mt-2 text-slate-400">
              Discover experiences. Generate leads. Coordinate onboarding.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-800 bg-emerald-950/60 px-4 py-3">
            <p className="text-xs uppercase tracking-wider text-emerald-400">
              Prototype mode
            </p>
            <p className="mt-1 font-semibold">Local demo · No paid AI API</p>
          </div>
        </header>

        <nav className="my-6 flex flex-wrap gap-2">
          {["Overview", "Marketing", "Onboarding", "Operations"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab
                  ? "bg-violet-600 text-white"
                  : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "AI Employees", value: "3", detail: "Defined roles" },
            { label: "Tasks", value: String(tasks.length), detail: "In demo queue" },
            { label: "Completed", value: String(completed), detail: "Marked by user" },
            { label: "External messages", value: "0", detail: "Nothing sent" },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">{metric.label}</p>
              <p className="mt-2 text-3xl font-bold">{metric.value}</p>
              <p className="mt-1 text-xs text-slate-500">{metric.detail}</p>
            </div>
          ))}
        </section>

        {(activeTab === "Overview" || activeTab === "Operations") && (
          <section className="mt-8">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Employee team</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Each role has a defined responsibility and handoff.
                </p>
              </div>
              <span className="text-xs text-slate-500">
                Sample workflow · No live integrations
              </span>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              {agents.map((agent) => (
                <article
                  key={agent.name}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-lg font-bold"
                      style={{
                        backgroundColor: `${agent.color}22`,
                        color: agent.color,
                      }}
                    >
                      {agent.name.charAt(0)}
                    </div>
                    <span className="rounded-full border border-emerald-800 px-3 py-1 text-xs text-emerald-400">
                      {agent.status}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{agent.name}</h3>
                  <p className="text-sm text-slate-400">{agent.role}</p>
                  <ul className="mt-4 space-y-3 text-sm text-slate-300">
                    {agent.tasks.map((task) => (
                      <li key={task} className="flex gap-2">
                        <span style={{ color: agent.color }}>●</span>
                        {task}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}

        {(activeTab === "Overview" || activeTab === "Marketing") && (
          <section className="mt-8 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-violet-400">
                Employee 01
              </p>
              <h2 className="mt-2 text-xl font-bold">Marketing Agent</h2>
              <p className="mt-2 text-sm text-slate-400">
                Create campaign drafts for customers or experience partners.
              </p>
              <label className="mt-5 block text-sm text-slate-300">
                Target audience
              </label>
              <select
                value={campaignType}
                onChange={(event) => setCampaignType(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
              >
                <option>Customers</option>
                <option>Partners</option>
              </select>
              <label className="mt-4 block text-sm text-slate-300">
                Experience category
              </label>
              <select
                value={campaignCategory}
                onChange={(event) => setCampaignCategory(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
              >
                <option>All experiences</option>
                <option>Restaurants</option>
                <option>Theatre</option>
                <option>Adventure activities</option>
                <option>Sports</option>
                <option>Festivals & music</option>
              </select>
              <button
                onClick={prepareCampaign}
                className="mt-5 rounded-lg bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-500"
              >
                Prepare campaign draft
              </button>
              {campaign && (
                <pre className="mt-5 whitespace-pre-wrap rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm leading-6 text-slate-300">
                  {campaign}
                </pre>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
                Lead funnel
              </p>
              <h2 className="mt-2 text-xl font-bold">From discovery to onboarding</h2>
              <div className="mt-5 space-y-3">
                {[
                  ["01", "Discover", "Marketing identifies a potential lead."],
                  ["02", "Qualify", "Onboarding collects the required details."],
                  ["03", "Review", "A human reviews the information and next action."],
                  ["04", "Handoff", "Operations tracks the task to completion."],
                ].map(([number, title, description]) => (
                  <div
                    key={number}
                    className="flex gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4"
                  >
                    <span className="font-mono text-sky-400">{number}</span>
                    <div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-1 text-sm text-slate-400">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {(activeTab === "Overview" || activeTab === "Onboarding") && (
          <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Employee 02
            </p>
            <h2 className="mt-2 text-xl font-bold">
              Onboarding & Reservations Agent
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Add a sample lead to the local task queue. This does not contact anyone.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div>
                <label className="text-sm text-slate-300">Business or lead name</label>
                <input
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="e.g. Riga Adventure Centre"
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">Category</label>
                <select
                  value={businessType}
                  onChange={(event) => setBusinessType(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
                >
                  <option>Restaurants</option>
                  <option>Theatre</option>
                  <option>Adventure</option>
                  <option>Sports</option>
                  <option>Festivals</option>
                  <option>Music festivals</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-300">Email (optional)</label>
                <input
                  type="email"
                  value={leadEmail}
                  onChange={(event) => setLeadEmail(event.target.value)}
                  placeholder="partner@example.com"
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
                />
              </div>
            </div>
            <button
              onClick={addLead}
              className="mt-5 rounded-lg bg-sky-600 px-5 py-3 font-semibold hover:bg-sky-500"
            >
              Add lead to demo queue
            </button>
            <p className="mt-3 text-xs text-slate-500">
              Email is not sent or saved to a server. All changes are temporary.
            </p>
          </section>
        )}

        {(activeTab === "Overview" || activeTab === "Operations") && (
          <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                  Employee 03
                </p>
                <h2 className="mt-2 text-xl font-bold">Operations task queue</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Mark tasks complete to demonstrate the workflow.
                </p>
              </div>

<div className="mt-4 space-y-3">
  <h3 className="text-sm font-semibold text-white">
    Saved workflow records
  </h3>

  {workflowLoading ? (
    <p className="text-sm text-slate-400">Loading records...</p>
  ) : workflowItems.length === 0 ? (
    <p className="text-sm text-slate-400">
      No saved workflow records yet.
    </p>
  ) : (
    workflowItems.map((item) => (
      <div
        key={item.id}
        className="rounded-lg border border-slate-700 bg-slate-900 p-3"
      >
        <p className="font-medium text-white">{item.title}</p>
        <p className="mt-1 text-xs text-slate-400">
          {item.type} · {item.category} · {item.owner}
        </p>
        <p className="mt-2 text-sm text-emerald-400">
          Status: {item.status}
        </p>
      </div>
    ))
  )}
</div>

                        <div className="flex flex-wrap gap-2">
                <button
                  onClick={runOperationsCoordinator}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold hover:bg-emerald-500"
                >
                  Run Operations AI
                </button>
                <button
                  onClick={addTask}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold hover:bg-slate-800"
                >
                  + Add sample task
                </button>
              </div>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-700 text-slate-400">
                  <tr>
                    <th className="px-3 py-3">Task</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Assigned employee</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id} className="border-b border-slate-800">
                      <td className="px-3 py-4 font-medium">{task.title}</td>
                      <td className="px-3 py-4 text-slate-400">{task.category}</td>
                      <td className="px-3 py-4 text-slate-400">{task.owner}</td>
                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            task.status === "Completed"
                              ? "bg-emerald-950 text-emerald-400"
                              : "bg-amber-950 text-amber-400"
                          }`}
                        >
                          {task.status}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <button
                          onClick={() => toggleTask(task.id)}
                          className="whitespace-nowrap text-violet-400 hover:text-violet-300"
                        >
                          {task.status === "Pending"
  ? "Start Review"
  : task.status === "In Review"
    ? "Approve"
    : task.status === "Approved"
      ? "Complete"
      : "Reopen"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

                <footer className="mt-8 border-t border-slate-800 pt-6">
          <h2 className="font-semibold">Latest activity</h2>
          <p className="mt-1 text-sm text-slate-400">{activity}</p>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            Academic prototype: Marketing and Onboarding agents use a locally
            running Qwen AI model through Ollama. AI-generated outputs require
            human review. This prototype uses temporary UI state and does not
            contact leads, send emails, make bookings, or persist tasks to a database.
          </p>
        </footer>
      </div>
    </main>
  );
}