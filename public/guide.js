// Original teaching material for the independent STEM workspace.
const sectors = {
  public: {
    label: 'Public / government', reader: 'program officer and merit reviewers',
    fit: 'Find the program objective, eligible applicant type, review criteria and submission route in the current call. Record the amendment date and both internal and sponsor deadlines.',
    story: 'Open with the unresolved scientific question. Show how one aim advances the stated public mission and how the result will be evaluated.',
    decision: 'Would the project still meet the published objective if the highest-risk aim failed? Identify the minimum viable scope and ask the program contact one permitted question about fit.',
    source: ['NSF funding opportunities', 'https://www.nsf.gov/funding/opportunities']
  },
  private: {
    label: 'Private / industry', reader: 'technical sponsor and implementation owner',
    fit: 'Identify the sponsor’s technical problem, intended user and pilot decision. Verify who can apply, how results may be published and who can use the data or intellectual property.',
    story: 'Start with a costly or consequential technical decision. Name the baseline, the measurable improvement and the evidence the sponsor would need to adopt the result.',
    decision: 'If the sponsor asks for exclusivity or faster delivery, which parts of the research can the team change? Identify the trade-off and the institutional reviewer for the proposed terms.',
    source: ['Amazon Research Awards', 'https://www.amazon.science/research-awards']
  },
  nonprofit: {
    label: 'Nonprofit / association', reader: 'mission program lead and affected community',
    fit: 'Identify the people the mission serves and the decision they face. Check the specific award’s eligibility, participation expectations and reporting terms with the sponsor.',
    story: 'Lead with a stakeholder-defined need. Explain how research partners shape the question, what they receive and how they will judge whether the work helped.',
    decision: 'If the study meets its scientific target but burdens the people it is intended to serve, what changes? Identify a partner with standing to challenge the plan.',
    source: ['American Heart Association research programs', 'https://professional.heart.org/en/research-programs']
  },
  philanthropy: {
    label: 'Philanthropic / foundation', reader: 'foundation program officer and grant decision makers',
    fit: 'Trace your idea to a stated grantmaking priority. Check whether the foundation accepts open inquiries, letters of intent or invitations, and whether the applicant needs a fiscal sponsor.',
    story: 'Explain why this question deserves philanthropic support now. Connect the proposed work to a plausible change, name the assumption it depends on and describe what others could learn.',
    decision: 'What would the grant make possible that current funding cannot? Define a learning milestone and what you would do if the expected change does not occur.',
    source: ['Simons Foundation funding opportunities', 'https://www.simonsfoundation.org/funding-opportunities/']
  }
};
const roles = {
  pi: {label:'PI / project lead', task:'Set the scientific direction, reconcile scope with resources, assign decision rights and document the choice that the whole project will follow.'},
  copi: {label:'Co-PI / workstream lead', task:'Own a defined contribution. Specify what your workstream will deliver, the inputs it needs, its handoff and which decision must return to the PI.'},
  member: {label:'Researcher / trainee / contributor', task:'Take ownership of a bounded question or analysis. Name the feedback and authority you need from a mentor, PI or partner before committing the team.'},
  mentor: {label:'Mentor / research development', task:'Ask for the researcher’s reasoning first. Identify one assumption to challenge, connect them with the right reviewer and leave the decision with its owner.'}
};
const lenses = {
  logic:{label:'Logic',question:'Which link in the argument could break?',instruction:'Map problem → gap → question → method → evidence → outcome. Identify one unsupported link, quote the relevant wording and propose a test or a narrower claim.'},
  reasoning:{label:'Scientific reasoning',question:'What else could explain the result?',instruction:'State the claim and its evidence. Give a plausible rival explanation or counterexample, then identify the observation, proof obligation or comparison that could distinguish them. Name an uncertainty that remains.'},
  decision:{label:'Decision-making',question:'What would make you choose differently?',instruction:'Compare pursue, narrow, partner and defer using fit, feasibility and opportunity cost. Identify a reversible next step, a decision owner and the evidence threshold that would change the decision.'},
  story:{label:'Storytelling',question:'What should this reader remember tomorrow?',instruction:'Give a two-sentence opening for this specific reader using only the supplied facts. Identify a high-stakes question, the gap, the contribution and the evidence behind it. Mark missing support explicitly. Ask which claim the researcher can defend.'},
  leadership:{label:'PI and co-PI leadership',question:'Who owns the decision and the handoff?',instruction:'Play through one disagreement about scope, credit, resources or timing. Distinguish authority held by the PI from the co-PI’s workstream ownership. Suggest a conversation opener, a handoff and an escalation trigger. Ask for the researcher’s decision.'}
};
const stages = [
  {id:'find',title:'Funding finder',group:'Find & decide',product:'Opportunity shortlist',task:'Look for two plausible routes. Record each call or relationship, its source and why it might support this project.',question:'Which sponsor has a reason to fund this question now?',fields:[['Search criteria','Topic, location, applicant type, award size and timing'],['Shortlist rationale','Candidate routes, alternatives and next source to check']]},
  {id:'verify',title:'Opportunity intelligence',group:'Find & decide',product:'Verified opportunity brief',task:'Read the current call or sponsor guidance. Trace each material requirement to a passage, page or program contact.',question:'Which unverified condition could make the application ineligible?',fields:[['Eligibility and route','Applicant type, prime or partner role, restrictions and evidence'],['Requirements and dates','Criterion, exact passage, internal deadline, sponsor deadline and time zone'],['Verification record','Source version, person who checked it, date and open questions']]},
  {id:'decide',title:'Go / no-go decision',group:'Find & decide',product:'Pursuit decision',task:'Compare the most promising opportunity with a smaller scope, a partner-led bid and deferral. Record the team’s choice.',question:'What fact would reverse your decision?',fields:[['Evidence for and against pursuit','Fit, team capacity, budget, timing and opportunity cost'],['Decision and condition for reversal','Pursue, partner, defer or decline. Explain why.'],['Accountability','Decision owner, next action and review date']]},
  {id:'learn',title:'PI readiness & mentorship',group:'Build & lead',product:'Mentorship agreement',task:'Choose a proposal skill to practice and agree on one artifact, one feedback question and a check-in with a mentor or peer.',question:'What can the researcher do independently after feedback?',fields:[['Learning goal','Skill, starting point and artifact to improve'],['Mentor agreement','Who, feedback scope, cadence, credit and next meeting']]},
  {id:'build',title:'Proposal architect',group:'Build & lead',product:'Aims and narrative outline',task:'Map each review criterion to an aim, method, deliverable and section owner. Build the short concept in the research brief.',question:'Could a reviewer explain the contribution after reading the first paragraph?',fields:[['Aim-to-method map','Aim, approach, baseline or proof strategy, uncertainty and milestone'],['Narrative outline','Reviewer criterion, section, evidence and owner']]},
  {id:'team',title:'Team & collaborator match',group:'Build & lead',product:'Capability and responsibility map',task:'Map the required expertise to evidence of capacity. Track missing roles, dependent tasks, consent and a concrete outreach request.',question:'Which deliverable has no confirmed owner or backup?',fields:[['Capability match','Needed skill → person or role → relevant publication or work → availability'],['Roles and handoffs','PI decision rights, co-PI deliverables, partner commitments, credit and dependencies'],['Funder or partner outreach','One-sentence idea, fit question, permitted route and follow-up date']]},
  {id:'evidence',title:'Evidence library',group:'Build & lead',product:'Claim-to-source ledger',task:'Index important claims and the passages or results that support them. Record uncertainty and the human verification decision.',question:'Where does an inference first become a statement of fact?',fields:[['Claim and provenance','Claim, primary source or dataset, location and relevant passage'],['Limitations and review','Alternative explanation, verifier, date and retain / revise / reject decision']]},
  {id:'critique',title:'AI & peer red team',group:'Review & submit',product:'Mock panel and revision log',task:'Have a subject specialist, a cross-disciplinary reader and a feasibility reviewer independently challenge the draft against the actual criteria.',question:'Which objection would change the design rather than just the wording?',fields:[['Reviewer matrix','Criterion, panel perspective, quoted evidence, strength and concern'],['Revision decision','Prioritized objection, response, owner, due date and remaining uncertainty']]},
  {id:'support',title:'Research development support',group:'Review & submit',product:'Review request and response',task:'Request a bounded fit or narrative review from a research office, mentor or peer. Agree on an internal review deadline.',question:'What single question can this reviewer settle?',fields:[['Review request','Reviewer role, artifact, question and requested return date'],['Response and follow-up','Feedback, accepted revisions and unresolved decisions']]},
  {id:'admin',title:'Budget & sponsored programs',group:'Review & submit',product:'Costed work plan and routing record',task:'Reconcile the narrative with staff effort, costs, timeline and partner agreements. Identify the office or authorized person who can review each term.',question:'If the budget fell by a fifth, which deliverable would change first?',fields:[['Budget logic','Task, owner, effort, resource, cost basis, milestone and dependency'],['Approvals and terms','Cost rules, data/IP and publishing terms, partner documentation, reviewer and status']]},
  {id:'submit',title:'Submission & stewardship',group:'Review & submit',product:'Submission and 90-day record',task:'Confirm the final version, attachments and authorized submission route. Record the receipt after submission and name the owner of the first milestone.',question:'Who knows which version was submitted and what the team committed to?',fields:[['Submission record','Internal and sponsor deadlines, authorized submitter, version, checklist and receipt'],['First 90 days','30-, 60- and 90-day milestones, PI and co-PI owners, reporting cadence and risks']]},
  {id:'revise',title:'Outcome & resubmission',group:'Review & submit',product:'Resubmission or learning memo',task:'Log the outcome, separate fixable weaknesses from poor fit and select a revision, a new route or closure.',question:'Which lesson will change the next pursuit decision?',fields:[['Outcome and feedback','Award, decline, withdrawal or pending. Include feedback and date.'],['Next-cycle decision','Resubmit, redirect or close. Evidence, revision owner, next sponsor or review date']]}
];
const modules = [
  {title:'Find a fundable question',week:1,stage:'find',lesson:'A research question becomes a funding candidate when you can name both the unknown and a sponsor who cares about resolving it. A shared keyword is only a starting point.',exercise:'Compare two funding routes for your idea. Quote a priority from each, identify an eligibility uncertainty, then write a one-paragraph recommendation.',mentor:'Have the learner defend the weaker fit. Ask which new evidence would change their preference.',product:'Opportunity shortlist and one-page concept',criterion:'The recommendation cites an actual sponsor priority and names one unresolved condition.',pi:'Decide whether the team should spend time developing the bid.',copi:'Identify the contribution your workstream could own under each route.'},
  {title:'Build the scientific argument',week:1,stage:'evidence',lesson:'A strong plan makes the reasoning inspectable. Put the gap, claim, method and expected observation on separate lines so a reader can test each connection.',exercise:'Draw a claim-to-evidence chain. Add one serious rival explanation, counterexample or alternative design, and a comparison that could separate the two.',mentor:'Point to the weakest link. Ask what the researcher would write if the expected result never appeared.',product:'Evidence ledger and falsification test',criterion:'One pivotal claim has traceable support, a limitation and a way to challenge it.',pi:'Set the standard of evidence for the proposal’s central claim.',copi:'State what your analysis can establish and where its interpretation stops.'},
  {title:'Write for a particular reviewer',week:2,stage:'build',lesson:'A reviewer needs to retell your argument to someone outside your field. Introduce the decision or uncertainty first, then show how your research would change it.',exercise:'Write a 120-word opening for your selected sponsor. Ask a reader to state the gap, contribution and beneficiary from memory. Revise the least clear sentence.',mentor:'Read once, close the draft and paraphrase the proposal. Compare your retelling with the author’s intent.',product:'Reviewer-facing opening and revision',criterion:'A reader can identify the question, approach and significance without specialist shorthand.',pi:'Connect all aims to a single defensible contribution.',copi:'Make the dependency between your aim and the project’s overall claim clear.'},
  {title:'Run a mock funding panel',week:2,stage:'critique',lesson:'A review comment matters when it is tied to a criterion and could influence a decision. Panel disagreement can reveal ambiguities the writing team missed.',exercise:'Assign scientific, cross-disciplinary and feasibility readers to a short excerpt. Each quotes one strength and concern against a criterion. Agree on the most consequential revision.',mentor:'Chair the discussion. Ask each reviewer to identify what evidence would resolve their concern.',product:'Criterion-by-criterion panel notes and revision log',criterion:'At least one revision directly answers a documented reviewer concern.',pi:'Choose the revision that most changes confidence in the whole proposal.',copi:'Specify the method or deliverable change your team can actually make.'},
  {title:'Build a team with clear handoffs',week:3,stage:'team',lesson:'Expertise and availability are different questions. Each deliverable needs a responsible person, an input they can rely on and a recipient who can use the result.',exercise:'Map three deliverables to a role, capability, dependency and handoff. Draft an invitation for one open role, including effort and space to decline.',mentor:'Role-play a collaborator who has half the expected capacity. Ask how the team will adapt scope and credit.',product:'Capability map and team compact',criterion:'Every critical handoff has an owner, recipient and confirmation step.',pi:'Resolve overlapping authority and protect fair credit.',copi:'Negotiate the interface between your contribution and another workstream.'},
  {title:'Lead a funder conversation',week:3,stage:'support',lesson:'A good fit conversation resolves a specific uncertainty. The sponsor’s stated contact route determines whether outreach is appropriate.',exercise:'Check the sponsor’s contact guidance. Draft a five-sentence inquiry or, for a closed route, an internal briefing. End with one answerable question about scope.',mentor:'Play the program contact or internal sponsor. Answer only what the written guidance supports.',product:'Outreach draft and decision note',criterion:'The question is specific, appropriate to the route and tied to a real pursuit decision.',pi:'Decide who speaks for the team and what they may commit to.',copi:'Prepare the technical clarification and return any commitments to the lead.'},
  {title:'Budget for delivery',week:4,stage:'admin',lesson:'Every promised output consumes time, effort or infrastructure. A budget becomes a leadership tool when it makes those dependencies visible.',exercise:'Cost one work package from effort and resources. Simulate a 20% reduction. Propose one scope change and one milestone the team will protect.',mentor:'Play the budget reviewer. Challenge one estimate and ask who has authority to approve the trade-off.',product:'Budget rationale and scope decision',criterion:'The revised scope, effort and milestone still describe the same achievable project.',pi:'Reconcile the whole budget and take the scenario to the authorized reviewer.',copi:'Quantify the effect on your workstream and any downstream handoff.'},
  {title:'Lead the first 90 days and learn',week:4,stage:'revise',lesson:'Submission is a useful point to decide how the team will act on either outcome. A funded project needs early milestones. A declined proposal needs an explicit learning decision.',exercise:'Draft 30-, 60- and 90-day milestones. Then simulate a decline and write a decision memo choosing resubmission, a new sponsor or closure.',mentor:'Ask the researcher to lead a five-minute decision meeting. Debrief how they handled dissent, uncertainty and accountability.',product:'90-day leadership plan and resubmission memo',criterion:'Each milestone and next-cycle decision has an owner, evidence trigger and review date.',pi:'Own the decision, communicate it and establish the review cadence.',copi:'Own a milestone, escalation trigger and cross-team reporting agreement.'}
];

// Fictional source updates for independent judgment practice.
const caseChoices = ['Pursue three schools','Narrow to one school','Partner to fill the gap','Defer pending evidence','Decline this round'];
const caseUpdates = {
  capacity: {
    label:'A partner confirms one site',source:'Written update from the facilities director',
    evidence:'“One school can give you access this term. Our two other schools cannot take on installation or maintenance.”',
    suggestion:'“Retain the three-school scope and describe the district’s interest as partner support.”',
    reading:'I would offer a one-school feasibility pilot if that school also identifies a staff decision the data could inform. The director has confirmed access to one site. The co-PI can resource one. A three-school comparison would assign work to people who have declined it.',
    dissent:'Deferring is also defensible if the central research question actually requires between-school variation. A smaller project answers a different question.',
    trigger:'I would reopen the comparison when two additional sites confirm access, and the co-PI verifies installation and calibration capacity for all three.'
  },
  methods: {
    label:'The instruments disagree',source:'Calibration check from the methods co-PI',
    evidence:'“Two sensors placed together differ by more than the temperature contrast we planned to compare. We do not yet know whether the issue is stable or correctable.”',
    suggestion:'“Average the measurements and proceed. More readings will compensate for sensor differences.”',
    reading:'I would pause the temperature comparison and ask the methods lead to run a paired calibration check. More readings can reduce random noise while leaving a systematic offset intact. The initial check does not establish which explanation fits.',
    dissent:'A scoped methods pilot is defensible if the funder accepts instrument validation as an outcome and the school still finds that work useful.',
    trigger:'I would restore the comparison when an independent check puts measurement uncertainty below the smallest meaningful contrast and the sites confirm capacity.'
  },
  resources: {
    label:'The team gains support',source:'Joint update from the co-PI and district',
    evidence:'“All three schools have named facilities leads. A separate award covers staff time and equipment at the two additional sites.” No school has yet described how it would use the results.',
    suggestion:'“The capacity gap is closed. Say the pilot will improve cooling decisions at all three schools.”',
    reading:'I would reopen the three-school option. The new commitments address the original capacity gap. They do not establish that a temperature map will inform a cooling decision. I would ask each lead which decision is still open and on what timetable.',
    dissent:'A team could prepare the three-site design now while making submission conditional on the schools’ answers. State who bears the preparation cost if that assumption fails.',
    trigger:'I would commit to three sites when each school identifies a usable decision window and the PI checks the promised deliverables against the budget and partner agreements.'
  }
};
const pilotWorksheet = `# Does the Studio improve a research decision?
Proposed pilot worksheet. Complete before reviewing results.

## Select the comparison
Use two comparable, permissioned cases with a real decision, an ambiguous statement, a consequential unknown and more than one defensible action. Include a case where deferral or a narrower scope is reasonable. Prepare a source key and justify any differences in difficulty.
Recruit a mix of emerging PIs, co-PIs and mentors. Record experience, ordinary tools and the task. Alternate which case uses the Studio and which condition comes first. Have reviewers evaluate anonymized decision memos without knowing how they were produced.

## Rate each memo
For each criterion, mark 0 (absent), 1 (present but vague) or 2 (specific enough for a second person to check). Quote a passage supporting each rating. A high-confidence or pursue decision receives no special credit.
- Evidence: Can the reviewer trace the decisive claim to the supplied material?
- Uncertainty: Does the memo separate a known fact, an inference and a consequential unknown?
- Alternatives: Does it consider a plausible rival explanation or another course of action?
- Delivery: Does it identify who must agree, who bears the cost and who owns the next check?
- Revisability: Does it name an observable condition that would change the decision?
Reviewers record disagreement and the disputed evidence before discussing a score. Keep the criterion-level results.

## Record burden and failure modes
Condition | Case | Active researcher minutes | Mentor minutes | Verification and correction minutes | Unsupported or invented commitments | Reviewer could reconstruct the call? | Notes
Use distinct time categories to avoid double-counting. Record setup separately. Capture cases where the tool added work or encouraged an unjustified commitment.

## Test transfer
One week later, give a different short case without the Studio or mentor. Ask for a decision, evidence, unresolved assumption and reversal condition. Use the same rubric. Collect the learner’s explanation in their own words.

## Decide whether to adopt
Before the pilot, write down acceptable reviewer time, minimum worthwhile improvement and any errors that would require a redesign. Compare matched cases and report the range, exceptions and review burden. Ask who would actually use the workflow again and at which decision point. A small pilot can inform the next test. Award rates require separate, longer-term evidence.
`;
