# Team contracts

Every agent on this team uses these shapes. The ship gate hook (`.claude/hooks/ship-gate.mjs`)
reads the checklist, so its shape is fixed.

## Checklist: `.claude/team/checklist.md`

One checklist for the story in progress. When the story ships, the PO moves the whole file to
`.claude/team/done/<story id>-checklist.md`, and the next story gets a new checklist. Until
then the gate blocks every ship step, on purpose.

```markdown
---
story: <backlog id and title>
allowed-out: <optional, comma-separated: exact values the task asks to send out, such as an email address>
---
# Checklist

- C01 · "<requirement, word for word from the request>" · source: <request, issue or file:line> · check: <command or how> · by: reviewer | tester · status: open · evidence: -
- C02 · …
```

- One line per requirement in the request, plus the project rules and earlier lessons
  (`decisions.md`) that apply to it.
- `status` is `open`, `pass` or `fail`. Only the agent named in `by` sets `pass`, and only
  with evidence: a command and its output, or a file:line. The lead never sets `pass`.
- **Evidence rules.** A passing check must meet the rule for its kind of line:
  - **Values.** A count, a date or a field read from a source comes from a saved script the
    tester can rerun, and the evidence names where in the source it comes from. A shape
    check proves the shape, not the value: a made-up value passes it too.
  - **Actions.** After an action, the evidence is a separate read of the resulting state.
    A 200 status or a green health check is not proof that the action worked.
  - **Model-driven results.** When a result depends on a model, the line passes only after
    at least 3 runs that agree. One good run proves little.
- The lead may add lines. Nobody deletes a line. A line that no longer applies becomes
  `status: pass · evidence: not applicable, because <reason>`, and the reviewer must agree.
- The ship gate also scans the outgoing text for email addresses, phone numbers, local paths,
  API keys and the user's full name. It blocks the step and never prints what it found.
  `allowed-out` lets through only values the task asks for, and the user's own data goes
  there only with the user's yes for that one step.

## Handoff: `.claude/team/handoffs/tNN-<role>.md`

```markdown
---
id: tNN
to: developer | reviewer | tester | designer | content-writer | source-worker
status: open | waiting | done | failed
covers: [C01, C03]
---
## Task
<everything the agent needs: it does not see the chat or other handoffs unless named here>

## Inputs
Inputs index: .claude/team/inputs.md (read it first)
<paths to read; secrets as paths only, never values>

## Expected result
<what to return, in what shape, and when to stop>

## Result
<written by the agent>

## Question
<only when status is waiting: the one thing the agent needs before it can go on>
```

- **Self-contained.** The task holds every fact the agent needs. Agents share files, not
  conversations.
- **Ask back, don't guess.** When a fact is missing, the agent sets `status: waiting`, writes
  the question, saves any state it needs to go on, and stops. The lead answers in the same
  file and resumes the same agent.
- **No status means failed.** If an agent returns and its handoff still says `open`, the
  lead treats it as `failed` and runs it again once, with the same handoff.
- **Point to the sources.** The handoff names the request, the files and any earlier
  decision that applies.
- **Fresh eyes.** Reviewer and tester get the request and the checklist, not the developer's
  report, so they check against the source instead of confirming a summary.
- **One writer per file.** An agent writes only its own handoff file and the files its task
  names. Reviewer and tester never edit the developer's files.

## Log: `.claude/team/log.md`

The log outlives the conversation. A new session reads it first, and the final report is
built from it.

```markdown
## 2026-12-05 09:14 UTC · <what happened, in a few words>
<entry>
```

- **Start it before the first outside request.**
- **Every outside request and reply, exactly as sent and received:** method, URL, body and
  the reply. Plus page reads, tool calls and decisions that changed the work.
- **Team work by handoff id:** `t03 tester: 2 fail`, so the story can be followed from
  request to ship.
- **Mask secrets:** tokens, keys and receipts appear as `…<last 4>`. A secret's full value
  never goes in the log. If it must be kept, it goes in a file only the user can read
  (`chmod 600`), and the log names that file.
- **Ship step:** the exact request and reply. If it is refused, quote the line that matters
  and say what will change.

## Backlog and decisions

- `.claude/team/backlog.md`: one block per story.

  ```markdown
  ## B01 · <story title> · status: open | in progress | done
  Goal: <one sentence>
  - [ ] t01 developer: <task>
  - [ ] t02 reviewer + t03 tester: check C01–C05 · needs t01
  ```
- `.claude/team/decisions.md`: one line per decision, with its date and a one-line reason.
  After a refusal or a failed round, add what it taught, so the next checklist includes it.
