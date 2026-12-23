import { Inngest } from "inngest";
import { serve } from "inngest/cloudflare";

export interface WorkflowEnv {
  INNGEST_EVENT_KEY?: string;
  INNGEST_SIGNING_KEY?: string;
  PAGES_DEPLOY_HOOK_URL?: string;
  TURNSTILE_SECRET?: string;
}

export function inngestHandler(env: WorkflowEnv) {
  const client = new Inngest({
    id: "rattihy",
    eventKey: env.INNGEST_EVENT_KEY,
    signingKey: env.INNGEST_SIGNING_KEY,
  });
  const rebuildWeb = client.createFunction(
    {
      id: "gig-published-rebuild-web",
      triggers: [{ event: "site/changed" }, { event: "gig/published" }],
      // Coalesce bursts of edits into one Pages rebuild.
      debounce: { period: "60s" },
    },
    async ({ step }) => {
      if (!env.PAGES_DEPLOY_HOOK_URL) return { skipped: "no deploy hook set" };
      await step.run("rebuild-web", async () => {
        const r = await fetch(env.PAGES_DEPLOY_HOOK_URL!, { method: "POST" });
        if (!r.ok) throw new Error(`deploy hook failed: ${r.status}`);
        return { status: r.status };
      });
      return { rebuilt: true };
    },
  );
  return serve({ client, functions: [rebuildWeb] });
}
