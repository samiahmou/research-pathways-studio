# Research Pathways Studio

An Earth system science discovery and proposal workspace for STEM researchers, mentors, principal investigators and co-investigators. Built by Samiah Moustafa, Ph.D. The Studio connects a funding lead to a research question, a potential collaborator, the evidence and a decision the team can revisit.

## Run locally

Use Node.js 22 or later. The project has no third-party runtime dependencies.

```sh
git clone https://github.com/samiahmou/research-pathways-studio.git
cd research-pathways-studio
npm run dev
```

Open [the local Studio](http://127.0.0.1:4173/). To build the Worker module separately, run `npm run build`. The output is `dist/server/index.js`. The local server serves the interface and the search APIs together. Live searches require an internet connection.

## Try a research decision

1. Search for **wildfire smoke** in the discovery desk. Compare the costs a research grant can cover with the cloud credits an industry sponsor offers. Save a lead to the proposal shortlist.
2. In **Papers & people**, search journal records, follow a DOI and look for an author with a missing skill. An authorship match gives the team a reason to start a conversation. Verify the person's contribution and availability.
3. In **Hypothesis lab**, open the two-paper wildfire example. Ask whether plume height improves surface smoke estimates on a held-out fire. Record a competing explanation and the result that would change your mind.
4. Compare paired predictions using the labeled synthetic data or your own held-out observations. Move the evidence and hypothesis into the proposal brief, then use a PI or co-PI mentorship exercise to critique the plan.

## What’s included

| Feature | How it works |
| --- | --- |
| Funding discovery | Keyword search of posted and forecast U.S. federal notices through Grants.gov, plus a dated, reviewed index of public, private, nonprofit and philanthropic programs. Original sponsor notices govern eligibility and deadlines. |
| Literature and collaborators | Crossref journal-article records, DOI links, an evidence ledger, and author search on Google Scholar and LinkedIn. The researcher checks the full paper and its peer-review status. |
| Proposal and mentorship | Twelve proposal stages, eight lessons, a funding decision case, a copilot with five coaching lenses, and an exportable human decision log. On-device AI requires compatible browser support. A prompt handoff is also available. |
| Funding email alerts | Researchers preview a personalized digest or install a weekly Google Apps Script in their own Google account. Each researcher controls installation, delivery and cancellation. |
| Team messaging | An opt-in directory and individual inboxes for an authenticated deployment. Local discovery and proposal workflows work without a member account. |

## Workspaces and deployment

Research notes live in the open tab. Use **Save workspace** to export a file and **Import workspace** to resume. Funding and journal searches send the submitted keywords to the relevant public service. Users decide whether to send an external inquiry or share an AI prompt.

The hosted member directory requires an R2-compatible `BUCKET` binding and a trusted authentication gateway that strips any client-supplied `oai-authenticated-user-id` and sets a verified visitor ID. Enable `TRUST_PLATFORM_IDENTITY=true` only behind that gateway, with direct access to the Worker blocked. On a standalone deployment, leave this setting unset. Member profiles and messages are created in the deployment's storage.

The source includes public program descriptions, published-paper references and illustrative exercises. Research Pathways Studio is an independent project informed by the author's research-development work at BAERI.
