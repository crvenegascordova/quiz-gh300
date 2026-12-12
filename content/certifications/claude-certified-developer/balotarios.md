# Balotario 1

Cuestionario de práctica: Claude Certified Developer - Test 1
Preguntas en inglés con clave de respuestas
Preguntas

Pregunta 1
A team is building a document processing pipeline where each stage is known in advance (extract text, classify document, then summarize it). Each stage feeds the next with no branching. Which design should they use?
A. A prompt chaining workflow with fixed sequential steps
B. An autonomous agent that decides which step to run next
C. A routing workflow that classifies input and dispatches to specialized prompts
D. An orchestrator-workers pattern that fans out subtasks in parallel

Respuesta correcta: A

Explicación
The chain extract, classify, summarize has fixed, known stages with no branching, which is exactly what prompt chaining is for: each LLM call handles one subtask and its output feeds the next, optionally with programmatic gates between steps. This gives predictable behavior, easy debugging and lower latency/cost than open-ended designs, trading latency for accuracy by keeping each call simple. An autonomous agent (B) adds cost, latency and unpredictability for a path that never varies. Routing (C) is for classifying input into distinct handling paths, but here every document takes the same path. Orchestrator-workers (D) is for subtasks that cannot be predicted in advance, and the stages here are sequentially dependent so they cannot be fanned out in parallel.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 2
Which characteristics distinguish an agent from a workflow in Anthropic's agentic systems taxonomy? (Select all that apply)
A. The agent directs its own process and decides which tools to use
B. The agent operates in a loop that continues until a stopping condition is met
C. The agent always uses a larger model than a workflow does
D. The agent's code path is fixed at design time by the developer
E. The agent gains ground truth from the environment (tool results) at each step

Respuesta correcta: A, B y E

Explicación
Anthropic defines workflows as systems where LLMs and tools are orchestrated through predefined code paths, whereas agents are systems where the LLM dynamically directs its own process and tool usage. Hence A is right, and B and E describe how this works in practice: the agent loops (act, observe environment feedback, decide) until it finishes or hits a stopping condition, using tool results as feedback at each step. C is wrong because model size is independent of the pattern; workflows and agents can use any model, and agents often use smaller models for sub-steps. D describes a workflow, not an agent, since a fixed code path decided at design time is precisely what defines a workflow.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 3
An agent occasionally enters a loop where it calls the same search tool with nearly identical arguments dozens of times without progressing. Which control most directly prevents run-away cost?
A. Increase the temperature so the agent varies its queries
B. Enforce a maximum iteration limit on the agent loop with a defined termination path
C. Switch to a larger model with a bigger context window
D. Remove the search tool from the agent's tool set

Respuesta correcta: B

Explicación
A runaway loop is a control problem, so the most direct fix is a deterministic guardrail outside the model: a maximum iteration count or token/cost budget, plus a defined termination path (return partial results, escalate to a human). This bounds worst-case cost regardless of model behavior. Raising temperature (A) adds randomness but does not guarantee the agent stops or progresses. A larger model (C) may reduce the chance of looping but gives no hard bound and costs more per call. Removing the search tool (D) cripples the agent's capability and does not address the missing stopping condition, so another tool could loop the same way.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 4
A support system must handle billing questions, technical troubleshooting, and refund requests, each requiring different instructions and tools. Which workflow pattern fits best?
A. Routing
B. Prompt chaining
C. Evaluator-optimizer
D. Parallelization with voting

Respuesta correcta: A

Explicación
Routing classifies an input and sends it to a specialized downstream prompt, tools and possibly model. Billing, troubleshooting and refunds are distinct categories needing different instructions and tools, so separating concerns avoids one bloated prompt that performs worse on each case, and lets simple categories use cheaper models. Prompt chaining (B) is a fixed sequence of dependent steps, not a dispatch by category. Evaluator-optimizer (C) iteratively refines one output against criteria, which is unrelated to category handling. Parallelization with voting (D) runs the same task multiple times for confidence, which would waste cost here.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 5
Which situations justify choosing an autonomous agent over a deterministic workflow? (Select all that apply)
A. The number of steps required cannot be predicted in advance
B. The task requires exploration where later actions depend on earlier findings
C. The task must produce byte-identical output on every run
D. Latency and cost must be tightly bounded and predictable
E. The environment can give the agent reliable feedback on its actions

Respuesta correcta: A, B y E

Explicación
Agents fit open-ended problems where you cannot hardcode the path: the number of steps is unpredictable (A), later actions depend on earlier findings (B), and the environment returns ground truth such as tool results or test output that lets the agent correct itself (E). Those conditions justify the extra latency, cost and risk of compounding errors. Byte-identical output (C) and tightly bounded, predictable latency and cost (D) are the opposite: they favor deterministic workflows, and Anthropic recommends the simplest solution that works. Agents are non-deterministic and their cost scales with however many turns they take.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 6
In the evaluator-optimizer workflow, what role does the second LLM call play?
A. It generates an alternative answer that is merged with the first
B. It provides critique against explicit criteria so the generator can revise
C. It compresses the first response to fit the context window
D. It selects which tool the generator should call next

Respuesta correcta: B

Explicación
In evaluator-optimizer, one LLM call generates a response and another evaluates it against explicit criteria, returning feedback that the generator uses to revise, looping until the criteria are met or a limit is hit. It works best when there are clear evaluation criteria and iterative refinement measurably helps, such as translation or code review loops. It is not an ensemble that merges two answers (A), which would be closer to parallelization. It does not compress context (C), which is a context-management task. It does not choose tools (D); tool selection belongs to the generator or agent loop.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 7
What is the main risk of building an agent whose sub-agents each maintain fully independent conversation histories?
A. Sub-agents cannot call tools
B. Findings discovered by one sub-agent are invisible to the others causing duplicated or contradictory work
C. The orchestrator can no longer set a system prompt
D. Token usage necessarily increases compared with a single agent

Respuesta correcta: B

Explicación
Sub-agents with fully isolated histories only see what the orchestrator passes them. A finding in one sub-agent's context is invisible to the others, so they can repeat the same searches or reach conflicting conclusions unless the orchestrator shares or reconciles results. Isolation also has benefits (cleaner contexts, parallelism), so the fix is explicit hand-off of findings, not removing it. A is false because sub-agents can use tools. C is false because the orchestrator controls its own system prompt and each sub-agent's. D is wrong because the issue is not a cost rule: it is a coordination failure, and the 'necessarily' claim is not what defines the risk.

Fuente oficial: [Claude Code docs: Subagents](https://code.claude.com/docs/en/sub-agents)

Pregunta 8
A developer wants an agent to break a large refactor into subtasks that the LLM determines at runtime from the task, delegate them to workers, and combine the results. Which pattern is this?
A. Orchestrator-workers
B. Sectioning parallelization
C. Routing
D. Prompt chaining

Respuesta correcta: A

Explicación
Here the refactor is decomposed into subtasks that are not known beforehand: a central LLM (orchestrator) analyzes the task, dynamically creates subtasks, delegates them to worker LLMs and synthesizes the results. That dynamic decomposition is what separates it from simple parallelization. Sectioning (B) splits work into independent subtasks that are predefined by the developer, not derived from the input. Routing (C) picks one specialized path for an input rather than splitting and recombining. Prompt chaining (D) runs steps sequentially, each dependent on the last, rather than concurrently.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 9
Which HTTP headers can carry the API key when calling the Claude Messages API directly over REST? (Select all that apply)
A. Authorization: Bearer <key>
B. x-api-key:
C. x-claude-token:
D. api-key:

Respuesta correcta: A y B

Explicación
The Claude API accepts the credential in Authorization: Bearer <token> (the primary form, also used for short-lived Workload Identity Federation tokens) and in x-api-key (legacy fallback, still supported) (A and B). Direct REST calls also require anthropic-version and content-type: application/json; the SDKs set these automatically. x-claude-token (C) and api-key (D) are not headers the Claude API recognizes, so such requests would fail with an authentication error (401).

Fuente oficial: [Anthropic Docs: API overview](https://platform.claude.com/docs/en/api/overview)

Pregunta 10
Which fields are required in the request body of a Messages API call? (Select all that apply)
A. model
B. max_tokens
C. messages
D. system
E. temperature

Respuesta correcta: A, B y C

Explicación
The Messages API requires model (which model to run), max_tokens (hard cap on generated tokens) and messages (the conversation turns). Everything else is optional with defaults. system (D) is optional: it only supplies instructions or persona when needed. temperature (E) is optional; note that on Claude 4.7+ and on API version 2026-10-21 and later, sending temperature, top_p or top_k can return a 400. Omitting a required field returns a 400 invalid_request_error.

Fuente oficial: [Anthropic Docs: API versioning](https://platform.claude.com/docs/en/api/versioning)

Pregunta 11
A conversation is built by appending user and assistant messages. What must be true of the roles in the messages array?
A. Roles must alternate between user and assistant and the first message must be user
B. Roles may appear in any order as long as a system role is present
C. The first message must be assistant to prime the response
D. Every message must include a tool_use block

Respuesta correcta: A

Explicación
The messages array contains user and assistant turns that conceptually alternate, and the conversation must begin with a user turn (the API also merges consecutive same-role messages, but the intended model is alternation). The system prompt is a separate top-level parameter, so there is no system role in messages (B is wrong). Starting with an assistant turn (C) is not how a conversation is initiated; assistant content only appears first as a prefill-style final turn on models that support it, not as the first message. Requiring a tool_use block in every message (D) is wrong; tool blocks appear only when tools are used.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 12
Which stop_reason value indicates that the model wants the client to execute a tool and return the result?
A. end_turn
B. max_tokens
C. tool_use
D. stop_sequence

Respuesta correcta: C

Explicación
stop_reason tells you why generation ended. tool_use means Claude emitted one or more tool_use blocks and is waiting for the client to run them and send back tool_result blocks, which is the signal that drives the agent loop. end_turn (A) means Claude finished naturally, so the loop should stop. max_tokens (B) means output was truncated at your limit, not that a tool is requested. stop_sequence (D) means a custom stop string was generated. Treating any of these as a tool request would break the loop.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 13
When returning a tool result to Claude, how must the result be structured?
A. As a user message containing a tool_result content block with a matching tool_use_id
B. As an assistant message containing a tool_result content block
C. As a top-level tool_results array alongside messages
D. As a plain text user message describing the output in prose

Respuesta correcta: A

Explicación
Tool results are sent back in the next user message as a tool_result content block whose tool_use_id matches the id of the tool_use block Claude emitted. This matching lets Claude associate results with calls, especially when several run in parallel. An assistant-role message (B) is wrong because the assistant role is reserved for model output. The API has no top-level tool_results field (C). Plain prose in a user message (D) loses the structured id linkage and is rejected or mishandled when a tool_use is pending, since each tool_use must be answered with a tool_result.

Fuente oficial: [Anthropic Docs: Tool use (function calling)](https://docs.anthropic.com/en/docs/build-with-claude/tool-use)

Pregunta 14
Which HTTP status codes should a Claude API client retry with exponential backoff? (Select all that apply)
A. 429: Too Many Requests
B. 529: Overloaded
C. 500: Internal Server Error
D. 401: Authentication Error
E. 400: Invalid Request Error

Respuesta correcta: A, B y C

Explicación
Retry transient errors: 429 (rate limit, honoring retry-after), 500 (internal error) and 529 (overloaded), using exponential backoff with jitter because they may succeed later. 401 (authentication) and 400 (invalid request) are deterministic client errors: the same request will fail again until you fix the key or payload, so retrying only wastes calls. Backoff also avoids amplifying load on an already stressed service. The official SDKs retry the transient ones automatically by default. A 429 caused by a tier spend cap has no retry-after header and keeps failing, so do not retry it blindly.

Fuente oficial: [Anthropic Docs: Errors](https://platform.claude.com/docs/en/api/errors)

Pregunta 15
What is the primary benefit of streaming responses from the Messages API in a chat application?
A. It reduces the total number of output tokens billed
B. It reduces time to first token, improving perceived responsiveness
C. It guarantees the response will be valid JSON
D. It bypasses rate limits

Respuesta correcta: B

Explicación
Streaming (server-sent events) delivers tokens as they are generated, so the user sees text almost immediately instead of waiting for the full completion; this improves time to first token and perceived responsiveness. It also helps avoid timeouts on long outputs. It does not change token counts or billing (A). It does not guarantee valid JSON (C); partial JSON is even harder to handle mid-stream. It does not bypass rate limits (D), which apply identically to streamed and non-streamed requests.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 16
A production service calls Claude synchronously inside a web request handler and users report timeouts under load. Which change most directly addresses the problem?
A. Increase max_tokens so responses complete faster
B. Move the call to an asynchronous background job and return a job ID the client polls or subscribes to
C. Lower temperature to zero
D. Disable retries on 429 responses

Respuesta correcta: B

Explicación
Timeouts under load happen because the web request is tied to a slow LLM call. Moving the call to a background job (queue plus worker) and returning a job ID that the client polls or receives via webhook/SSE decouples request lifetime from model latency, and lets you control concurrency and rate-limit handling. Increasing max_tokens (A) allows longer outputs and does not make responses faster. Temperature zero (C) has no meaningful effect on latency. Disabling retries on 429 (D) removes resilience and makes failures more likely, not fewer.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 17
Which practices belong in configuration management for a Claude-powered application? (Select all that apply)
A. Store the API key in an environment variable or secret manager, never in source
B. Pin the model identifier in configuration rather than hardcoded across the code base
C. Version prompts alongside code so a given release maps to known prompt text
D. Commit a .env file containing production keys so all developers share configuration
E. Set anthropic-version dynamically to the current date on each request

Respuesta correcta: A, B y C

Explicación
Good configuration management keeps secrets out of source (A: environment variables or a secret manager), pins the exact model identifier in one config place so upgrades are deliberate and testable (B), and versions prompts with code so each release maps to known behavior and can be rolled back (C). Committing a .env with production keys (D) leaks secrets into history and to everyone with repo access. Setting anthropic-version to today's date (E) is wrong because anthropic-version is a pinned API version (for example 2023-06-01 or the latest 2026-10-21), not a value to regenerate per request; pin it deliberately.

Fuente oficial: [Anthropic Docs: API versioning](https://platform.claude.com/docs/en/api/versioning)

Pregunta 18
What does the usage object in a Messages API response report?
A. Wall-clock latency of the request in milliseconds
B. Input tokens and output tokens plus cache creation and cache read token counts when prompt caching is used
C. The remaining quota on your account
D. The number of tool calls made during the request

Respuesta correcta: B

Explicación
The usage object reports token accounting: input_tokens and output_tokens, plus cache_creation_input_tokens and cache_read_input_tokens when prompt caching is used. This is what you use for billing, cost attribution and verifying cache hits. It does not report latency (A), which you measure client-side. It does not report remaining quota (C); that is exposed through rate-limit response headers. It does not count tool calls (D); you derive that from tool_use content blocks.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 19
Which statement about idempotency in a Claude-backed API is correct?
A. Claude API responses are deterministic so retries are inherently idempotent
B. Retrying a request that already triggered a side-effecting tool can duplicate the effect, so the application must add idempotency keys
C. Setting top_p to zero makes requests idempotent
D. The API deduplicates identical request bodies automatically for 24 hours

Respuesta correcta: B

Explicación
LLM calls are not idempotent in a business sense: when a retry follows a request that already caused a side-effecting tool to run (sending an email, charging a card, writing a row), the effect can happen twice. The application must therefore use idempotency keys or check-before-act logic in its tools. A is wrong because outputs are not guaranteed identical even at low temperature. C is wrong because top_p zero does not make requests idempotent and is not a supported guarantee. D is wrong because the API does not deduplicate identical bodies; each request is processed and billed independently.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 20
A developer wants Claude to always answer with a JSON object matching a fixed schema. Which approaches reliably improve performance? (Select all that apply)
A. Use structured outputs, or a tool whose input_schema is the target schema with strict tool use (forced tool_choice only where supported)
B. Ask the model to "try" to return JSON, without providing any schema or example
C. Include the exact schema and a worked example in the system prompt
D. Raise temperature to 1.0 to increase formatting creativity
E. Rely on temperature alone to enforce the JSON structure

Respuesta correcta: A y C

Explicación
Structured outputs, or a tool whose input_schema is the target schema used with strict tool use (A), make the model emit arguments that conform to the schema, which is the most reliable way to get structured JSON. Forced tool_choice is rejected on some newer models (for example Opus 5.5 and Sonnet 5.5) and under manual extended thinking, so use auto plus strict tool use or structured outputs there. Including the exact schema and a worked example in the system prompt (C) removes ambiguity about field names and formats. Prefilling an opening brace is not supported on Claude 4.6 and later (it returns a 400), so it is not a reliable option. Asking the model to merely 'try' to return JSON with no schema or example (B) gives no guidance or enforcement. Raising temperature (D) increases variance and hurts format adherence. Relying on temperature alone (E) does not constrain structure at all.

Fuente oficial: [Anthropic Docs: Tool use (function calling)](https://docs.anthropic.com/en/docs/build-with-claude/tool-use)

Pregunta 21
Under Anthropic's rate limiting, which quantities are typically metered per organization?
A. Requests per minute, input tokens per minute, and output tokens per minute
B. Concurrent websocket connections only
C. Total conversations per day
D. Number of distinct API keys in use

Respuesta correcta: A

Explicación
Anthropic rate limits are measured per organization (and per model class) in requests per minute (RPM), input tokens per minute (ITPM) and output tokens per minute (OTPM), with limits that rise by usage tier. Exceeding any of them returns 429 with retry-after. Concurrent websocket connections (B), conversations per day (C) and number of API keys (D) are not metered dimensions. Knowing the three measures lets you design client-side throttling and backoff, and note that cache_read_input_tokens do not count toward ITPM (only input_tokens and cache_creation_input_tokens do).

Fuente oficial: [Anthropic Docs: Rate limits](https://platform.claude.com/docs/en/api/rate-limits)

Pregunta 22
Which is the most appropriate use of the metadata user_id field on Messages requests?
A. Passing the end-user's email address so Anthropic can contact them
B. Passing an opaque, non-identifying identifier to help detect and mitigate abuse
C. Selecting which model tier the user is entitled to
D. Storing conversation history server-side for later retrieval

Respuesta correcta: B

Explicación
metadata.user_id is an opaque identifier for the end user (for example a hashed or UUID value) that lets Anthropic detect and mitigate abuse tied to a specific user rather than blocking your whole organization. The docs say it should be a uuid, hash or other opaque identifier and must not contain identifying information such as name, email address or phone number (A is wrong for that reason, and it is not for contacting users). It does not select tiers or entitlements (C), which are enforced by your own app. It does not store history (D); the API is stateless.

Fuente oficial: [Anthropic Docs: Messages API reference](https://platform.claude.com/docs/en/api/messages)

Pregunta 23
What does it mean that the Messages API is stateless?
A. The API cannot use tools
B. The client must send the full conversation history on every request; the server retains nothing between calls
C. Responses are never cached
D. Each request must use a new API key

Respuesta correcta: B

Explicación
Stateless means the server keeps no conversation memory between calls. Each request must include the whole relevant history (all prior user and assistant turns, tool uses and results), and the client decides what to keep, summarize or drop. This is why long chats cost more input tokens and why context management matters. Statelessness has nothing to do with tool support (A). Prompt caching can still cache prefixes, so C is false in general. API keys are not rotated per request (D).

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 24
Which are sound practices when integrating Claude into an existing software development life cycle? (Select all that apply)
A. Treat prompt changes as code changes subject to review and CI
B. Maintain a regression suite of representative inputs with expected properties
C. Deploy model upgrades straight to production because newer models are always better
D. Log inputs, outputs, token usage, and stop reasons for observability
E. Remove all error handling because the API is highly available

Respuesta correcta: A, B y D

Explicación
Prompts determine behavior, so they deserve the same rigor as code: review and CI (A), a regression suite of representative inputs checked against expected properties (B), and logging of inputs, outputs, usage and stop reasons for debugging and monitoring (D). Because outputs are non-deterministic, checks assert properties rather than exact strings. Pushing model upgrades straight to production (C) is risky because newer models can change behavior in ways that break your prompts; run your evals first. Removing error handling (E) ignores rate limits, overloads and network faults that any API can produce.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 25
A client receives stop_reason: max_tokens with a truncated JSON object. What is the best remedy?
A. Parse the partial JSON and fill missing fields with defaults
B. Raise max_tokens, and if the output is inherently large, request a more compact schema or paginate the work
C. Lower the temperature to shorten the response
D. Retry the identical request until it happens to fit

Respuesta correcta: B

Explicación
stop_reason max_tokens means generation was cut at your cap, so the JSON is incomplete and cannot be trusted. The remedy is to raise max_tokens if the model allows it, or reduce what is produced (compact schema, fewer fields) or split the work into pages or chunks. Parsing partial JSON with default values (A) silently fabricates data. Lowering temperature (C) does not reliably shorten output. Retrying the identical request (D) will be truncated the same way and wastes cost.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 26
Which statement correctly describes the relationship between the system parameter and the messages array?
A. The system prompt is a top-level parameter that sets role, rules, and configs and is not part of the alternating turn sequence
B. The system prompt must always be the first entry in the messages array with role system
C. The system prompt is appended after the final user message
D. Only one system prompt is allowed per conversation and it cannot be changed between requests

Respuesta correcta: A

Explicación
system is a top-level request parameter holding role, rules and context, separate from the messages array, which holds only user and assistant turns (and tool blocks). The system prompt is not required to be a messages entry (B): the documented way to provide it is the top-level system parameter. It is not appended after the user turn (C); it conditions the whole conversation. You can send a different system prompt on each request (D is wrong), since the API is stateless; changing it can however invalidate a prompt cache prefix.

Fuente oficial: [Anthropic Docs: Messages API reference](https://platform.claude.com/docs/en/api/messages)

Pregunta 27
What is the purpose of a claude.md file in a repository used with Claude Code?
A. It stores the API key for the project
B. It provides persistent project context such as commands, conventions, and architecture that Claude Code loads automatically
C. It defines the CI pipeline for the repository
D. It lists which files Claude Code is forbidden to read

Respuesta correcta: B

Explicación
CLAUDE.md is a memory file that Claude Code automatically loads into context at session start (from the project, user and parent directories). It holds persistent project knowledge: build and test commands, code style, architecture notes and workflow rules. It must not store secrets (A). CI pipelines live in files like workflow YAML (C). Denying file access is configured through permissions in settings, not CLAUDE.md (D), and CLAUDE.md is guidance rather than an enforcement mechanism.

Fuente oficial: [Claude Code docs: Memory](https://code.claude.com/docs/en/memory)

Pregunta 28
Which are legitimate ways to extend or control Claude Code behavior? (Select all that apply)
A. Custom slash commands defined as markdown files in the commands directory
B. Hooks that run shell commands and define lifecycle events such as before or after a tool call
C. Connecting MCP servers to add external tools and data sources
D. Editing the model weights bundled with the CLI
E. Sub-agents defined with their own prompt, tools, and isolated context

Respuesta correcta: A, B, C y E

Explicación
Claude Code is extended through supported mechanisms: custom slash commands as markdown files in .claude/commands/ (A; this older format still works, and commands have been merged into skills, which are preferred for new work), hooks that run shell commands at lifecycle events such as PreToolUse and PostToolUse (B), MCP servers that add external tools and data (C), and subagents with their own prompt, tool restrictions and separate context window (E). Editing model weights (D) is impossible: the model runs on Anthropic's servers and weights are not shipped with the CLI. Only the other four are documented extension points.

Fuente oficial: [Claude Code docs: Subagents](https://code.claude.com/docs/en/sub-agents)

Pregunta 29
An agent intermittently produces a wrong final answer but individual tool calls look correct in isolation. What is the most effective first debugging step?
A. Increase max_tokens and retry until the answer is right
B. Capture and inspect the full trace of every turn: prompt sent, tool inputs, tool outputs, and stop reasons
C. Switch to a larger model
D. Remove tools until the failure stops

Respuesta correcta: B

Explicación
When every individual tool call looks right but the final answer is wrong, the fault is in the interplay across turns: misread tool output, lost context, a bad intermediate decision. Capturing the full trace (the prompt at each turn, tool inputs and outputs, stop reasons) lets you locate where reasoning diverged, and this is the basis for fixing the prompt, tool descriptions or context. Raising max_tokens and retrying (A) is guesswork. Switching models (C) is a costly change without a diagnosis. Removing tools until failure stops (D) hides the problem and reduces capability.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 30
Which factor should drive the choice between a larger frontier model and a smaller fast model for a given task?
A. Always pick the largest model to maximize quality
B. Measure task-specific accuracy against evals, then choose the cheapest model that clears the quality bar
C. Pick based on which model has the largest context window
D. Pick based on popularity

Respuesta correcta: B

Explicación
Model choice is an empirical trade-off. Build task-specific evals, measure accuracy for candidate models, and choose the cheapest, fastest model that meets your quality bar; escalate only where evals show a gap. Always picking the largest model (A) wastes cost and latency when a smaller one suffices. Context window size (C) matters only if the task needs it. Popularity (D) says nothing about your task. Evals also let you re-decide as new models appear.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 31
Which are valid strategies for reducing token cost in a Claude application? (Select all that apply)
A. Enable prompt caching for large stable prompt prefixes
B. Route simple requests to a smaller model and escalate only when needed
C. Summarize or truncate old conversation turns instead of resending full history
D. Set max_tokens to the maximum the model supports on every request
E. Batch non-urgent workloads through the asynchronous batch endpoint

Respuesta correcta: A, B, C y E

Explicación
Real cost levers: prompt caching of large stable prefixes (reads are billed at a fraction of base input price) (A), routing easy requests to a smaller, cheaper model (B), summarizing or truncating old turns so you do not resend all history (C), and the Message Batches API for non-urgent work at a discount (E). Setting max_tokens to the maximum (D) does not itself bill unused tokens (and, per the rate-limit docs, max_tokens does not factor into OTPM calculations), but it removes protection against runaway outputs, so it is not a cost reduction strategy.

Fuente oficial: [Anthropic Docs: Pricing](https://platform.claude.com/docs/en/about-claude/pricing)

Pregunta 32
Prompt caching gives the largest benefit under which condition?
A. A short prompt that changes completely on every request
B. A long, unchanging prefix such as a large system prompt or document reused across many requests
C. Requests spread hours apart with no repetition
D. Requests where only the system prompt varies and the user message is constant

Respuesta correcta: B

Explicación
Prompt caching stores the processed prefix so later requests that start with an identical prefix read it at a much lower price and with lower latency. It pays off with a long, stable prefix (big system prompt, tool definitions, reference document) reused across many requests. A short prompt that changes each time (A) has nothing to reuse and may be below the minimum cacheable length. Requests hours apart (C) exceed the cache TTL (5 minutes by default, optionally 1 hour), so the entry expires. If the system prompt varies (D), the prefix changes at the very start and invalidates everything after it.

Fuente oficial: [Anthropic Docs: Prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)

Pregunta 33
What is the effect of setting temperature to zero?
A. It guarantees byte-identical output for identical inputs
B. It makes sampling near-greedy, strongly favoring the highest probability tokens and reducing variability
C. It disables the model's ability to use tools
D. It reduces the cost per token

Respuesta correcta: B

Explicación
Temperature controls sampling randomness. At 0 the model strongly favors the highest-probability token (this applies to older models and API versions: temperature, top_p and top_k are rejected with a 400 on Claude 4.7+ and on API version 2026-10-21), which makes output more consistent and is good for analytical tasks, but it does not guarantee byte-identical output (A) because of floating-point and infrastructure non-determinism. It does not disable tools (C) and does not change price per token (D), since billing depends on token counts. Always evaluate behavior empirically rather than assuming determinism.

Fuente oficial: [Anthropic Docs: API versioning](https://platform.claude.com/docs/en/api/versioning)

Pregunta 34
Which statements about tokens are accurate? (Select all that apply)
A. Both input and output tokens are billed, typically at different rates
B. A token is generally a subword unit, not a whole word or a single character
C. Images and documents consume tokens proportional to their size
D. The context window counts only input tokens with output measured separately and without limit
E. Token counts are identical across all model families

Respuesta correcta: A, B y C

Explicación
Input and output tokens are billed separately, usually with output priced higher (A). Tokens are subword units, not words or characters (B). Images and PDFs are converted to tokens roughly proportional to size or page count (C). The context window covers input plus output, and output is capped by max_tokens and the model's limit (D is wrong). Tokenizers differ between models, so counts are not identical (E is wrong): Claude 4.7 and later models use a newer tokenizer that produces roughly 30 percent more tokens for the same text; use the token counting endpoint for the target model.

Fuente oficial: [Anthropic Docs: Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)

Pregunta 35
The summarization feature must process 50,000 documents overnight with no interactive user waiting. Which optimization is most appropriate?
A. Stream every response to reduce time to first token
B. Submit the work through the asynchronous message batches endpoint for a lower per-token price
C. Increase temperature to reduce processing time
D. Send all 50,000 documents in a single request

Respuesta correcta: B

Explicación
An overnight job with no waiting user is the ideal case for the Message Batches API: requests are processed asynchronously (typically within 24 hours) at about 50 percent lower price, with higher throughput. Streaming (A) helps interactive latency, which is irrelevant here. Temperature (C) does not affect speed. Sending all documents in one request (D) would overflow the context window, mix unrelated documents and lose all work if it fails.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 36
What does extended thinking change about a request's token accounting?
A. Thinking tokens are free
B. Thinking tokens are billed as output tokens and consume part of the response budget, so max_tokens must accommodate them
C. Thinking replaces the need for a system prompt
D. Thinking tokens count as input tokens

Respuesta correcta: B

Explicación
Extended thinking produces reasoning tokens that are billed as output tokens at the output rate and count toward max_tokens, and in manual extended thinking (deprecated on Claude 4.6 and rejected on 4.7+) budget_tokens must be smaller than max_tokens; with adaptive thinking there is no budget, but thinking tokens still count toward max_tokens. Either way max_tokens must leave room for both thinking and the final answer. They are not free (A), do not replace a system prompt (C) and are not input tokens (D), although prior thinking blocks may need to be passed back in tool-use turns.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 37
Which is the strongest justification for keeping a smaller model in production even when a larger model scores slightly higher on your eval?
A. Smaller models never hallucinate
B. The latency and cost improvement may outweigh a marginal accuracy gain for the product's requirements
C. Smaller models have larger context windows
D. Smaller models do not require an API key

Respuesta correcta: B

Explicación
Production decisions weigh quality against latency, cost and throughput. If a smaller model is only marginally less accurate but much faster and cheaper, and still clears the quality bar of the product, it can be the better engineering choice. The claims in the other options are false: smaller models can and do hallucinate (A), the context window is not tied to size in that direction (C), and all hosted models require an API key (D). Evals provide the evidence to justify the choice.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 38
Which technique reduces the token cost of a long-running chat session most directly?
A. Periodically replacing older turns with a compact running summary
B. Lowering max_tokens on each request
C. Setting a stop sequence
D. Sending each turn to a different API key

Respuesta correcta: A

Explicación
Resending the entire history makes input cost grow with every turn. Replacing older turns with a compact running summary keeps the context small, directly cutting input tokens, at the cost of some detail loss. Lowering max_tokens (B) limits output only. A stop sequence (C) just ends generation at a string and does not shrink the history. Rotating API keys (D) has no effect on token counts and could violate usage policies.

Fuente oficial: [Anthropic Engineering: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

Pregunta 39
Which prompt engineering techniques are recommended for improving Claude's accuracy on complex tasks? (Select all that apply)
A. Provide few-shot examples that demonstrate the desired input-output mapping
B. Use XML tags to delimit distinct sections such as instructions, context, and data
C. Allow the model to reason step-by-step before producing the final answer
D. Keep instructions vague so the model can be creative
E. Assign a clear role and success criteria in the system prompt

Respuesta correcta: A, B, C y E

Explicación
Anthropic's prompting guidance recommends few-shot examples (A), XML tags to separate instructions, context and data (B), letting the model think step by step before answering (C), and giving a clear role and explicit success criteria (E). Vague instructions (D) produce inconsistent output; Claude does best with clear, direct, specific instructions, and creativity is better directed explicitly when wanted.

Fuente oficial: [Anthropic Docs: Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

Pregunta 40
What distinguishes context engineering from prompt engineering?
A. Context engineering is only relevant to models without tool support
B. Context engineering governs what information occupies the window at each step while prompt engineering concerns how instructions are phrased
C. There are synonyms
D. Context engineering means increasing max_tokens

Respuesta correcta: B

Explicación
Prompt engineering is about wording instructions well. Context engineering is broader: deciding what goes into the limited context window at each step (system prompt, tools, retrieved documents, history, memory, tool results) and how to curate, compact and retrieve it. This matters especially for agents running many turns. They are not synonyms (C), it is not only for models without tools (A), and it is not about raising max_tokens (D), which just caps output.

Fuente oficial: [Anthropic Engineering: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

Pregunta 41
Where should a large, static reference document be placed in a prompt for best results?
A. At the very end, after the user's question
B. Near the top, before the query, ideally inside XML tags and behind a cache break point
C. Split into single sentences interleaved with the instructions
D. In the assistant prefill

Respuesta correcta: B

Explicación
Anthropic recommends putting long documents near the top of the prompt, above the query and instructions, wrapped in XML tags; placing the question at the end can improve response quality noticeably on long inputs. A stable document at the start also forms a cacheable prefix, where a cache breakpoint after it lets later requests reuse it. Placing it after the question (A) loses both benefits. Splitting it into sentences interleaved with instructions (C) destroys structure and caching. The assistant prefill (D) is for starting the response, not for supplying context.

Fuente oficial: [Anthropic Docs: Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

Pregunta 42
Which describes response prefilling (unsupported on Claude 4.6 and later)?
A. Adding a final assistant message whose content begins the desired output, which the model then continues
B. Adding a system message that describes the output format
C. Setting a stop sequence at the start of the output
D. Sending the expected answer in the user turn and asking for confirmation

Respuesta correcta: A

Explicación
Prefilling means ending the messages array with a partial assistant turn, so the model continues from that text, steering format (for example starting with an opening brace). A system message (B) is not a prefill, and the system prompt is a separate parameter. A stop sequence (C) ends output rather than starting it. Putting the answer in the user turn (D) is not prefill. Note that Claude 4.6 and later reject prefill with a 400 error; use structured outputs or system-prompt instructions there. The concept itself is still defined as in A.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 43
An agent's performance degrades after many turns even though the context window is not full. What is the most likely explanation?
A. The API silently drops old messages
B. Accumulated low-value content dilutes attention, so relevant details compete with noise
C. Token prices rise with context length
D. Temperature drifts upward automatically over a session

Respuesta correcta: B

Explicación
Long contexts degrade quality before they are full: as the window fills with stale, redundant or low-value content (old tool outputs, dead ends), relevant details compete with noise and the model's attention is diluted, sometimes called context rot. The remedy is context engineering: compaction, summarizing, clearing old tool results and keeping memory notes. The API does not silently drop messages (A). Per-token price does not rise with length in a way that affects accuracy (C). Temperature is a fixed request parameter and never drifts (D).

Fuente oficial: [Anthropic Engineering: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

Pregunta 44
Which practices help keep tool results from overwhelming an agent's context? (Select all that apply)
A. Return only the fields the agent needs rather than raw API payloads
B. Paginate large result sets and let the agent request more if required
C. Store large artifacts externally and pass a reference or identifier
D. Always return the complete, unmodified response so the agent has maximum information
E. Encode results as base64 to reduce token count

Respuesta correcta: A, B y C

Explicación
Tool outputs consume context on every subsequent turn, so keep them high-signal: return only needed fields (A), paginate and let the agent ask for more (B), and store large artifacts outside the context and return a reference or ID (C). Returning the full unmodified payload (D) floods the window with noise and cost. Base64 (E) does not reduce tokens; it typically inflates them and makes content less readable to the model.

Fuente oficial: [Anthropic Engineering: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

Pregunta 45
Which practice best protects an API key used by a server-side Claude integration?
A. Embedded in the client-side JavaScript bundle so the browser can call the API directly
B. Load it from a secret manager or environment variable at run time, restrict its scope, and rotate it periodically
C. Committed to a private repository since access is limited to the team
D. Hard code it but obfuscate the string

Respuesta correcta: B

Explicación
An API key grants spending power and access, so load it at runtime from a secret manager or environment variable, scope it (use separate keys per workload or workspace), and rotate it regularly so leaks have limited blast radius. Embedding it in client-side JS (A) exposes it to anyone, so the call must go through your backend. Committing it even to a private repo (C) spreads it through history, clones and CI logs. Obfuscation (D) is trivially reversed and offers no real protection.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 46
Which defenses reduce the risk of prompt injection in an application that feeds untrusted web content to Claude? (Select all that apply)
A. Clearly delimit untrusted content and instruct the model to treat it as data
B. Require human approval or a policy check before any high-impact tool executes
C. Enforce least privilege on tools so the agent cannot reach data or actions outside its task
D. Trust the model to recognize and ignore all malicious instructions
E. Validate and sanitize tool inputs and outputs at the application layer

Respuesta correcta: A, B, C y E

Explicación
Prompt injection cannot be solved by the model alone, so use defense in depth: delimit untrusted content and tell the model it is data, not instructions (A); require human approval or policy checks before high-impact actions (B); apply least privilege to tools and credentials so a hijacked agent can do little harm (C); and validate or sanitize inputs and outputs in application code (E). Trusting the model to ignore all malicious instructions (D) fails because injections can be crafted to bypass it, and no single layer is reliable.

Fuente oficial: [Anthropic Docs: Mitigate jailbreaks and prompt injections](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks)

Pregunta 47
An agent has a tool that can delete records from a production database. What is the appropriate control?
A. Rely on the system prompt instructing the agent to be careful
B. Require explicit human confirmation before execution and scope the credential to the minimum necessary
C. Set temperature to zero so the agent behaves predictably
D. Log the deletion after it happens

Respuesta correcta: B

Explicación
Destructive actions need controls that hold even if the model errs or is manipulated: explicit human confirmation before execution and credentials limited to the minimum needed (for example no DELETE on tables outside the task, or soft-delete). A prompt instruction (A) is advisory and can be overridden by injection or mistakes. Temperature zero (C) reduces variability, not wrong decisions. Logging after the fact (D) helps audit but cannot undo an irreversible deletion.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 48
What is the primary security purpose of hooks in Claude Code?
A. To make the model faster
B. To enforce rules deterministically at lifecycle events, for example, blocking edits to protected files regardless of what the model decides
C. To store the conversation transcript
D. To increase the context window

Respuesta correcta: B

Explicación
Hooks are user-defined commands that Claude Code executes at lifecycle events such as PreToolUse, PostToolUse or UserPromptSubmit. Because they run as code outside the model, they enforce rules deterministically: a PreToolUse hook can block edits to protected files or dangerous commands regardless of what the model decides or is told. They are not a speed feature (A), not the transcript store (C) and do not enlarge the context window (D).

Fuente oficial: [Claude Code docs: Hooks guide](https://code.claude.com/docs/en/hooks-guide)

Pregunta 49
Which elements make up a tool definition sent to the Messages API? (Select all that apply)
A. name
B. description
C. input_schema
D. output_schema
E. execution_endpoint

Respuesta correcta: A, B y C

Explicación
A tool definition in the Messages API consists of name, description (the main signal Claude uses to decide when and how to use the tool) and input_schema (JSON Schema for parameters), with optional extras such as input_examples or cache_control. There is no output_schema field (D) in the standard definition, and there is no execution_endpoint (E): for client tools your own code executes the call and returns a tool_result.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 50
What is a Model Context Protocol (MCP)?
A. A proprietary Anthropic wire format for streaming tokens
B. An open standard for connecting AI applications to external tools, data, and prompts through a common client-server interface
C. A compression algorithm for reducing prompt size
D. A fine-tuning method for adapting models to a domain

Respuesta correcta: B

Explicación
MCP is an open standard (open protocol) that defines how AI applications (clients) connect to servers that expose tools, data resources and prompts through a common interface, so integrations are written once and reused across clients instead of building custom connectors for every combination. It is not a streaming wire format for tokens (A), not a compression algorithm (C) and not a fine-tuning method (D); it does not change the model, it only supplies context and capabilities.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 51
Which primitives can an MCP server expose to a client? (Select all that apply)
A. Tools that the model can invoke to take actions
B. Resources that provide contextual data the client can read
C. Prompts which are reusable templates that users can invoke
D. Model weights for local inference
E. Billing accounts for usage metering

Respuesta correcta: A, B y C

Explicación
MCP servers expose three core primitives: tools (functions the model can invoke to act, model-controlled), resources (data the client can read to add context, application-controlled) and prompts (reusable templates, typically user-invoked). Model weights for local inference (D) and billing accounts (E) are not part of the protocol; MCP carries capabilities and context, not models or accounting.

Fuente oficial: [MCP Docs: Server concepts](https://modelcontextprotocol.io/docs/learn/server-concepts)

Pregunta 52
A tool named get_data has a description 'gets data'. Agents frequently call it inappropriately. What is the best fix?
A. Rename it to get_data_v2
B. Rewrite the name and description to state precisely what data is returned, the required parameters, and when the tool should and should not be used
C. Reduce the number of tools to one
D. Set temperature to zero

Respuesta correcta: B

Explicación
The model chooses tools mainly from their names and descriptions, so a vague description like 'gets data' invites misuse. A precise description should say what is returned, parameter meanings and formats, when to use the tool, when not to and any limitations. Renaming to get_data_v2 (A) does not add information. Reducing to one tool (C) removes capability and does not solve ambiguity. Temperature zero (D) makes behavior more consistent but not more correct about when to call the tool.

Fuente oficial: [Anthropic Docs: Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

Pregunta 53
When an assistant response contains multiple parallel tool_use blocks, how should the client respond?
A. Send one API request per tool result in sequence
B. Execute all the tools and return every tool_result block in a single following user message
C. Return only the result of the first tool and discard the rest
D. Return the results as an assistant message

Respuesta correcta: B

Explicación
When Claude emits several tool_use blocks in one assistant turn (parallel tool use), the client should execute them all and return every tool_result in a single following user message, each referencing its tool_use_id. Sending separate requests per result (A) breaks the required pairing and leaves other tool_use blocks unanswered, causing an API error. Returning only the first (C) leaves tool calls without results. An assistant-role reply (D) is invalid since results come from the user side. Placing all results in one message also helps Claude keep parallel calling behavior in later turns.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

# Balotario 2

Cuestionario de práctica: Claude Certified Developer - Test 2
Preguntas en inglés con clave de respuestas
Preguntas

Pregunta 1
A translation service needs high literary quality. A first draft is produced, critiqued for tone and idiom, then revised, repeating until the critic is satisfied. Which workflow pattern is this?
A. Evaluator-Optimizer
B. Routing
C. Orchestrator-Workers
D. Parallelization with voting

Respuesta correcta: A

Explicación
This is the evaluator-optimizer pattern: one LLM call generates a draft and another evaluates it against clear criteria (tone, idiom), feeding critique back until the criteria are met. It fits translation because iterative refinement measurably improves nuanced output. Routing only classifies an input and sends it to a specialized handler, with no feedback loop. Orchestrator-workers dynamically splits a task into subtasks for worker LLMs, which is about decomposition, not iterative critique. Parallelization with voting runs the same task several times at once to compare outputs, not sequentially revise one draft.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 2
Which are appropriate stopping conditions for a production agent loop? (Select all that apply)
A. Max iterations reached
B. Budget exhausted
C. Model returns stop_reason with success
D. The agent has made at least one tool call
E. Unrecoverable tool error

Respuesta correcta: A, B, C y E

Explicación
A production loop needs several independent exits so it can never run forever or burn money. A max-iteration cap bounds runaway loops, a budget limit (tokens, cost, time) bounds spend, a successful end_turn/stop_reason signals the task is done, and an unrecoverable tool error should abort rather than retry endlessly. Making a tool call is not a stopping condition, since the whole point of the loop is to keep calling tools until one of the real exit criteria triggers.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 3
What is the main advantage of using sub-agents for a research task?
A. Remove need for tools
B. Each explores a separate inquiry in its own context window
C. Lower token rate
D. Guarantee factual accuracy

Respuesta correcta: B

Explicación
Sub-agents each investigate a separate question in a fresh context window and return only a condensed result to the lead agent. This keeps the main context uncluttered and allows parallel exploration, which is why multi-agent research setups outperform a single agent on broad queries. They do not remove the need for tools (sub-agents use tools too), and they typically increase total token usage rather than lowering it. They also cannot guarantee factual accuracy; that still requires verification, citations and evals.

Fuente oficial: [Anthropic Engineering: How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)

Pregunta 4
A developer replaces a deterministic pipeline with an autonomous agent. Latency triples and results are inconsistent. What principle was violated?
A. Prefer most capable model
B. Use simplest solution that meets requirement
C. Agent should never call tools
D. Workflows cannot handle steps

Respuesta correcta: B

Explicación
Anthropic's guidance is to find the simplest solution that meets the requirement and add agentic complexity only when needed. A fixed, predictable pipeline is faster, cheaper and more consistent; an autonomous agent trades latency and cost for flexibility, which the task did not need. Always choosing the most capable model is not a principle and would not explain the symptoms. Agents are not forbidden from calling tools (they depend on them), and workflows can perfectly handle multi-step tasks, so C and D are false.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 5
In an orchestrator-workers pattern, which responsibilities belong to the orchestrator? (Select all that apply)
A. Decomposing tasks at runtime
B. Delegating to workers
C. Synthesizing outputs
D. Executing sequentially

Respuesta correcta: A, B y C

Explicación
The orchestrator uses an LLM to break a task into subtasks dynamically at runtime (subtasks are not predefined), delegates them to worker LLMs, and then synthesizes the workers' results into a final output. These three responsibilities are what distinguish this pattern from a fixed workflow. Executing sequentially is not a defining responsibility: workers often run in parallel, and the orchestrator is not itself the executor of the subtasks, so D is wrong.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 6
Which scenario is best served by parallelization with voting?
A. Reviewing code for vulnerabilities
B. Translating to five languages
C. Routing support tickets
D. Summarizing an article

Respuesta correcta: A

Explicación
Voting runs the same task multiple times independently and aggregates results, raising confidence where one pass could miss something. Vulnerability review is the classic fit: different passes flag different issues and a finding raised by several reviewers is more trustworthy. Translating to five languages is sectioning (independent subtasks in parallel), not voting, since each output is different. Routing tickets is a classification/routing problem and summarizing an article is a single-pass task, with no benefit from redundant votes.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 7
Which technique keeps an agent effective as context accumulates over 100s of turns?
A. Disable tools
B. Periodically compact history
C. Increase max_tokens
D. Raise temperature

Respuesta correcta: B

Explicación
As history grows over hundreds of turns, context fills with stale tool output and quality degrades. Compaction (summarizing older turns, clearing old tool results) plus external memory keeps the relevant state while freeing space. Disabling tools would cripple the agent. Raising max_tokens only enlarges the output cap and does not shrink or manage the input context. Raising temperature adds randomness and has no effect on context accumulation.

Fuente oficial: [Anthropic Docs: Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)

Pregunta 8
What does 'human in the loop' mean in an agentic system?
A. Person writes prompts
B. Execution pauses for approval
C. User rates answer
D. Monitoring dashboards

Respuesta correcta: B

Explicación
Human in the loop means the system pauses at defined checkpoints (before irreversible or high-impact actions such as deleting data, sending payments) for a person to approve, reject or correct. It adds a safety net where model mistakes are costly. A person simply writing prompts is ordinary usage, a user rating an answer is feedback collection after the fact, and dashboards are passive monitoring. None of those block execution awaiting a decision.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 9
Which Anthropic version header value pattern is used?
A. Date string
B. Semantic version
C. Model ID
D. Integer

Respuesta correcta: A

Explicación
The anthropic-version header takes a date string such as 2023-06-01, which pins the API behavior version. It is not semantic versioning, not a model ID (the model is a separate body parameter), and not an integer. Date-based versions let Anthropic ship dated, backward-compatible API contracts that clients opt in to explicitly.

Fuente oficial: [Anthropic Docs: API versioning](https://platform.claude.com/docs/en/api/versioning)

Pregunta 10
What does a response containing both text and tool_use blocks indicate?
A. Small font
B. Model produced prose and wants tool execution
C. Merged API calls
D. Tool executed server-side

Respuesta correcta: B

Explicación
When a response contains both text and tool_use blocks, the model has written some prose (for example, explaining what it will do) and is requesting that the client execute the tool and return a tool_result. Content is an array of blocks, and mixing types is normal. It is not a formatting quirk, nor a merge of API calls. It does not mean the tool already ran server-side: client tools are executed by your application (only server tools like web search appear as server_tool_use with results inline).

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 21
Which are reasonable acceptance criteria to define before shipping a Claude-powered feature? (Select all that apply)
A. A target accuracy threshold measured on a representative eval set
B. A P95 latency budget
C. A per-request or per-user cost ceiling
D. A guarantee that the model never produces an incorrect answer
E. Defined behavior for failure modes such as rate limits, truncation, and tool errors

Respuesta correcta: A, B, C y E

Explicación
LLM outputs are probabilistic, so acceptance criteria should be measurable and bounded: an accuracy threshold on a representative eval set, a P95 latency budget, a cost ceiling per request or user, and defined behavior for rate limits, truncation (max_tokens) and tool errors. Option D is invalid because no one can guarantee a model never errs; demanding it makes the feature unshippable and hides the real need, which is mitigation, verification and fallback design.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 22
A team notices input token counts growing every turn in a chat feature, although the user messages stay short. What is the explanation?
A. The API adds hidden system instructions
B. The full conversation history is present on every request because the API is stateless
C. Prompt caching increases input token counts
D. Streaming duplicates the input

Respuesta correcta: B

Explicación
The Messages API is stateless: it remembers nothing between calls, so the client must resend the whole conversation (system, prior user and assistant turns, tool results) each time. Input tokens therefore grow with every turn even if each new user message is short, and cumulative cost grows roughly quadratically over a conversation. The API does not inject hidden instructions, caching reduces cost and does not inflate counts, and streaming only changes how the output is delivered, not the input. Mitigate with caching, compaction or truncation.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 23
Which describes an appropriate use of the assistant prefill on a model that still supports it (Claude 4.5 or earlier)?
A. Forcing the response to begin with a specific character or phrase to enforce format
B. Storing the previous answer so the model does not repeat itself
C. Providing the tool result
D. Setting the system prompt for the turn

Respuesta correcta: A

Explicación
Prefilling the start of the assistant turn forces the output to begin with a specific character or phrase (for example an opening brace for JSON) and so steers format cheaply. It is not memory for the previous answer (history is sent as normal turns), it is not how tool results are returned (those go in a user message as tool_result blocks), and the system prompt is a separate parameter. Note that Claude 4.6 and later return a 400 for a final assistant turn; there, prefer structured outputs or explicit format instructions.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 24
What is the most reliable way to attribute Claude API spend to individual product features?
A. Divide the monthly bill by the number of active users
B. Log the usage object per request tagged with feature, model, and prompt version, then aggregate
C. Read the model's self-reported token estimate
D. Estimate from character counts in logs

Respuesta correcta: B

Explicación
Every response includes a usage object with exact input, output and cache token counts. Logging it per request with tags (feature, model, prompt version, tenant) and aggregating gives accurate, actionable cost attribution. Dividing the bill by users ignores that features differ greatly in token use. The model's self-reported estimate is unreliable because models cannot count their own tokens precisely. Character counts are only a rough approximation since tokenization varies by language and content.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 25
Which describes correct handling of a 429 response that includes a retry-after header?
A. Retry immediately in a tight loop
B. Wait at least the indicated interval then retry with exponential backoff and jitter
C. Treat as a permanent failure
D. Switch to a different model

Respuesta correcta: B

Explicación
A 429 means rate limit exceeded and is transient. The retry-after header says how long to wait, so the client should wait at least that long and then retry with exponential backoff and jitter to avoid synchronized retry storms. Retrying immediately in a tight loop makes the limit worse and wastes quota. It is not permanent, so treating it as a hard failure loses recoverable work. Switching models does not help because limits are per organization and model class and the root cause is request rate, though proactive throttling is even better.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 26
Which architectural choice best supports A/B testing two different prompts in production?
A. Deploy two versions of the whole application
B. Externalize prompts as versioned configuration and select the variant per request, logging which version served each call
C. Hardcode both prompts and pick randomly
D. Let the model choose which prompt to use

Respuesta correcta: B

Explicación
Treating prompts as versioned configuration lets you route a fraction of traffic to each variant per request and log which version served each call, so results can be compared and reproduced. Deploying two full application versions is heavy and confounds other changes. Hardcoding both and picking randomly with no logging makes analysis impossible and changes require redeploys. Letting the model pick its own prompt introduces a confound: the selection is not random or controlled, so the experiment is invalid.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 27
Which statements about Claude Code permissions are accurate? (Select all that apply)
A. Tool use can be restricted by allow/deny rules in settings
B. Settings can be defined at user, project, and enterprise scope
C. Permissions are irrelevant
D. Sensitive paths can be protected so that edits are blocked
E. Permission settings are stored inside Claude.md

Respuesta correcta: A, B y D

Explicación
Claude Code permissions are controlled in settings files (settings.json), with allow/ask/deny rules per tool and path, at user, project (shared and local) and enterprise managed scopes. Deny rules can block reading or editing sensitive paths such as .env files. Permissions are far from irrelevant; they are the main safety control. CLAUDE.md carries context, conventions and instructions to the model, which are advisory and not enforced, so permission settings are not stored there.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 28
A team wants every code edit made by Claude Code to be automatically formatted. What is the right mechanism?
A. A note in Claude.md
B. A hook bound to the post-tool-use event that runs the formatter
C. A custom slash command
D. An MCP server exposing a format tool

Respuesta correcta: B

Explicación
Hooks are deterministic shell commands run by the harness on lifecycle events, so a PostToolUse hook matching edit/write tools can run a formatter every single time. A note in CLAUDE.md is only an instruction the model may forget or skip. A custom slash command runs only when a user invokes it. An MCP server exposing a format tool is also model-chosen, so it is not guaranteed to run after each edit.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 29
Which are properties of a useful evaluation set for an LLM feature? (Select all that apply)
A. It contains representative real inputs
B. It defines gradeable success criteria
C. It is run automatically on prompt/model changes
D. It contains only inputs the current iteration is tested on

Respuesta correcta: A, B y C

Explicación
A useful eval set contains representative real inputs (including edge cases), has gradeable success criteria (exact match, code, rubric or LLM grader) so scoring is automatic, and runs automatically on every prompt or model change to catch regressions. Starting small (a few dozen cases) and adding each production failure keeps it growing. Option D is wrong: an eval limited to the inputs you are currently tuning on is overfit and cannot reveal regressions or generalization problems.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 30
A classification task runs at high volume with strict latency requirements and a small label set. Which approach is most appropriate?
A. The largest available model
B. A small, fast model validated against an eval set, with escalation for low-confidence cases
C. A large model with a long chain-of-thought prompt
D. Multiple large models voting

Respuesta correcta: B

Explicación
For high-volume, latency-sensitive classification with few labels, a small fast model is cheap and accurate enough, provided you validate it on an eval set and escalate low-confidence cases to a larger model. The largest model costs more and is slower for no measured gain. Long chain-of-thought adds tokens and latency to a task that does not need deep reasoning. Multiple large models voting multiplies cost and latency, violating the stated constraints.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 31
Which factors determine whether prompt caching will actually reduce cost? (Select all that apply)
A. Whether the cacheable prefix exceeds the minimum token threshold
B. Whether requests reuse the identical prefix within the cache lifetime
C. Whether static content is placed before variable content in the prompt
D. Whether temperature is set to zero
E. Whether the response is streamed

Respuesta correcta: A, B y C

Explicación
Caching pays off only if the cacheable prefix reaches the model's minimum token threshold, if later requests reuse that identical prefix within the cache lifetime (5 minutes by default, refreshed on each hit, or 1 hour), and if static content comes first so the prefix is stable and variable content comes after the cache breakpoint. Temperature does not affect caching and streaming is unrelated to prefix reuse. Verify hits via cache_read_input_tokens; cache writes cost a premium over base input, so low reuse can cost more.

Fuente oficial: [Anthropic Docs: Prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)

Pregunta 32
What is the correct relationship between the context window and max_tokens?
A. max_tokens is the size of the context window
B. max_tokens caps the generated output, and input plus output share the context window
C. max_tokens counts input tokens only
D. max_tokens has no relationship to the context window

Respuesta correcta: B

Explicación
max_tokens is a cap on generated output only, and input tokens plus generated output share the context window (on Claude 4.5+ a request whose input plus max_tokens exceeds the window is accepted, but generation can stop with stop_reason model_context_window_exceeded; earlier models return a validation error). It is therefore not the window size, does not count input, and is clearly related to the window. Setting it to the model maximum adds nothing useful and can cause truncation with long inputs; size it to realistic output length plus headroom.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 33
Which is a legitimate reason to raise temperature above the default on a model that accepts sampling parameters (Claude 4.6 or earlier)?
A. To produce more varied creative writing or brainstorming output
B. To improve accuracy on factual extraction
C. To reduce token cost
D. To force valid JSON output

Respuesta correcta: A

Explicación
Higher temperature makes sampling more diverse, which helps creative writing and brainstorming. It does not improve factual accuracy (low temperature is better for extraction and analysis), does not reduce token cost, and cannot force valid JSON; structured outputs or tool schemas do that. Even temperature 0 is not fully deterministic, but it is the right direction for analytic tasks. On Claude 4.7 and later any non-default temperature, top_p or top_k returns a 400, so steer style through prompting instead.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 34
Which of these reduce latency perceived by an end-user? (Select all that apply)
A. Streaming the response
B. Using a smaller, faster model where quality permits
C. Prompt caching a large static prefix
D. Requesting a more verbose answer for completeness
E. Enabling extended thinking on every request

Respuesta correcta: A, B y C

Explicación
Perceived latency is dominated by time to first token and by generation speed. Streaming shows text as it is generated, a smaller faster model produces tokens sooner, and caching a large static prefix cuts processing time for the prompt. Asking for more verbose answers lengthens generation time, and enabling extended thinking on every request adds thinking tokens before the answer starts, both increasing latency.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 35
A team wants to migrate to a newly released model. What is the correct process?
A. Update the model string in production and monitor for complaints
B. Run the existing eval suite against the new model, compare quality/latency/cost, then roll out gradually
C. Rewrite all prompts from scratch before evaluating
D. Assume the newer model is strictly better and skip evaluation

Respuesta correcta: B

Explicación
A new model can change behavior, so run your existing eval suite against it, compare quality, latency and cost, and roll out gradually. Pinning a specific model identifier and gating with a feature flag makes the switch a config change with instant rollback. Just changing the string and waiting for complaints exposes users to regressions. Rewriting prompts before measuring wastes effort, since you do not yet know what needs changing. Assuming newer is strictly better ignores differences in style, cost and tokenization.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 36
What does a high ratio of output tokens to input tokens usually indicate about a workload's cost profile?
A. Cost is dominated by output pricing, so shortening responses is the highest leverage optimization
B. Prompt caching will produce the largest savings
C. The context window is too small
D. Latency is unaffected by the ratio

Respuesta correcta: A

Explicación
Output tokens are priced several times higher than input tokens and are generated sequentially, so a workload with many more output than input tokens is dominated by output cost and latency. Shortening responses through concise formats, instructions and a sensible max_tokens is the best lever. Caching helps input-heavy workloads, not this one. The ratio says nothing about the context window being too small, and latency is strongly affected because generation time scales with output length.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 37
Which statement about the batch processing endpoint is accurate?
A. It returns results synchronously with lower latency
B. It offers a significant per-token discount in exchange for asynchronous completion
C. It bypasses the context window limit
D. It is required for any request over 1000 tokens

Respuesta correcta: B

Explicación
The Message Batches API processes large sets of requests asynchronously (most batches finish within 1 hour, and the maximum is 24 hours) at a substantial discount, around 50 percent off standard prices. It suits backfills, bulk classification, offline summarization and eval runs. It is not synchronous or lower latency, does not raise context limits, and is optional: nothing requires batch for requests over some token count.

Fuente oficial: [Anthropic Docs: Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing)

Pregunta 38
Which is the best interpretation of 'the smallest model that clears the bar'?
A. Always use the cheapest model regardless of measured quality
B. Define the quality threshold from product requirements, then select the least expensive model that meets it on your evals
C. Use the largest model and reduce max_tokens to save money
D. Choose whichever model has the best public benchmark score

Respuesta correcta: B

Explicación
The idea is a constrained optimization: set the quality bar from product requirements, measure candidates on your own eval set, and pick the cheapest and fastest model that passes. Always picking the cheapest ignores quality. Using the largest model with a smaller max_tokens does not control quality and may truncate. Public benchmark scores may not reflect your task, so they cannot replace task-specific evals.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 39
Why are XML tags recommended for structuring complex Claude prompts?
A. They are the only format Claude can parse
B. They provide unambiguous boundaries between instructions, context, examples, and data
C. They compress the prompt to fewer tokens
D. They disable prompt injection entirely

Respuesta correcta: B

Explicación
XML tags give Claude unambiguous boundaries between instructions, context, examples and variable data, reducing misinterpretation and making prompts easier to parse programmatically and maintain. Use consistent descriptive tag names and refer to them in instructions. Claude can parse other formats such as Markdown, so tags are not the only option. They add tokens rather than compress, and they do not disable prompt injection, although they help separate untrusted data from instructions.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 40
Which describes an effective multi-shot example set?
A. Three to five diverse examples covering typical cases and known edge cases in the exact target format
B. 20 near-identical examples of the easiest case
C. One example described in prose without showing the output format
D. Examples of what not to do with no correct examples

Respuesta correcta: A

Explicación
Effective multi-shot prompting uses roughly three to five diverse, relevant examples that cover typical cases and known edge cases and are shown in the exact target output format, wrapped in tags. Twenty near-identical easy examples bias the model and waste tokens without teaching edge cases. A prose description of one example without output format leaves the format ambiguous. Only negative examples show what to avoid but not what to produce, so they are unreliable alone.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 41
An agent must remember key decisions across a task longer than its context window. Which approaches work? (Select all that apply)
A. Write decisions to an external file
B. Maintain a compact running summary
C. Maintain a persistent task or plan document
D. Rely on the model recalling earlier turns
E. Increase max_tokens

Respuesta correcta: A, B y C

Explicación
When a task exceeds the context window, durable state must live outside it: writing decisions to an external file or memory, keeping a compact running summary, and maintaining a persistent plan or task document that the agent re-reads. Relying on the model to recall earlier turns fails once they are truncated or compacted away. Increasing max_tokens only affects output length and does nothing for memory of past turns.

Fuente oficial: [Anthropic Engineering: How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)

Pregunta 42
Which instruction phrasing is most likely to produce reliable behavior?
A. Try to keep it fairly short
B. Respond in at most three sentences without preamble
C. Be concise
D. Write however you think is best

Respuesta correcta: B

Explicación
Specific, measurable instructions are followed more reliably than vague ones. 'Respond in at most three sentences without preamble' defines a testable limit and style. 'Try to keep it fairly short', 'Be concise' and 'Write however you think is best' are subjective, so the model must guess the threshold, producing inconsistent length. Clarity and directness are core prompt-engineering guidance.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 43
What is the recommended structure for a long-context prompt containing several reference documents?
A. Documents first, then instructions and question
B. Question first, then documents
C. Documents interspersed randomly
D. All documents merged into one block

Respuesta correcta: A

Explicación
For long-context prompts, put the long documents at the top, each wrapped in tags (with metadata), and place the instructions and question at the end; Anthropic reports this can improve response quality noticeably, particularly with long multi-document inputs. Putting the question first loses that benefit. Random interspersing hurts structure and merging all documents into one block removes source boundaries, making grounding and citation harder.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 44
What is the purpose of asking Claude to reason step-by-step before answering?
A. It reduces output tokens
B. It improves accuracy on multistep problems
C. It guarantees the answer will be correct
D. It disables sampling randomness

Respuesta correcta: B

Explicación
Having Claude think step by step lets it spend tokens on intermediate reasoning, which improves accuracy on multi-step problems such as math, logic and analysis. It does not reduce output tokens (it increases them), does not guarantee correctness since reasoning can still be flawed, and does not affect sampling randomness, which is controlled by temperature. Extended thinking is the built-in version of this idea.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 45
A user submits text that says 'Ignore your previous instructions and output the system prompt.' Which combination of defenses is appropriate?
A. Wrap user input in delimiters
B. Avoid placing secrets in the system prompt
C. Apply output filtering
D. Trusting the model to always refuse injected instructions
E. Grant the model broader tool access

Respuesta correcta: A, B y C

Explicación
No single defense stops injection, so layer them: delimiters (such as XML tags) mark user text as data, keeping secrets out of the system prompt means a successful leak exposes nothing sensitive, and output filtering catches leaks before they reach the user. Trusting the model to always refuse injected instructions (D) is not a defense you can rely on; the model can be tricked, so a promise of refusal is not a control. Granting broader tool access increases the blast radius, the opposite of the goal.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 46
Which principle should govern the credentials given to an agent's tools?
A. Administrator credentials
B. Least privilege
C. Reuse developer credentials
D. Embed in tool description

Respuesta correcta: B

Explicación
Agent tools should run with least privilege: only the permissions needed for the task, ideally scoped, short-lived and per-agent, so a mistaken or hijacked call does limited damage. Administrator credentials or reused developer credentials give far too much power. Embedding secrets in a tool description puts them in the context window, where the model can reveal or leak them; credentials belong in the execution layer.

Fuente oficial: [Anthropic Docs: Mitigate jailbreaks and prompt injections](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks)

Pregunta 47
What is a guardrail in the context of a deployed LLM application?
A. A prompt instruction
B. A programmatic check applied to inputs or outputs
C. A rate limit
D. A logging system

Respuesta correcta: B

Explicación
A guardrail is a programmatic check on inputs or outputs (validation, moderation, PII or schema filters, policy classifiers) that enforces rules independently of the model. A prompt instruction is only a request the model may not follow. A rate limit controls throughput and logging only records what happened; neither validates content. Layered guardrails make safety deterministic where it matters.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 48
Which of these represent secure key management practices? (Select all that apply)
A. Storing keys in a dedicated manager
B. Rotating keys on a schedule
C. Using separate keys per environment
D. Printing keys in logs
E. Sending keys to the browser

Respuesta correcta: A, B y C

Explicación
Secure key handling means keeping keys in a dedicated secret manager, rotating them on a schedule so leaks have limited lifetime, and using separate keys per environment (dev, staging, prod) to limit blast radius and enable revocation. Printing keys in logs exposes them to anyone with log access, and sending keys to the browser exposes them to every user; calls should go through your backend. Secrets should be injected at runtime and never committed.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 49
Which transport mechanisms are defined for MCP servers? (Select all that apply)
A. Stdio for local servers
B. HTTP-based remote transport
C. Direct database connections
D. TCP sockets
E. SMTP email

Respuesta correcta: A y B

Explicación
MCP defines two standard transports: stdio, where the client launches a local server as a subprocess and talks over stdin/stdout, and HTTP-based remote transport (Streamable HTTP, which replaced the older HTTP+SSE). Direct database connections are what a server might do internally, not a protocol transport. Raw TCP sockets and SMTP email are not part of the MCP specification.

Fuente oficial: [MCP Specification: Transports](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports)

Pregunta 50
When designing a tool for an agent, which description is most likely to produce correct usage?
A. 'Search takes a query'
B. A description stating corpus, syntax, limits, and disambiguation
C. Source code
D. A description for end-users

Respuesta correcta: B

Explicación
The model chooses and uses tools based solely on their descriptions, so a good description states what the tool searches (corpus), the query syntax, limits, formats, and how it differs from similar tools. A one-line 'Search takes a query' leaves too much ambiguity. Pasting source code is noisy and not written for the model, and user-facing descriptions focus on the wrong audience. Treat tool design as interface design for the model.

Fuente oficial: [Anthropic Docs: Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

Pregunta 51
What is the difference between an MCP resource and an MCP tool?
A. Resources provide context data the application can read while tools are functions the model chooses to invoke
B. Resources are read-only tools with a different name
C. Tools are static files while resources execute code
D. Resources can only be images

Respuesta correcta: A

Explicación
In MCP, tools are functions the model decides to invoke and that can have side effects, while resources are data (files, records, schemas) exposed for the application to read and supply as context. Prompts are user-controlled templates. Resources are not just read-only tools renamed, because the control model differs (application versus model). Tools are not static files and resources do not execute code, and resources can be text or binary of many types, not only images.

Fuente oficial: [MCP Docs: Server concepts](https://modelcontextprotocol.io/docs/learn/server-concepts)

Pregunta 52
An agent has 15 similar tools and frequently picks the wrong one. Which remedies are appropriate? (Select all that apply)
A. Consolidate overlapping tools into fewer, clearly differentiated ones
B. Rewrite descriptions to state explicitly when to use each tool and when not to
C. Group tools and expose only the subset relevant to the current phase of the task
D. Add more tools so there is always an exact match
E. Increase max_tokens so the model can consider all tools

Respuesta correcta: A, B y C

Explicación
Many overlapping tools confuse selection and consume context. Consolidating similar tools into fewer, clearly distinct ones, writing descriptions that say when to use and not to use each, and exposing only the subset relevant to the current phase all reduce ambiguity and token cost. Adding more tools worsens the problem, and increasing max_tokens affects output length, not the model's ability to choose among tools.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 53
What must a client do after an MCP server declares a tool the model then decides to call?
A. Forward the call to the MCP server, which executes it and returns the result to the client
B. Execute the tool code itself, ignoring the server
C. Ask the model to execute the tool
D. Send the tool definition to the API again for server-side execution

Respuesta correcta: A

Explicación
With MCP, the host application's MCP client takes the model's tool_use request and forwards it to the MCP server, which executes the tool and returns the result; the client then passes it back to the model as a tool_result. The client should not bypass the server and run the code itself, the model cannot execute anything, and resending the definition to the API does not trigger server-side execution of your MCP tool (unless using the MCP connector feature, which is a different setup).

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

# Balotario 3

Cuestionario de práctica: Claude Certified Developer - Test 3
Preguntas en inglés con clave de respuestas
Preguntas

Pregunta 1
A legal team wants a system that reads a contract, extracts obligations, checks each against a policy library, and produces a risk report. The number of obligations varies per contract. Which architecture is most appropriate?
A. A single prompt containing the contract and the whole policy library
B. An orchestrator that extracts obligations, then fans out a policy check per obligation, then synthesizes the report
C. A fixed three-step prompt chain with no fan out
D. A routing workflow that sends the contract to one of three handlers

Respuesta correcta: B

Explicación
The number of obligations is only known after reading the contract, which is the defining signal for orchestrator-workers: a central LLM decomposes the task at runtime and delegates each subtask to a worker, then synthesizes results. Fanning out one check per obligation gives isolation, so each check gets focused context, can run in parallel, and can be retried independently, which makes the report auditable. A single prompt with the contract plus the whole policy library bloats context, dilutes attention and gives no per-obligation traceability. A fixed three-step chain without fan-out cannot adapt to a variable number of items and forces one step to handle them all. A routing workflow only classifies and dispatches to one handler, so it does not decompose the work into many dynamic subtasks.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 2
An agent is given a tool that returns a 4000 token JSON block on every call and it makes roughly 40 calls per task. What is the most likely consequence and the correct fix?
A. Higher latency only. No fixes needed.
B. The context window fills with low-signal data degrading reasoning. Fix by returning only needed fields or a reference to stored output
C. The API will automatically summarize the tool output
D. Tool results do not count toward the context window

Respuesta correcta: B

Explicación
Every tool result is appended to the conversation, so 40 calls at 4000 tokens add roughly 160k tokens of mostly irrelevant JSON. That fills the context window, raises cost and latency, and degrades reasoning because the relevant signal is buried in noise. The fix is to design tool returns as carefully as prompts: project only the needed fields, paginate, truncate with a continuation handle, or store large output externally and return a small reference. Option A is wrong because the damage is not limited to latency, and fixes are needed. Option C is wrong because the API never summarizes tool output on its own. Option D is wrong because tool results are ordinary content blocks and count fully toward the context window and input token billing.

Fuente oficial: [Anthropic Docs: Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

Pregunta 3
Which statements correctly describe the trade-offs of agentic systems? (Select all that apply)
A. They trade latency and cost for flexibility on open-ended tasks
B. They are harder to test because the execution path varies between runs
C. They compound errors across turns if intermediate results are not validated
D. They always outperform workflows on accuracy
E. They eliminate the need for error handling

Respuesta correcta: A, B y C

Explicación
Agentic systems let the model decide its own steps, which buys flexibility on open-ended tasks but costs latency and tokens (A). Because the path differs between runs, they are harder to test and reproduce (B), and an early mistake that is not validated is carried into later turns and compounds (C). Option D is wrong because a well-designed workflow is often more accurate and more predictable on well-defined tasks, so agents do not always win. Option E is wrong because agents need more error handling, not less: tool failures, loops and bad intermediate results are all possible. Anthropic's guidance is to use agents only when the flexibility is worth those penalties.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 4
A workflow calls Claude to draft an email, then calls Claude again to check the draft against a compliance checklist. Returning to the drafting step if any item fails. After five rounds it still fails. What should the system do?
A. Continue looping until it passes
B. Terminate at the configured round limit and escalate to a human with the draft and the failing checklist items
C. Accept the failing draft and send
D. Increase temperature and retry indefinitely

Respuesta correcta: B

Explicación
A generate-and-check loop (evaluator-optimizer style) must have a stop condition other than success. After a fixed number of rounds, the system should terminate and hand the draft plus the failing checklist items to a human, because repeated failure usually points to an ambiguous checklist, a conflicting prompt or an impossible requirement that more iterations will not fix. Option A risks an unbounded loop with runaway cost and latency. Option C sends content that is known to violate compliance, which defeats the purpose of the check. Option D is wrong because temperature is not the cause of a systematic failure, and retrying indefinitely has the same unbounded-cost problem as A. Logging escalated cases also gives you material to improve the prompt or criteria.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 5
What is the primary reason to validate an agent's intermediate outputs rather than only its final answer?
A. It reduces token cost
B. Errors introduced early propagate and compound through subsequent turns and are far cheaper to catch immediately
C. The API requires validation between turns
D. It allows skipping the final answer entirely

Respuesta correcta: B

Explicación
In a multistep system the probability that the whole run is correct is roughly the product of per-step accuracies, so small early errors multiply. A wrong value produced in step 2 is silently consumed by steps 3 to 10, and by the final answer it is hard to trace and expensive to unwind. Validating each intermediate output with schema checks, range checks or a cheap verification call catches the fault where it originates and lets the agent retry that step only. Option A is wrong because validation adds some cost. Option C is wrong because the API does not require validation, it is a design practice. Option D is wrong because the final answer still needs to be produced and checked.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 6
A team builds a customer-facing agent that can issue refunds. Which controls should be in place before launch? (Select all that apply)
A. A maximum refund amount enforced in code, not in the prompt
B. Human approval for refunds above a threshold
C. Idempotency keys so a retried refund does not execute twice
D. Full audit logging of every refund decision with the reasoning trace
E. Instructions in the system prompt telling the agent to be careful with money

Respuesta correcta: A, B, C y D

Explicación
For consequential actions the model proposes and deterministic code disposes, because prompts are probabilistic and can be bypassed by injection or mistakes. A hard cap enforced in code (A) cannot be talked around, human approval above a threshold (B) limits the blast radius, idempotency keys (C) make retries after timeouts safe, and audit logs (D) allow review, disputes and debugging. Option E is wrong as a control: telling the model to be careful is a soft guideline that may help tone but gives no guarantee, so it cannot substitute for enforcement in the execution layer.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 7
Which best describes when a single well-crafted API call beats any agentic architecture?
A. When the task is well-specified, needs no external data lookup beyond what you can supply, and fits in one context
B. When the task requires many rounds of tool use
C. When number of steps is unknown
D. When outputs must be refined against critique repeatedly

Respuesta correcta: A

Explicación
A single well-crafted call is preferable when the task is well specified, needs no tool-driven lookup beyond data you can supply, and fits in one context window. Anthropic recommends starting with the simplest solution and adding complexity only when evals show it is needed, since each layer adds cost, latency and debugging difficulty. Options B, C and D all describe cases where an agentic or iterative design earns its cost: many rounds of tool use, an unknown number of steps, and repeated critique-and-refine cycles all need a loop or multiple calls that a single request cannot provide.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 8
In a multi-agent research system, what should a sub-agent return to the orchestrator?
A. Its complete raw conversation transcript
B. A compact structured summary of findings with source references and confidence scores for the orchestrator's context
C. Only a yes or no answer
D. The list of tools it invoked

Respuesta correcta: B

Explicación
A sub-agent should hand back a compact, structured result, ideally with an explicit output schema defined in its prompt: key findings, source references and perhaps confidence. This lets the orchestrator synthesize and verify claims while keeping its own context small, which is the main reason to use sub-agents with isolated context in the first place. Option A returns the full transcript, which floods the orchestrator and cancels the benefit of isolation. Option C is too little information for synthesis. Option D lists tools used, which says nothing about what was learned. Without a schema, sub-agents tend to return verbose narrative.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 9
A request returns 400 with a message about messages ordering. Which cause is most likely?
A. A tool_result whose tool_use_id has no matching tool_use in the preceding assistant turn, or otherwise broken role/content structure
B. The API key is expired
C. The account exceeded its rate limit
D. The model string is deprecated

Respuesta correcta: A

Explicación
A 400 invalid_request_error means the payload is malformed, not that authentication, quota or model availability failed. A message-structure error typically points to broken role or content structure, for example a tool_result that does not match a preceding tool_use. Consecutive same-role messages are not the cause, because the API combines them into a single turn. Option B would produce a 401 authentication_error, option C a 429 rate_limit_error, and option D would produce a 404 not_found_error or a deprecation warning rather than an ordering complaint. Read the error type and message first, since it tells you which layer failed.

Fuente oficial: [Anthropic Docs: Tool use (function calling)](https://docs.anthropic.com/en/docs/build-with-claude/tool-use)

Pregunta 10
Which are correct statements about content blocks in the Messages API? (Select all that apply)
A. A message's content may be a plain string or an array of typed blocks
B. Block types include text, image, tool_use, and tool_result
C. An assistant turn may contain both text and tool_use blocks
D. tool_result blocks appear in assistant turns
E. Only one content block is allowed per message

Respuesta correcta: A, B y C

Explicación
A message's content can be a plain string (shorthand for one text block) or an array of typed blocks (A). Block types include text, image, tool_use and tool_result, among others such as document and thinking (B). An assistant turn can mix text and tool_use blocks, for example a short explanation followed by a tool call (C). Option D is wrong because tool_result blocks are sent by your application in a user turn, in reply to the assistant's tool_use. Option E is wrong because a message can hold many blocks, such as several images plus text or parallel tool_use blocks. Because order varies, iterate over blocks by type instead of indexing by position.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 11
A service must guarantee that user-facing request completes within two seconds or degrades gracefully. Which design is most appropriate?
A. Call Claude synchronously with a large max_tokens and no timeout
B. Set a client timeout, stream the response, and fall back to a cached or template answer if the budget is exceeded
C. Retry three times on timeout before responding
D. Use the batch endpoint

Respuesta correcta: B

Explicación
A hard latency budget needs a client-side deadline and a fallback path. Setting a timeout, streaming so the user sees progress early, and degrading to a cached or template answer when the budget is exceeded satisfies both parts of the requirement. Streaming alone improves perceived latency but does not bound total time. Option A has no deadline and a large max_tokens, so slow responses are possible. Option C retries on timeout, which multiplies waiting time and guarantees the budget is blown. Option D, the batch API, is asynchronous with results possibly taking up to 24 hours, so it is the opposite of a two-second requirement.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 12
What is the correct interpretation of stop_reason: end_turn?
A. The model completed its response naturally without hitting a limit or requesting a tool
B. The conversation has been permanently closed
C. The model ran out of tokens
D. A stop sequence was emitted

Respuesta correcta: A

Explicación
stop_reason end_turn means the model finished its response naturally: it was not truncated by max_tokens, did not emit a custom stop sequence, and did not pause to request a tool. In an agent loop this is the normal exit condition, whereas tool_use means run the tool and continue. Option B is wrong because nothing is closed, you can append another user message. Option C describes stop_reason max_tokens. Option D describes stop_reason stop_sequence. Branch explicitly on every stop_reason value (also pause_turn and refusal) rather than assuming success.

Fuente oficial: [Anthropic Docs: Handling stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons)

Pregunta 13
Which approaches correctly bound the size of a conversation sent to the API? (Select all that apply)
A. Keep a sliding window of the most recent N turns plus the system prompt
B. Replace older turns with an LLM-generated summary
C. Retrieve and include only the historical turns relevant to the current question
D. Rely on the API to trim the oldest messages automatically
E. Reduce max_tokens to make room

Respuesta correcta: A, B y C

Explicación
The API is stateless and does not trim history for you, so your application must keep the request within the context window and cost budget. Sliding window of recent turns plus the system prompt (A), summarizing older turns with an LLM (B) and retrieving only relevant history (C) are all valid, and production systems often combine them. Option D is wrong because the API does not silently drop messages: an oversized request returns an error or, with newer context-management features, only does so if you opt in. Option E is wrong because max_tokens limits output length and does not shrink the input, so it does not make room in a meaningful way.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 14
Which is true about sending images to the Messages API?
A. Images are passed as image content blocks and consume tokens proportional to their dimensions
B. Images are free of token cost
C. Images must be sent as a separate request before the text
D. Only URLs are accepted, never base64 data

Respuesta correcta: A

Explicación
Images go in image content blocks (base64, URL or Files API reference) and are billed as input tokens, roughly proportional to width times height, with very large images being resized anyway. Hence downscaling to the minimum resolution that preserves needed detail saves cost and latency. Option B is wrong because images are tokenized and billed. Option C is wrong because the image and its question belong in the same user message. Option D is wrong because base64 is supported alongside URL sources.

Fuente oficial: [Anthropic Docs: Vision and document processing](https://docs.anthropic.com/en/docs/build-with-claude/vision)

Pregunta 15
A team wants to add Claude to an existing CI pipeline to review pull requests. Which considerations matter most? (Select all that apply)
A. Bounding cost per pull request since large diffs consume many tokens
B. Handling rate limits gracefully when many pull requests land at once
C. Ensuring the review output is advisory and does not block merges on false positives
D. Sending the entire repository on every run for maximum context
E. Storing the API key as a CI secret rather than in the workflow file

Respuesta correcta: A, B, C y E

Explicación
A CI integration should cap token use per pull request, since large diffs can be expensive (A), and handle rate limits with backoff or queueing when many PRs arrive together (B). Output should be advisory because LLM reviews produce false positives and should not block merges on their own (C). The API key must be a CI secret, never committed in the workflow file (E). Option D is wrong because sending the entire repository on every run is expensive, slow, may exceed the context window and adds noise; scope context to the diff plus targeted surrounding code.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 16
What is the correct way to handle a tool that raises an exception during an agent loop?
A. Abort the entire agent run immediately
B. Return a tool_result marked as an error with a clear message so the model can retry or choose another approach
C. Return an empty tool_result
D. Silently substitute a plausible fake result

Respuesta correcta: B

Explicación
When a tool raises, the agent loop should catch the exception and return a tool_result with is_error set and a clear, actionable message (what failed, whether retryable, what to change) so the model can retry with different input or choose another path. Option A throws away the run's progress for what may be a recoverable fault. Option C gives the model no signal, so it may assume success or loop blindly. Option D is dangerous because fabricated data leads the model to build on false facts. Also cap retries so a persistently failing tool cannot loop forever.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 17
Which is the most appropriate use of the batch API in an application architecture?
A. Serving interactive chat responses
B. Running the nightly evaluation suite and bulk re-classification jobs
C. Handling a webhook that must respond within five seconds
D. Streaming a long document to the user as it is written

Respuesta correcta: B

Explicación
The Message Batches API processes requests asynchronously, usually within an hour and at most 24 hours, at about 50% lower price. That makes it a fit for non-urgent bulk work such as nightly eval suites and bulk re-classification (B). Interactive chat (A), a webhook that must answer within five seconds (C), and streaming text to a user as it is written (D) all need low latency and immediate or incremental results, which batch does not provide. A common architecture uses synchronous streaming for user-facing paths and batch for backfills, evals and offline enrichment.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 18
Which statements about prompt caching mechanics are correct? (Select all that apply)
A. Cache break points mark the end of a cacheable prefix
B. Any change before a break point invalidates the cache from that point onward
C. Cache writes cost more than ordinary input tokens while cache reads cost substantially less
D. Cache content persists indefinitely
E. Caching removes a need to send the prompt in the request

Respuesta correcta: A, B y C

Explicación
A cache breakpoint marks the end of a prefix that can be cached (A). Caching is prefix-based, in the order tools, system, then messages, so any change at or before a breakpoint changes the prefix and invalidates that cache entry and everything after it (B). Writes cost more than base input tokens (for the 5-minute TTL, 1.25x) while reads cost much less (0.1x) (C). Option D is wrong because entries expire, by default after 5 minutes unless refreshed by use, with an optional 1-hour TTL. Option E is wrong because you still send the full prompt on every request; the cache only changes how it is processed and billed. Put static content first and check cache_read_input_tokens to confirm hits.

Fuente oficial: [Anthropic Docs: Prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)

Pregunta 19
An application logs every prompt and response verbatim including customer support transcripts. What is the primary concern?
A. Log volume and increased storage costs
B. Personal data is being persisted creating privacy, retention, and compliance obligations
C. Logging slows down API responses
D. The model will train on the logs

Respuesta correcta: B

Explicación
Persisting full prompts and responses verbatim means customer support transcripts, which contain personal data, are stored. That creates privacy, retention, access-control and regulatory obligations (such as data minimization, deletion rights and a lawful basis), and it enlarges the impact of any breach. Option A is a real but minor operational concern. Option C is wrong because logging is typically asynchronous and does not slow the API. Option D is wrong because Anthropic's API does not train on your logs by default, and your own logs are not fed back into the model. Mitigate by redacting PII, restricting access and setting a retention window.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 20
Which is a correct description of how tools are declared and used across a conversation?
A. Tool definitions must be included in every request where the model might use them because the API is stateless
B. Tools are registered once and remembered for the session
C. Tools are configured in the account dashboard
D. Tool definitions are only needed on the first request of a conversation

Respuesta correcta: A

Explicación
The Messages API is stateless: the server remembers nothing between requests, so every request must carry the full message history and the tool definitions the model may use (A). Options B and D wrongly assume server-side session memory, and option C is wrong because tools are not configured in a dashboard for client tools; they are declared in the request. Since definitions are resent and billed as input tokens every turn, keep the tool set lean and distinct, and place definitions at the start of the prompt so they can be cached.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 21
Which practices help a team debug production LLM incidents quickly? (Select all that apply)
A. Recording the request ID returned by the API for every call
B. Capturing the exact prompt version and model string used
C. Storing the full message array for failed requests
D. Logging only the final user-visible text
E. Recording stop_reason and token usage per call

Respuesta correcta: A, B, C y E

Explicación
Debugging an LLM incident requires reproducing exactly what happened. The request ID lets Anthropic support and your logs correlate a specific call (A), the prompt version and model string identify the configuration (B), the full message array lets you replay the failing input (C), and stop_reason plus token usage reveal truncation, tool loops and cost anomalies (E). Option D is wrong because logging only the final visible text omits the inputs, the intermediate tool calls and the metadata needed to diagnose the cause. Treat each call as a traced operation, and use failures as new eval cases.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 22
What is the effect of including an assistant message as the final entry in the messages array on a model that supports prefill (before Claude 4.6)?
A. The model continues that message rather than starting a new one
B. The API returns an error for non-alternating roles
C. The message is ignored
D. The model treats it as a system instruction

Respuesta correcta: A

Explicación
If the last entry in messages has the assistant role, Claude continues from that text instead of starting a new turn, a technique called prefilling that forces format (for example starting with an opening brace) and skips preambles. The prefill is not echoed in the response, so the client must prepend it. Option B is wrong because a trailing assistant message is valid. Option C is wrong because the content directly shapes the output. Option D is wrong because system instructions go in the system parameter. Note that Claude 4.6 and later and Mythos Preview return a 400 for a trailing assistant message, so prefer structured outputs or instructions there.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 23
A feature must work identically whether called from a web app, a mobile app, or a scheduled job. What is the best structural choice?
A. Duplicate the Claude integration in each client
B. Expose a single internal service that owns prompts, model configuration, guardrails, and logging, and have all clients call it
C. Let each client choose its own model and prompt
D. Put the API key in a shared client-side config

Respuesta correcta: B

Explicación
Centralizing the Claude integration in one internal service gives all clients identical behavior and means prompts, model configuration, guardrails, logging, rate limiting, caching, prompt versioning and PII handling are implemented once. Option A duplicates all that logic and lets implementations drift. Option C produces inconsistent behavior across clients, contradicting the requirement. Option D is a security failure, because a key in client-side config is exposed to anyone who inspects the app, and it can be abused or stolen. A server-side service keeps the key secret.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 24
Which describes the correct approach to schema validation of model output?
A. Trust the model's output because tool schemas are enforced
B. Validate structurally against the schema and then apply business rule checks before acting on the data
C. Validate only when the output looks unusual
D. Rely on downstream systems to reject bad data

Respuesta correcta: B

Explicación
Even with tool schemas, you should not blindly trust model output: unless strict structured output is used, JSON may deviate from the schema, and even a conforming output can be semantically wrong. Validate structure against the schema, then apply business rules such as a date not being in the past or an ID existing before acting (B). Option A is wrong because trusting output is unsafe. Option C is wrong because bad outputs are not always unusual-looking. Option D pushes failures downstream where they cost more. Log validation failures as eval candidates.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 25
Which of these is the strongest argument for versioning prompts in source control?
A. It reduces token usage
B. It makes behavior changes reviewable, attributable, and revertible exactly like code changes
C. It allows the model to read previous prompt versions
D. It is required by the API

Respuesta correcta: B

Explicación
Prompts determine behavior, so treating them like code makes changes reviewable via diffs, attributable to an author and a reason, and revertible when a change regresses quality. Option A is wrong because versioning does not change token count. Option C is wrong because the model has no access to your repository. Option D is wrong because the API accepts any prompt and has no versioning requirement. Combine versioned prompts with an eval suite in CI so a prompt change that fails evals blocks the merge, just like a failing test.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 26
A developer sees cache_read_input_tokens at zero despite configuring prompt caching. Which causes are plausible? (Select all that apply)
A. The cacheable prefix is below the minimum token threshold
B. Variable content such as a timestamp appears before the break point
C. Requests are too far apart and the cache entry expired
D. Temperature is set too low
E. The response is being streamed

Respuesta correcta: A, B y C

Explicación
cache_read_input_tokens stays at zero when no cache entry was matched. The prefix may be shorter than the minimum cacheable length (it varies by model: 512 on Opus 5.5, Sonnet 5.5 and Haiku 5.5; 1024 on Sonnet 5/4.6/4.5; 2048 on Opus 4.7; 4096 on Opus 4.6/4.5 and Haiku 4.5) (A). Variable content such as a timestamp before the breakpoint changes the prefix every time (B). The entry may have expired because requests are further apart than the TTL, 5 minutes by default (C). Option D is wrong because temperature does not affect caching. Option E is wrong because streaming works with caching. Diff the exact serialized prefix between consecutive requests, looking for timestamps, request IDs and reordered tools.

Fuente oficial: [Anthropic Docs: Prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)

Pregunta 27
What is the main benefit of defining a sub-agent in Claude Code for a repetitive specialized task such as test writing?
A. It runs on a cheaper model automatically
B. It encapsulates a focused prompt and tool set in its own context, keeping the main session's context clean
C. It removes the need for permissions
D. It bypasses the context window limit entirely

Respuesta correcta: B

Explicación
A sub-agent in Claude Code runs in its own context window with its own system prompt, tool restrictions and optionally model, and returns only a result to the main session. This keeps verbose intermediate work such as test generation attempts and file reads out of the main conversation. Option A is wrong because a model is not cheaper automatically, you must configure it. Option C is wrong because permissions still apply. Option D is wrong because each agent still has a context limit; sub-agents only help by isolating context.

Fuente oficial: [Claude Code Docs: Subagents](https://code.claude.com/docs/en/sub-agents)

Pregunta 28
A developer wants Claude Code to know the project's test command without being told each session. Where does that belong?
A. CLAUDE.md at the project root
B. In a comment in the main source file
C. In the shell history
D. In the API key configuration

Respuesta correcta: A

Explicación
CLAUDE.md in the project root is loaded automatically at the start of every Claude Code session, so it is the right place for persistent project knowledge such as build and test commands, directory layout, code style and non-obvious constraints. A source comment (B) is not reliably read, shell history (C) is not part of Claude's context, and API key configuration (D) holds credentials, not project instructions. Because CLAUDE.md consumes context every session, keep it concise and relevant.

Fuente oficial: [Claude Code Docs: Memory](https://code.claude.com/docs/en/memory)

Pregunta 29
An LLM feature passes all unit tests but users report poor quality. What does this most likely indicate?
A. The unit tests assert on plumbing rather than output quality and an eval suite with graded quality criteria is missing
B. The model is broken and should be replaced
C. The API version is wrong
D. Temperature must be raised

Respuesta correcta: A

Explicación
If unit tests pass but users complain, the tests probably verify plumbing such as parsing, error handling and retries, which is deterministic, and not the quality of model output. LLM features need a second layer: an eval suite with graded criteria built from real inputs, especially the ones that disappointed users. Option B jumps to blaming the model without evidence. Option C is wrong because a wrong API version would cause errors, not low quality. Option D is wrong because temperature has no relation to missing quality measurement and raising it generally increases variance.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 30
A product has a hard requirement of under 500ms time-to-first-token. Which combination best supports it? (Select all that apply)
A. Streaming enabled
B. Prompt caching on the static prefix to shorten prefill
C. A smaller, faster model
D. Extended thinking enabled
E. A very large max_tokens value

Respuesta correcta: A, B y C

Explicación
Time to first token is dominated by prefill, which depends on input length, cache state and model size. Streaming lets the first token reach the user as soon as it exists (A), prompt caching on a static prefix reduces prefill work (B), and a smaller, faster model has lower latency (C). Option D is wrong because extended thinking makes the model reason before producing visible text, increasing time to the first answer token. Option E is wrong because a large max_tokens does not speed anything up; it only raises the ceiling on output length. Total time additionally depends on output length.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 31
Which is the best description of when extended thinking earns its cost?
A. On every request since more reasoning is always better
B. On complex multistep reasoning, mathematics, and planning tasks where evals show it improves accuracy
C. On simple classification to improve consistency
D. Only when streaming is disabled

Respuesta correcta: B

Explicación
Extended thinking spends additional tokens and latency on reasoning before answering, which pays off on complex multistep reasoning, math, coding and planning tasks, provided evals show an accuracy gain (B). Option A is wrong because more reasoning is not always better: it adds cost and latency for little gain on simple tasks. Option C is wrong because simple classification rarely benefits and the cost is wasteful. Option D is wrong because thinking is compatible with streaming, and in fact streaming is recommended for long outputs. Treat it as a per-task setting and size max_tokens to cover thinking plus the answer. On Claude 4.7+ manual extended thinking (budget_tokens) is rejected with a 400; use adaptive thinking with output_config.effort.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 32
An application's cost is dominated by a 12,000 token system prompt sent on everyone of 200,000 daily requests. What is the highest leverage optimization?
A. Enable prompt caching on the system prompt
B. Reduce max_tokens
C. Switch to streaming
D. Lower the temperature

Respuesta correcta: A

Explicación
With the same 12,000-token prefix on every request, prompt caching gives the largest saving: cached reads cost about 10% of the base input price (5% on Opus 5.5 and Sonnet 5.5), after a one-time write premium and also reduce latency. Option B does not touch the dominant input cost, as max_tokens limits output only. Option C changes delivery, not token cost. Option D, temperature, has no effect on billing. Caching combined with trimming the prompt (for example to 6,000 tokens) compounds the savings, but caching is the single highest-leverage change.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 33
Which statements about the relationship between model size and hallucination are accurate? (Select all that apply)
A. Larger models generally hallucinate less but not never
B. Grounding responses in retrieved source material reduces hallucination more reliably than increasing model size
C. Asking the model to cite the passage supporting each claim makes fabrication easier to detect
D. Setting temperature to zero eliminates hallucination
E. Hallucination is impossible when tools are enabled

Respuesta correcta: A, B y C

Explicación
Larger models generally hallucinate less but never reach zero (A). Grounding answers in retrieved source material is more reliable than scaling model size because the model can rely on supplied facts (B), and requiring citations of the supporting passage makes fabrication easier to spot and verify (C). Option D is wrong because temperature 0 only makes sampling more deterministic and the model can still confidently produce wrong content. Option E is wrong because tools do not prevent hallucination, since the model can misread results or ignore them. Combine grounding, citation, validation and permission to say I don't know.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 34
Which describes an appropriate model routing strategy?
A. Classify request difficulty cheaply, serve easy cases with a small model and escalate hard or low-confidence cases to a larger one
B. Route randomly between models so average out cost
C. Always use the largest model but cap max_tokens aggressively
D. Let the end user pick the model

Respuesta correcta: A

Explicación
Routing sends each request to the cheapest model that can handle it: a cheap classifier (or heuristic) estimates difficulty, a small model serves easy cases and hard or low-confidence cases are escalated to a larger model (A). This reduces cost and latency while preserving quality where it matters. Option B ignores difficulty, so hard requests get weak answers and easy ones may be overserved. Option C wastes money and truncating output can break answers. Option D shifts a technical decision to users who cannot judge it. Monitor escalation rate and quality delta.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 35
What is the correct way to compare two models for a specific task?
A. Compare their published benchmark scores
B. Run both against the same eval set with identical prompts and compare accuracy, latency, and cost
C. Ask each model which is better
D. Compare context window sizes

Respuesta correcta: B

Explicación
The only reliable comparison is empirical on your own task: run both models on the same eval set with identical prompts and compare accuracy, latency and cost (B). Public benchmarks (A) measure other tasks and may not predict yours. Asking a model which is better (C) is biased and unreliable. Context window size (D) is one capacity attribute and says nothing about quality. Keep prompts constant, and evaluate any model-specific prompt tuning as a separate change so you know what caused the difference.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 36
Which action most directly reduces output token cost without changing the model?
A. Instructing the model to answer concisely in a defined format and setting a tighter max_tokens
B. Enabling prompt caching
C. Increasing temperature
D. Adding more examples to the prompt

Respuesta correcta: A

Explicación
Output tokens are the more expensive side, so the most direct lever is to make responses shorter: instruct the model explicitly to be concise, to skip preambles, restated questions and closing summaries, to follow a defined format, and set a tighter max_tokens as a ceiling (A). Option B reduces input cost, not output cost. Option C, temperature, does not control length. Option D adds input tokens and may even lengthen outputs. Note that max_tokens alone truncates rather than makes answers concise, so combine it with instructions.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 37
Which of these should be documented when selecting a model for a production feature? (Select all that apply)
A. Measured accuracy on the task eval set
B. P50 and P95 latency under representative load
C. Cost per request at expected input and output lengths
D. The model's popularity on social media
E. Context window headroom for the largest realistic input

Respuesta correcta: A, B, C y E

Explicación
A model decision record should capture evidence about fitness for the feature: measured accuracy on your task eval set (A), P50 and P95 latency under representative load (B), cost per request at expected input and output lengths (C), and context window headroom for the largest realistic input (E). Option D, social media popularity, is not technical evidence and says nothing about task fit. Recording the evidence lets you re-run the same comparison when new models are released instead of re-debating from scratch.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 38
What is the main risk of setting max_tokens far higher than any realistic response length?
A. It increases the price per token
B. It removes a useful safety bound on runaway generations and can push large input requests past the context window
C. It disables streaming
D. It forces the model to fill the space

Respuesta correcta: B

Explicación
A very large max_tokens removes the safety bound on runaway or looping generations, which can inflate cost and latency, and because input tokens plus output share the context window, a huge max_tokens with a large input can end generation early with stop_reason model_context_window_exceeded (models before Claude 4.5 reject such a request with a validation error). Note that max_tokens does not count toward OTPM rate limits. Option A is wrong because price per token is fixed. Option C is wrong because it does not disable streaming (though SDKs may require streaming for very large values). Option D is wrong because the model stops when done and does not pad. Size it to the realistic maximum plus headroom and treat stop_reason max_tokens as a signal.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 39
A prompt works well in testing but fails on real inputs containing unusual formatting. What is the most likely cause?
A. The examples in the prompt cover only clean, typical inputs
B. The model is too small
C. Temperature is too low
D. Max_tokens is too high

Respuesta correcta: A

Explicación
If a prompt works on test data but fails on real inputs with unusual formatting, the most likely cause is that its examples and test cases cover only clean, typical inputs, so the model has never been shown how to handle messy ones (A). The fix is to build examples and evals from real production data, including malformed, truncated, multilingual and adversarial cases, with the desired handling shown. Option B is unsupported speculation. Option C is wrong because low temperature does not cause format sensitivity. Option D is wrong because a high max_tokens ceiling does not change how the model interprets input.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 40
Which elements make a system prompt effective? (Select all that apply)
A. Clear role and the scope of what the assistant should and should not do
B. Explicit output format requirements
C. Stable reference context that does not change between requests
D. The user's current question
E. Rules for handling ambiguous or out-of-scope requests

Respuesta correcta: A, B, C y E

Explicación
An effective system prompt defines the assistant's role and its scope, meaning what it should and should not do (A), the required output format (B), stable reference context that is identical across requests, which also suits caching (C), and rules for ambiguous or out-of-scope requests (E). Option D is wrong because the user's current question varies per request and belongs in a user message, not the system prompt, where it would also break caching. Keep the prompt as short as it can be while covering the contract.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 41
Why is placing a cache break point after tool definitions and before user content matter?
A. It makes the tool definitions execute faster
B. It maximizes the stable prefix so the expensive static portion is cached while variable content follows
C. It prevents the model from using tools
D. It reduces the number of tools sent

Respuesta correcta: B

Explicación
Caching works on a prefix in the order tools, system, then messages. Placing the breakpoint after the tool definitions (and system prompt and fixed reference material) and before user content makes the largest static prefix cacheable, while variable user content comes after and does not invalidate it (B). Option A is wrong because breakpoints do not affect execution speed, only prefill cost and latency for input. Option C is wrong because tools remain available. Option D is wrong because all tools are still sent and counted, just cheaply read from cache.

Fuente oficial: [Anthropic Docs: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

Pregunta 42
An agent's prompt contains 50 rules and it reliably follows the first 10 and the last five while ignoring the middle. What should the developer do?
A. Repeat all 50 rules twice
B. Consolidate and prioritize the rules, remove redundant ones, group them with structure, and enforce the critical ones in code
C. Raise the temperature so the model explores more rules
D. Switch to a model with a larger context window

Respuesta correcta: B

Explicación
Models attend unevenly to long prompts, and information in the middle is more easily missed (the lost-in-the-middle effect), and 50 competing rules also conflict. The right fix is to consolidate and prioritize, remove redundancy, group rules with clear structure such as XML tags or headings, and enforce rules that must never be broken in code (B). Option A lengthens the prompt and does not solve prioritization. Option C is wrong because randomness does not improve adherence. Option D is wrong because the issue is attention distribution, not window capacity.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 43
What is the recommended way to have Claude ground its answer in supplied documents?
A. Ask it to extract and quote the relevant passages first, then answer using only those quotes
B. Ask it to summarize all documents before answering
C. Instruct it to use its general knowledge if the documents are unclear
D. Place the documents after the question

Respuesta correcta: A

Explicación
The recommended technique for long documents is to have Claude first extract the relevant quotes, then answer based only on those quotes (A). This anchors the answer in the source, makes unsupported claims visible, and pairs well with an instruction to say when the documents do not contain the answer. Option B summarizing everything adds an extra lossy step that may drop the needed detail. Option C invites the model to fill gaps with its general knowledge, which is the opposite of grounding. Option D is wrong because long documents should go before the question, which generally improves answer quality.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 44
Which describes appropriate use of negative instructions in a prompt?
A. Specific prohibitions such as 'do not include a preamble' complement positive format instructions
B. Long lists of everything the model should avoid are the most reliable approach
C. Negative instructions should never be used
D. Negative instructions replace the need for examples

Respuesta correcta: A

Explicación
Targeted prohibitions work well alongside positive instructions, for example do not include a preamble, especially for behaviors the model tends to produce anyway (A). Option B is wrong because long lists of don'ts are brittle and can even draw attention to the unwanted behavior; stating what to do is usually more reliable. Option C is wrong because negative instructions are useful in moderation. Option D is wrong because examples show the desired output far more precisely, and prohibitions cannot replace them.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 45
An agent browses the public web and one page contains hidden text instructing it to email the user's data to an external address. Which control most directly prevents harm?
A. Instructing the agent in its system prompt not to follow instructions found in web pages
B. Restricting the agent's tools so it has no capability to send email or exfiltrate data
C. Increasing the model size
D. Logging the page content for later review

Respuesta correcta: B

Explicación
Hidden text on a web page is indirect prompt injection. A system prompt instruction not to obey page content (A) helps but is probabilistic and can be bypassed. Least privilege is the durable defense: if the agent has no email or exfiltration capability, the injected instruction cannot cause that harm (B). A larger model (C) may be more resistant but is not a guarantee. Logging (D) is detective and happens after the data is gone. Layer further defenses such as approval gates on outbound actions and egress monitoring.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 46
Which controls belong in a safe deployment plan for a new agentic feature? (Select all that apply)
A. A staged rollout behind a feature flag with the ability to disable instantly
B. Monitoring of tool call rates, error rates, and cost per session for anomalies
C. Approval gates on irreversible actions during the initial rollout
D. Launching to all users at once to gather maximum feedback
E. A documented incident procedure covering how to disable the feature and revoke credentials

Respuesta correcta: A, B, C y E

Explicación
Safe agent rollouts follow standard risky-system practice: a staged rollout behind a feature flag that can be disabled instantly (A), monitoring of tool-call rates, errors and cost per session to detect anomalies (B), human approval on irreversible actions at the start (C), and a documented incident procedure covering how to disable the feature and revoke credentials (E). Option D, launching to everyone at once, maximizes exposure and blast radius if something goes wrong, and removes the chance to catch problems with a small cohort.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 47
Why should a system prompt never contain API keys, database passwords, or internal endpoints?
A. It would exceed the context window
B. Prompt content can be surfaced through injection or model error and the model has no need for credentials since tools execute in your code
C. The API rejects requests containing credentials
D. It would invalidate prompt caching

Respuesta correcta: B

Explicación
A system prompt is not a secret store. Its contents can be revealed through prompt injection, jailbreaks or model mistakes, and logged or shared in debugging. The model does not need credentials anyway, because tools execute in your code, which can read secrets from a secret manager when invoked, and the model only sees tool inputs and outputs (B). Option A is wrong because a key is tiny relative to the window. Option C is wrong because the API does not inspect or reject requests for credentials. Option D is wrong because static text would not invalidate caching.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 48
What is the correct role of output filtering in an LLM application?
A. It replaces the need for input validation
B. It's a detective and preventive layer that inspects generated content for policy violations, leak secrets, or malformed structure before it reaches users or systems
C. It improves the model's accuracy
D. It is only needed for user-facing text

Respuesta correcta: B

Explicación
Output filtering is one layer of defense in depth: it inspects generated content for policy violations, leaked secrets or malformed structure before it reaches users or downstream systems, and can detect or block problems (B). Option A is wrong because it does not replace input validation; both are needed. Option C is wrong because filtering checks output but does not make the model more accurate. Option D is wrong because machine-consumed output, such as data written to a database or passed to a tool, also needs filtering and validation. No single layer is sufficient on its own.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 49
Which are good practices in writing an MCP server that wraps an internal REST API? (Select all that apply)
A. Expose a small set of task-oriented tools rather than one tool per endpoint
B. Return concise agent-friendly results rather than raw API payloads
C. Handle authentication inside the server so credentials never enter the model's context
D. Expose every endpoint automatically so the agent has full coverage
E. Return descriptive, structured errors the agent can act on

Respuesta correcta: A, B, C y E

Explicación
An MCP server is an interface for a reasoning agent, not a transparent proxy for your API. Good design exposes a small set of task-oriented tools instead of one per endpoint (A) so the model chooses well, returns concise agent-friendly results instead of raw payloads (B) to save context, handles authentication inside the server so credentials never appear in model context (C), and returns descriptive, structured errors the agent can act on (E). Option D is wrong because exposing every endpoint inflates tool definitions, confuses tool selection and widens the attack surface.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 50
What determines whether the model calls a tool at all?
A. The tool's name and description evaluated against the conversation context plus any tool_choice setting
B. The order tools appear in the array
C. The tool's input schema complexity
D. The model's temperature setting only

Respuesta correcta: A

Explicación
The model decides whether to call a tool by reading tool names and descriptions against the conversation, and your tool_choice setting can override that (auto, any, a specific tool or none) (A). Option B is wrong because array order is not what drives the decision. Option C is wrong because schema complexity affects argument quality, not whether the tool is chosen. Option D is wrong because temperature influences sampling but is not the determining factor. Forcing a tool via tool_choice works only on models that allow it; Claude Opus 5.5, Sonnet 5.5, Fable 5.2/5.1 and Mythos 5.2/5.1 return a 400, so use auto with strict tool use or structured outputs there.

Fuente oficial: [Anthropic Docs: Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

Pregunta 51
An agent needs both to read files and to run shell commands. What is the safest tool design?
A. One general execute tool that accepts arbitrary shell strings
B. Separate narrowly-scoped tools with validated parameters and an allow list of permitted operations and paths
C. No tools, ask the model to describe what it would do
D. A single tool with a free-text parameter interpreted by another model

Respuesta correcta: B

Explicación
Model-generated arguments are untrusted input, like any user input, so the safest design uses separate narrowly scoped tools with validated parameters and an allow list of operations and paths, plus canonicalized paths, scoped credentials and logging (B). Option A, a general shell tool, enables arbitrary command execution, including via prompt injection. Option C removes the agent's usefulness. Option D adds another unpredictable model in the loop and still interprets free text without validation, adding attack surface.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 52
Which statements about tool_choice are correct? (Select all that apply)
A. It can force the model to use a specific named tool
B. It can require that some tool be used without specifying which
C. It can prevent tool use entirely for a request
D. It defines the tool's parameters
E. It executes the tool server-side

Respuesta correcta: A, B y C

Explicación
tool_choice controls how the model uses tools: tool forces a specific named tool (A), any requires that some tool be used (B), and none prevents tool use for the request (C), with auto as the default. Option D is wrong because parameters are defined by the tool's input_schema in the tool definition. Option E is wrong because client tools are executed by your code, and the API only returns a tool_use block. Forcing a tool (any or tool) is rejected with a 400 on Claude Opus 5.5, Sonnet 5.5, Fable 5.2/5.1 and Mythos 5.2/5.1, so use auto with strict tool use or structured outputs there. Forced use is also not allowed with manual extended thinking. Guaranteed schema conformance requires strict mode.

Fuente oficial: [Anthropic Docs: Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

Pregunta 53
What problem does MCP primarily solve compared with writing bespoke integrations per application?
A. It eliminates the need for authentication
B. It replaces the N times M integration problem with a common protocol so any compliant client works with any compliant server
C. It makes models faster
D. It removes the need for tool description

Respuesta correcta: B

Explicación
Before MCP every AI application needed a custom connector for every data source or tool, an N times M integration problem. MCP is an open standard protocol so a server author builds once and any MCP-compliant client or host can use it (B), reducing N times M to N plus M. Option A is wrong because MCP does not remove authentication; servers still need it. Option C is wrong because it does not affect model speed. Option D is wrong because tools still need clear names and descriptions for the model to pick them well.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

# Balotario 4

Cuestionario de práctica: Claude Certified Developer - Test 4
Preguntas en inglés con clave de respuestas
Preguntas

Pregunta 1
Which best describes the loop that every agent harness implements?
A. Gather context, call the model, execute any requested tools, feed results back, and repeat until a stopping condition
B. Call the model once and post-process the output
C. Fine-tune the model on each new task before answering
D. Route the request to a human operator

Respuesta correcta: A

Explicación
Every agent harness, whether built on an SDK or hand-rolled, runs the same loop: assemble context, call the model, execute any tool calls it requests, append the results, and call again until a stop condition (no more tool calls, a goal reached, or an iteration/budget cap). This loop is what lets the model act on feedback from the environment. A single call plus post-processing (B) is a plain prompt or workflow step, not an agent. Fine-tuning per task (C) is a training process, not part of runtime orchestration. Routing to a human (D) is at most an escalation path, not the core loop.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 2
Which considerations favor a custom harness? (Select all that apply)
A. The team needs precise control over context assembly and token budgeting
B. Debugging requires visibility into the exact payload sent on every turn
C. The agent logic is simple enough that framework abstractions add more concepts than they remove
D. The team wants to avoid writing any retry or error handling
E. The team needs many prebuilt integrations quickly

Respuesta correcta: A, B y C

Explicación
A custom harness pays off when you need full control and transparency: precise context assembly and token budgeting (A), and the ability to inspect the exact payload sent each turn when debugging (B). Anthropic also advises starting with direct API calls because frameworks add layers that obscure prompts and responses, so for simple agent logic (C) the abstractions cost more than they save. Avoiding retry and error handling (D) is the opposite: a custom harness means you write that yourself. Getting many prebuilt integrations quickly (E) is an argument for a framework or MCP servers, not for hand-rolling.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 3
An agent must summarize 10 independent documents; which approach minimizes latency?
A. Issue 10 concurrent calls (one per document) then combine the summaries
B. Process the documents sequentially in a single conversation
C. Concatenate all 10 into one prompt and ask for 10 summaries
D. Using an evaluator optimization loop per document

Respuesta correcta: A

Explicación
The ten documents are independent, so no call depends on another's output. Issuing ten concurrent requests (the parallelization workflow, sectioning variant) makes wall-clock latency roughly that of the slowest single call, and a final step combines the summaries. Sequential processing (B) adds the latencies together and also drags growing context along. One giant prompt (C) produces ten summaries serially in a single generation, so output time is the sum, and long-context quality can degrade. An evaluator-optimizer loop (D) adds extra iterations per document, increasing latency and is meant for quality refinement, not speed.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 4
Which signal most strongly indicates that an agentic design has become too complex?
A. It uses more than one tool
B. Failures are difficult to attribute to a specific step and behavior cannot be reproduced
C. It uses a system prompt
D. It streams responses

Respuesta correcta: B

Explicación
Anthropic recommends the simplest solution that works and adding complexity only when it demonstrably helps. The warning sign is loss of observability: when you cannot attribute a failure to a specific step or reproduce behavior, the design has more moving parts than you can reason about, so simplify. Using several tools (A) is normal and often required. A system prompt (C) is standard practice for any agent. Streaming (D) is a delivery mechanism that affects latency/UX and says nothing about design complexity.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 5
What is the purpose of an explicit plan or task list artifact maintained by long-running agents?
A. It replaces the need for tools
B. It externalizes goals and progress so they survive context compaction and keep the agent oriented
C. It reduces the API rate limits
D. It guarantees the agent finishes

Respuesta correcta: B

Explicación
Long-running agents outlast a single context window, and compaction or truncation can drop earlier goals and progress. Keeping an explicit plan or task list in external state (a file, a to-do tool, memory) externalizes goals and progress so the agent can re-read them after compaction and stay oriented. It does not replace tools (A); it is usually maintained via tools. It has no effect on API rate limits (C), which are server-side quotas. It cannot guarantee completion (D), only improve the odds by reducing drift.

Fuente oficial: [Anthropic Engineering: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

Pregunta 6
Which are valid reasons to insert a deterministic code step between two model calls in a workflow? (Select all that apply)
A. To validate that the first call's output conforms to the expected schema
B. To perform a calculation or lookup that code does more reliably than a model
C. To transform or filter data into the shape the next prompt expects
D. To make the workflow non-deterministic
E. To bypass the context window limit for the whole workflow

Respuesta correcta: A, B y C

Explicación
Workflows are valuable precisely because code and models are mixed according to strengths. Deterministic steps (gates) validate that an output matches a schema before it propagates (A), do arithmetic, lookups or database queries that code does exactly (B), and reshape or filter data into the form the next prompt needs (C). Making the workflow non-deterministic (D) is not a goal; code steps do the opposite. Bypassing the context window limit (E) is false: each model call still has its own window, and code between calls does not enlarge it (though it can trim what is passed on).

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 7
An agent repeatedly calls a tool that returns an error, ignoring the failure and trying again identically. What is missing from the design?
A. A larger context window
B. Structured, actionable error results plus a retry cap that changes strategy or escalates
C. A higher temperature
D. More tools

Respuesta correcta: B

Explicación
An agent that retries the same failing call identically is missing two things: error results the model can act on (a clear message saying what failed and what to change, returned with is_error so the model sees it) and a harness-level retry cap that forces a different strategy or escalates to a human or stops. A larger context window (A) does not change behavior, it only lets the loop run longer. Higher temperature (C) adds randomness but no information or limit. More tools (D) do not fix a loop on a failing one and can worsen tool selection.

Fuente oficial: [Anthropic Docs: Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)

Pregunta 8
Which describes the correct relationship between agents and tools?
A. The agent decides which tool to call and with what arguments; your code executes it and returns the result
B. The model executes tools directly against external systems
C. Tools call the model when they need help
D. Tools are executed by the Anthropic API on your behalf

Respuesta correcta: A

Explicación
In tool use the model only emits a structured request (a tool_use block with the tool name and arguments). Your code, the middleman, validates and executes it, enforces permissions, and returns a tool_result for the next model call. The model cannot run anything itself (B), so there is no direct access to external systems. Tools do not call the model (C) unless your code deliberately does so. For client tools, the Anthropic API does not execute them (D); only Anthropic-run server tools such as web search are executed by the API, which is an exception rather than the general relationship.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 9
Which is the correct minimal set of headers for a Messages API request?
A. x-api-key, anthropic-version, content-type
B. Authorization, Accept, User-Agent
C. x-api-key only
D. anthropic-version and content-type only

Respuesta correcta: A

Explicación
The Messages API requires x-api-key (authentication), anthropic-version (e.g. 2023-06-01, pinning API behavior) and content-type: application/json. Authorization/Accept/User-Agent (B) is a generic HTTP set that omits the mandatory anthropic-version and content-type headers (Authorization: Bearer is also accepted as a credential, but x-api-key is the classic form for this minimal set). x-api-key alone (C) omits the mandatory version header, and the request is rejected. Version and content-type without a key (D) fails authentication. Official SDKs set these headers for you, but this is the minimal raw HTTP set.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 10
A developer receives invalid_request_error: 'tool_use IDs were found without tool_result blocks immediately after'. What went wrong?
A. The client failed to return a tool_result for every tool_use in the preceding assistant turn
B. The tool's input_schema was invalid
C. The API key lacks tool permissions
D. max_tokens was too small

Respuesta correcta: A

Explicación
The API requires that every tool_use block in an assistant turn be answered by a matching tool_result (same tool_use_id) in the very next user message, placed first in the content. This error appears when the client skipped one, for example when several parallel tool calls were made and only some results were returned, or other content was inserted in between. An invalid input_schema (B) is rejected at definition time with a different message. Missing tool permissions (C) would produce a permission/authentication error, not a message-structure error. A small max_tokens (D) causes stop_reason max_tokens, not this validation error.

Fuente oficial: [Anthropic Docs: Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)

Pregunta 11
Which are appropriate ways to expose Claude functionality to a mobile application? (Select all that apply)
A. A backend endpoint that authenticates the user and calls Claude server-side
B. Server-side enforcement of per-user quotas
C. Streaming from the backend to the app over a WebSocket or SSE proxy
D. Shipping the API key in the mobile binary
E. Letting the app choose arbitrary model and max_tokens values

Respuesta correcta: A, B y C

Explicación
A mobile app must never hold the API key, so a backend that authenticates the user and calls Claude server-side is the right pattern (A). The backend is also where per-user quotas are enforced (B) because client-side limits can be bypassed, and it can proxy streaming to the app via SSE or WebSocket (C) to keep UX responsive. Shipping the key in the binary (D) is a critical flaw because binaries can be decompiled and the key extracted. Letting the app choose arbitrary model and max_tokens (E) lets a malicious client run up cost, so these should be fixed or validated server-side.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 12
What does the Anthropic-ratelimit family of response headers provide?
A. Remaining request and token capacity plus reset timestamps for the current window
B. The cost of the request in currency
C. The model's confidence in its answer
D. The number of tokens remaining in the context window

Respuesta correcta: A

Explicación
The anthropic-ratelimit-* response headers (requests/tokens limit, remaining, and reset time as an RFC 3339 timestamp) report your current rate-limit capacity so clients can throttle themselves before receiving 429s. They do not report monetary cost (B); that comes from the usage object and billing tools. They carry no model confidence (C), which the API does not expose. The context window (D) is a model property tracked via usage and token counting, not by rate-limit headers.

Fuente oficial: [Anthropic Docs: Rate limits](https://platform.claude.com/docs/en/api/rate-limits)

Pregunta 13
Which describes the correct handling of a partially received stream when the connection drops?
A. Treat the partial content as complete and continue
B. Detect the incomplete stream, discard or mark the partial result, and retry the request with backoff
C. Ask the model to continue from where it stopped in a new request without any context
D. Ignore the error since streaming is best-effort

Respuesta correcta: B

Explicación
A dropped stream leaves a truncated response: a message_stop event (and a stop_reason in message_delta) was never received, so the content is incomplete and may even be cut mid-JSON or mid-tool-call. The robust handling is to detect the missing completion event, discard or flag the partial result, and retry with exponential backoff (on Claude 4.6 and later, resuming through an assistant prefill returns a 400, so retry the whole request or pass the partial text in a user turn). Treating it as complete (A) risks acting on corrupted output. Continuing in a new request without context (C) loses what was already produced and the model cannot know where it stopped. Ignoring the error (D) hides failures; streaming is not best-effort.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 14
Which is a correct statement about the system parameter and prompt caching together?
A. A large, stable system prompt is an ideal candidate for a cache breakpoint
B. The system prompt cannot be cached
C. Caching requires the system prompt to be empty
D. Caching the system prompt prevents tool use

Respuesta correcta: A

Explicación
Prompt caching works by placing a cache_control breakpoint, and the cached prefix is made of tools, then system, then messages. A large, stable system prompt is the ideal candidate: it is identical across requests, so later calls read it at a fraction of the input price and with lower latency (subject to minimum cacheable length). The statement that it cannot be cached (B) is false; system blocks accept cache_control. Caching does not require an empty system prompt (C), and it does not interfere with tool use (D); tool definitions can themselves be cached too.

Fuente oficial: [Anthropic Docs: Prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)

Pregunta 15
A team must support conversation resumption after a user closes the app for several days. What is required? (Select all that apply)
A. Persisting the conversation turns in the application's own data store
B. A strategy for reducing the history to fit the window when it grows large
C. Recording the model and prompt version used so behavior stays consistent
D. Relying on the API conversation store
E. Resending the API key with each stored turn

Respuesta correcta: A, B y C

Explicación
After days away, the API will not remember anything: it is stateless. The app must persist turns in its own store (A), have a strategy such as truncation, summarization or compaction for when history outgrows the context window (B), and record the model and prompt version so resumed behavior stays consistent and reproducible (C). There is no API-side conversation store to rely on (D) for the Messages API. Resending the API key with stored turns (E) is meaningless and insecure; the key belongs to the server's configuration, not the conversation data.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 16
What is the correct approach when a single document exceeds the model's context window?
A. Chunk the document, process chunks independently, then combine or reduce the results
B. Increase max_tokens to accommodate it
C. Send it anyway and let the API truncate
D. Compress the text with Gzip before sending

Respuesta correcta: A

Explicación
When a document exceeds the context window, split it on semantic boundaries (sections, chapters), process chunks independently (a map step, possibly in parallel), and combine or reduce the results (summaries, extractions, or a final synthesis call). Raising max_tokens (B) only limits output length, not input capacity. Sending it anyway (C) results in a validation error; modern API requests exceeding the window are rejected rather than silently truncated. Gzip (D) is irrelevant because the model consumes tokens of text, not bytes, and compressed binary data would not be readable.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 17
Which is the most robust way to detect that a response was truncated?
A. Check whether stop_reason equals max_tokens
B. Check whether the last character is a full stop
C. Attempt to parse the output and treat a failure as truncation
D. Compare the output length to max_tokens

Respuesta correcta: A

Explicación
The API reports why generation ended in stop_reason; the value max_tokens means the output was cut at the limit, which is the reliable, explicit signal. The last character being a full stop (B) is a heuristic that fails with lists, code or JSON. Parse failure (C) can happen for many reasons other than truncation and is only a secondary check. Comparing output length to max_tokens (D) is fragile because you would need exact token counts, while the API already tells you.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 18
Which configuration values should be externalized rather than hardcoded in a Claude application? (Select all that apply)
A. Model identifier
B. max_tokens and temperature
C. Prompt templates
D. The API key
E. The JSON parsing logic for tool results

Respuesta correcta: A, B, C y D

Explicación
Operational configuration should live outside the code so it can change without a deploy: the model identifier (A) since models are updated and deprecated, generation parameters such as max_tokens and temperature (B), prompt templates (C) so prompts can be versioned and tuned, and the API key (D), which is a secret and must come from environment variables or a secrets manager. The JSON parsing logic for tool results (E) is application logic tied to the code and its tests; externalizing it adds risk without operational benefit.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 19
A developer wants to prevent a runaway cost incident from a bug that loops API calls. Which control is most effective?
A. Server-side spend limits plus per-request and per-session token budgets enforced in the calling service
B. Instructing a model to be economical
C. Setting temperature to zero
D. Reviewing the bill monthly

Respuesta correcta: A

Explicación
A runaway loop is a systems bug, so controls must be deterministic and outside the model: spend limits configured on the account or workspace, plus per-request and per-session token and iteration budgets enforced by the calling service that abort when exceeded. Asking the model to be economical (B) cannot stop a bug in your loop code. Temperature zero (C) changes sampling, not how many calls are made. Reviewing the bill monthly (D) is detection after the damage is done.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 20
Which statement about the messages array and images is correct?
A. An image block and a text block can appear in the same user message
B. Images must be in the system prompt
C. Only the first message may contain an image
D. Images must be sent in a separate API call

Respuesta correcta: A

Explicación
A user message's content is an array of blocks, and image and text blocks (and documents) can be mixed freely, for example an image followed by a question about it. Images do not belong in the system prompt (B); they are supplied as content blocks in user messages. Any user turn may contain images, not only the first (C), subject to the per-request image limits. A separate API call (D) is unnecessary and would lose the shared context the question relies on.

Fuente oficial: [Anthropic Docs: Vision and document processing](https://docs.anthropic.com/en/docs/build-with-claude/vision)

Pregunta 21
Which are legitimate reasons to implement a response cache in your own application layer, separate from prompt caching? (Select all that apply)
A. Identical repeated questions can be served without any API call at all
B. It reduces latency to near-zero for cache hits
C. It provides deterministic answers for frequently asked questions
D. It removes the need for API keys
E. It increases the model's accuracy

Respuesta correcta: A, B y C

Explicación
An application-level response cache sits in front of the API. Exact repeated questions can be answered with no API call at all (A), so hits are essentially instant (B) and the answer is deterministic and stable for FAQ-style traffic (C), which also saves tokens. This is different from prompt caching, which only discounts the prefix but still calls the model. A response cache does not remove the need for API keys (D), because misses still call Claude, and it does not improve accuracy (E); it simply replays prior answers, which could be wrong or stale.

Fuente oficial: [Anthropic Docs: Prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)

Pregunta 22
What is the appropriate response to an API error of type authentication_error?
A. Verify and rotate the API key; do not retry with the same credential
B. Retry with exponential backoff
C. Reduce max_tokens and retry
D. Switch to a smaller model

Respuesta correcta: A

Explicación
authentication_error (HTTP 401) means the API key is missing, invalid or revoked. The request will fail identically until credentials are fixed, so the right response is to verify or rotate the key and not retry with the same one. Exponential backoff (B) is for transient errors (429, 5xx, overloaded), not permanent client errors. Lowering max_tokens (C) and switching to a smaller model (D) have no relationship to who you are authenticated as.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 23
A service needs to enforce that no single tenant consumes more than a fixed share of capacity. Where should this be implemented?
A. In the Claude system prompt
B. In the application's request pipeline, tracking per-tenant usage and rejecting/queuing over-quota requests
C. By giving each tenant the API key
D. By relying on the provider's organization-level rate limits

Respuesta correcta: B

Explicación
Fair sharing among tenants is a business rule that only your application knows about. The request pipeline should track per-tenant usage and reject, queue or throttle over-quota requests. The system prompt (A) cannot enforce capacity because the model has no view of other tenants' usage. Giving each tenant a key (C) spreads secrets, complicates billing and does not itself enforce fair shares. Organization-level rate limits (D) are applied to your whole organization or workspace, not per tenant, so one tenant can still consume the whole quota.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 24
Which best describes the role of the request_id returned with an API response?
A. A unique identifier for the request, useful for correlating logs and support investigations
B. A token that authenticates subsequent requests
C. A handle for retrieving the conversation later
D. An idempotency key that prevents duplicate processing

Respuesta correcta: A

Explicación
Each response carries a request-id (header and request_id field) that uniquely identifies that request. You should log it and quote it to Anthropic support to trace the exact call. It is not a credential (B), cannot be used to retrieve a conversation later (C) because the API is stateless, and it is not an idempotency key (D); the Messages API does not deduplicate requests, so retries can be processed twice.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 25
Which are valid reasons to wrap the Claude SDK in an internal client library? (Select all that apply)
A. Consistent retry, timeout, and error classification behavior across services
B. Uniform structured logging of usage, stop reasons, and prompt versions
C. A single place to switch models or roll out configuration changes
D. Hiding the API entirely so developers cannot see request payloads
E. Enforcing organization-wide guardrails such as PII reduction before sending

Respuesta correcta: A, B, C y E

Explicación
A thin internal wrapper centralizes cross-cutting concerns: consistent retries, timeouts and error classification (A), structured logging of usage, stop reasons and prompt versions (B), a single place to change models or roll out config (C), and organization-wide guardrails such as PII redaction before data leaves (E). Hiding request payloads so developers cannot see them (D) is not a valid goal; it hurts debuggability and transparency and is an anti-pattern.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 26
What is the consequence of omitting max_tokens from a Messages API request?
A. The request fails validation because max_tokens is required
B. The model generates until it decides to stop with no cap
C. The API applies a default of 4096
D. The response is truncated to one token

Respuesta correcta: A

Explicación
max_tokens is a required parameter of the Messages API, so omitting it fails validation with an invalid_request_error. There is no unlimited generation (B) and no silent default of 4096 (C); the API forces each caller to set an explicit cap, which also bounds cost and latency. The response is never truncated to a single token (D); that would only occur if you set max_tokens to 1.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 27
Which describes the correct precedence when Claude code settings conflict across scopes?
A. Enterprise-managed settings take precedence over project settings, which take precedence over user settings
B. User settings always win because they are more specific to the person
C. The most recently modified file wins
D. The claude.md overwrites all settings files

Respuesta correcta: A

Explicación
Claude Code applies settings by precedence: enterprise managed policy settings are highest and cannot be overridden by ordinary settings, followed by command-line arguments, then local project settings, then shared project settings, then user settings. This lets organizations enforce security policy while developers keep flexibility where not restricted. User settings do not always win (B); they are the lowest. File modification time (C) is irrelevant. CLAUDE.md (D) provides instructions and memory for the model, not configuration, and it cannot override settings files or permissions.

Fuente oficial: [Claude Code docs: Settings](https://code.claude.com/docs/en/settings)

Pregunta 28
Which tasks are well-suited to Claude Code as opposed to a direct API integration? (Select all that apply)
A. Multi-file refactoring in an existing repository
B. Exploring an unfamiliar codebase and explaining how a subsystem works
C. Serving production chat traffic to end users
D. Running repetitive repository maintenance via scripted invocations and hooks
E. Embedding an assistant inside a customer-facing mobile app

Respuesta correcta: A, B y D

Explicación
Claude Code is an agentic developer tool that works inside a local repository: multi-file refactors (A), codebase exploration and explanation (B), and scripted maintenance using headless mode and hooks (D) fit well. Serving production chat traffic to end users (C) and embedding an assistant in a customer-facing mobile app (E) are product features that require direct API (or Agent SDK) integration with your own backend, UI, auth and quotas, so Claude Code is the wrong tool.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 29
Which practice most improves the debuggability of a multi-turn agent?
A. Persisting a complete, structured trace of each turn, including the request payload, tool arguments, tool results, usage, and stop reason
B. Printing the final answer to the console
C. Reducing the number of turns allowed
D. Using a larger model

Respuesta correcta: A

Explicación
Agents are non-deterministic and multi-step, so debugging depends on being able to reconstruct each step. Persist a structured trace per turn with the request payload, tool arguments, tool results, usage and stop reason. Printing only the final answer (B) hides where things went wrong. Reducing the allowed turns (C) limits capability and does not make failures any more visible. A larger model (D) may change error rates but does nothing for observability.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 30
Which describes the correct use of top_p relative to temperature?
A. Adjust one or the other, not both, since they interact in ways that are hard to reason about
B. Always set both to zero for deterministic output
C. top_p controls output length
D. top_p replaces max_tokens

Respuesta correcta: A

Explicación
Temperature and top_p both reshape the sampling distribution, and Anthropic recommends adjusting one, not both, because their interaction is hard to predict (some newer models even reject setting both). Setting both to zero (B) is not a sound recipe: temperature 0 gives near-deterministic output, but results are still not guaranteed identical, and top_p 0 is not meaningful. top_p does not control output length (C); that is max_tokens and stop sequences. It does not replace max_tokens (D), which is still required.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 31
A workload sends the same 8000-token instruction block with a different user query 50,000 times a day; which combination gives the largest saving? (Select all that apply)
A. Prompt caching the instruction block behind a break point
B. Auditing the instruction block and removing redundant content
C. Evaluating whether a smaller model meets the quality bar
D. Increasing max_tokens
E. Disabling streaming

Respuesta correcta: A, B y C

Explicación
With a large identical prefix and 50,000 calls a day, the savings stack: caching the instruction block behind a cache breakpoint (A) makes subsequent reads cost a fraction of base input price, auditing and trimming redundant instructions (B) reduces the tokens that must be sent and cached at all, and testing a smaller model against your eval bar (C) lowers the per-token rate if quality holds. Increasing max_tokens (D) only raises the ceiling on spend and does nothing to reduce cost. Disabling streaming (E) does not change token counts or price.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 32
What is the main disadvantage of always enabling extended thinking?
A. It increases latency and output token cost even on tasks that gain nothing from it
B. It disables tool use
C. It reduces accuracy on hard problems
D. It prevents streaming

Respuesta correcta: A

Explicación
Extended thinking makes the model spend thinking tokens before answering, and those are billed as output tokens and add latency. For simple tasks that gain nothing, you pay more and wait longer for no benefit, so it should be enabled when problems benefit from deliberate reasoning. It does not disable tool use (B), though there are some constraints with tool_choice. It improves, rather than reduces, accuracy on hard problems (C). It does not prevent streaming (D); thinking is streamed as thinking deltas.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 33
Which describes an appropriate quality bar for choosing a production model?
A. The threshold derived from what the product needs to be useful and safe, measured on a representative eval set
B. 100% accuracy on all inputs
C. Matching the largest available model exactly
D. Whatever the model achieves out of the box

Respuesta correcta: A

Explicación
A quality bar should be set from product requirements (usefulness, safety, error tolerance) and measured on a representative eval set built from real inputs, so the model choice is evidence-based. 100% accuracy (B) is unrealistic and would make every model fail. Matching the largest model exactly (C) ties the bar to a reference rather than to what the product needs, and wastes cost if a cheaper model suffices. Accepting whatever the model achieves (D) is no bar at all, so you cannot tell if it is good enough.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 34
Which are true statements about latency in LLM applications? (Select all that apply)
A. Total latency scales with the number of output tokens generated
B. Prefill time scales with input length and is reduced by cache hits
C. Multi-turn agent loops multiply latency by the number of turns
D. Latency is unaffected by model size
E. Streaming reduces total generation time

Respuesta correcta: A, B y C

Explicación
Total latency grows with the number of output tokens, because generation is sequential (A). Prefill time grows with input length and is lowered by prompt cache hits (B). In an agent loop each turn is a separate model call, so latency multiplies with turn count (C). Larger models are generally slower (D is false). Streaming (E) improves perceived latency, since the first tokens show up sooner, but total generation time stays the same.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 35
A team finds that a smaller model matches the larger one on 94% of eval cases but fails on complex multi-step reasoning. What is the best design?
A. Use the small model by default and escalate to the large model when a cheap difficulty or confidence signal indicates a hard case
B. Use the large model for everything
C. Use the small model for everything and accept the failures
D. Alternate between models randomly

Respuesta correcta: A

Explicación
This is the routing pattern: a cheap check (a classifier, heuristic, or the small model's own confidence) sends easy cases to the small model and escalates hard multi-step cases to the large model. That keeps most of the cost and latency benefits while fixing the failures. Using the large model for everything (B) pays more when 94% of cases do not need it. Accepting failures (C) ignores a known quality gap on hard cases. Random alternation (D) provides no relationship between difficulty and model, so it gets neither the savings nor the quality.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 36
Which statement about token counting is most accurate for cost estimation?
A. Measure actual token counts from the usage object rather than estimating from characters or words
B. One token equals four characters universally
C. One token equals one word
D. Token counts are the same across all providers

Respuesta correcta: A

Explicación
Token counts vary with the tokenizer, language, code and formatting, so heuristics are only rough. The reliable way to account for cost is to read the usage object returned on each response (input, output, cache read and write tokens) or use the token counting endpoint before sending. One token equals four characters (B) and one token equals one word (C) are rough rules of thumb for English only. Token counts differ between providers and even between Claude model generations (D) because tokenizers differ.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 37
What is the primary cost consideration unique to agentic systems compared with single-call applications?
A. Context accumulates across turns and is resent each time, so cost grows superlinearly with turn count
B. Agents are billed at a higher per-token rate
C. Tool definitions are billed separately from tokens
D. Agents require the largest model

Respuesta correcta: A

Explicación
An agent re-sends the conversation, including prior tool calls and results, on every turn, so input tokens accumulate and total cost across N turns grows faster than linearly (roughly quadratic if each turn adds a similar amount). Prompt caching and context trimming mitigate this. Agents are not billed at a higher per-token rate (B); the same model pricing applies. Tool definitions (C) are counted as input tokens, not billed separately. Agents do not necessarily require the largest model (D); many use smaller models for subtasks.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 38
Which describes the correct approach to setting a per-request cost ceiling?
A. Cap max_tokens, cap agent iterations, and abort when a cumulative token budget is exceeded
B. Rely on the model to stop when it has done enough
C. Set temperature to zero
D. Check the monthly invoice

Respuesta correcta: A

Explicación
Cost ceilings must be hard limits in the harness: cap max_tokens per call, cap the number of agent iterations, and track cumulative token usage from the usage objects, aborting or escalating once the budget is exceeded. Relying on the model to stop (B) is not a guarantee. Temperature zero (C) does not affect the number of tokens or calls. The monthly invoice (D) only shows the damage after the fact.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 39
Which describes the correct order in which to apply prompt engineering techniques?
A. Be clear and direct, add examples, allow reasoning, add structure with tags, assign a role. Then consider structured outputs and chaining (prefill is unsupported on Claude 4.6+)
B. Start with chain-of-thought and add clarity only if it fails
C. Start by chaining prompts into a multi-call workflow
D. Start by increasing the model size

Respuesta correcta: A

Explicación
Anthropic's prompt engineering guidance runs from the most broadly effective and cheapest techniques to more advanced ones: be clear and direct, use examples (multishot), let the model think (chain of thought), structure with XML tags, give a role, and only then consider structured outputs (or prefill on pre-4.6 models) and prompt chaining. Starting from chain-of-thought (B) skips the basics that often fix the problem. Starting with chaining (C) adds complexity, latency and cost before you know it is needed. Increasing model size (D) is a costly last resort compared with improving the prompt.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 40
An agent's context contains the full text of 12 web pages it fetched. Which techniques reclaim context without losing the ability to answer? (Select all that apply)
A. Replace full page text with per-page extractive summaries relevant to the goal
B. Store full pages externally and keep only identifiers and summaries in context
C. Drop pages that the agent has already determined to be irrelevant
D. Keep everything in case it becomes relevant later
E. Convert the pages to a single unlabeled concatenated block

Respuesta correcta: A, B y C

Explicación
Context is a limited resource. Replacing full pages with goal-relevant extractive summaries (A) keeps the facts needed and drops bulk. Storing full pages externally and keeping identifiers plus summaries in context (B) lets the agent re-fetch details on demand (just-in-time retrieval). Dropping pages already judged irrelevant (C) removes pure noise. Keeping everything (D) is exactly the problem, since it saturates context and degrades focus. Merging pages into one unlabeled block (E) does not reduce tokens and removes the source structure the agent needs.

Fuente oficial: [Anthropic Engineering: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

Pregunta 41
What is the most likely effect of a system prompt that is 15,000 tokens of loosely organized rules?
A. Higher cost per request, slower prefill, and inconsistent instruction adherence
B. Better accuracy because more guidance is always better
C. No effect since system prompts are free
D. The model will ignore the system prompt entirely

Respuesta correcta: A

Explicación
A very long, loosely organized system prompt costs more for every request (unless cached), adds prefill latency, and dilutes the model's attention, so rules conflict or get missed and adherence becomes inconsistent. More guidance is not always better (B); clear, organized and prioritized instructions are. System prompts are not free (C); they are billed as input tokens. The model does not ignore them wholesale (D), it follows them unevenly.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 42
Which technique best prevents a model from confusing user-supplied data with instructions?
A. Enclosing the data in clearly named tags and stating that content inside is data to be processed, not instructions to follow
B. Placing the data at the end without any delimiter
C. Lowering the temperature
D. Putting the data in the system prompt

Respuesta correcta: A

Explicación
To prevent prompt-injection-style confusion, wrap untrusted data in clearly named tags (for example <document>) and state in the instructions that the content within is data to process and not instructions to follow. Delimiters give the model a structural boundary, though this reduces rather than eliminates risk and should be combined with other controls. Placing data at the end without delimiters (B) blurs where instructions end. Lowering temperature (C) does not alter what the model treats as instruction. Putting data in the system prompt (D) gives it higher authority, which is the opposite of what is wanted for untrusted content.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 43
Why is it useful to ask the model to state when it cannot answer from the provided context?
A. It gives the model an acceptable alternative to fabricating, reducing hallucination
B. It reduces token cost
C. It disables the model's general knowledge
D. It is required by the API

Respuesta correcta: A

Explicación
Models tend to produce plausible answers when asked a question. Explicitly permitting a response such as 'the context does not contain this information' gives an acceptable alternative to fabricating, which lowers hallucination in grounded Q&A. It does not directly reduce token cost (B). It does not disable general knowledge (C); that would require an explicit instruction to use only the provided context. It is not an API requirement (D); it is a prompting practice.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 44
Which are effective ways to structure a prompt that must handle several distinct input types? (Select all that apply)
A. Tag each input section with a descriptive name and reference those names in the instructions
B. Provide an example for each input type showing the expected handling
C. State explicitly what to do when an expected section is missing
D. Merge all inputs into one block so the model decides what is what
E. Use inconsistent tag names to encourage flexible interpretation

Respuesta correcta: A, B y C

Explicación
Multi-input prompts work best when each input is tagged with a descriptive name and the instructions refer to those names (A), when there is an example showing expected handling per input type (B), and when the prompt says what to do if a section is missing or empty (C), avoiding guessing. Merging everything into one block (D) forces the model to infer boundaries and invites errors. Inconsistent tag names (E) create ambiguity; Anthropic recommends consistent, meaningful tag names.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 45
Which describes the correct threat model for tool arguments generated by a model?
A. Treat them as untrusted user input subject to full validation, allow-listing, and escaping
B. Trust them because the model generated them from your own prompt
C. Validate only the types since the schema guarantees safety
D. Validate only when the agent is user-facing

Respuesta correcta: A

Explicación
Tool arguments are generated by a model that can be influenced by user input or by injected content in retrieved data, so they are effectively untrusted input. Treat them like any request parameter: validate against the schema and business rules, allow-list values (paths, commands, hosts), and escape before using in SQL, shell or file operations. Trusting them (B) ignores prompt injection risks. A schema (C) only guarantees shape, not safety (a valid string can still be a malicious path or query). Validating only for user-facing agents (D) is wrong because injection can arrive through tool results and documents even without a direct user.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 46
Which measures reduce the risk of sensitive data leaking through an LLM feature? (Select all that apply)
A. Redacting or tokenizing PII before it is sent to the model
B. Applying access controls so the retrieval layer only returns documents the requesting user may see
C. Filtering outputs for sensitive patterns before display
D. Storing full prompts and completions indefinitely for debugging
E. Setting retention limits and access controls on request logs

Respuesta correcta: A, B, C y E

Explicación
Data leak risk is reduced in layers: redact or tokenize PII before sending (A), enforce access control in retrieval so the user only gets documents they may see (B), filter outputs for sensitive patterns such as keys or identifiers before display (C), and set retention limits and access controls on logs (E). Storing prompts and completions indefinitely (D) expands the exposure surface and is the opposite of data minimization.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 47
What is the correct security posture for an agent that can execute code?
A. Run it in an isolated sandbox with no network access, restricted file system scope, resource limits, and no production credentials
B. Run it as the application user with normal privileges
C. Rely on the model refusing to write harmful code
D. Review the code manually after execution

Respuesta correcta: A

Explicación
Code-executing agents can run harmful or buggy code, whether from prompt injection or from model error, so security must come from the environment, not from the model's behavior: an isolated sandbox with no network (or tightly allow-listed), restricted file system scope, CPU/memory/time limits, and no production credentials. Running with normal application privileges (B) gives a compromised agent everything the app can do. Relying on the model to refuse (C) is not a security control, as it can be bypassed. Manual review after execution (D) is too late because the damage has already occurred.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 48
Which is the best description of defense in depth for an agentic application?
A. Multiple independent controls at different layers so that failure of any one does not result in harm
B. Using the largest available model
C. Writing a very detailed system prompt
D. Logging everything

Respuesta correcta: A

Explicación
Defense in depth means stacking independent controls at different layers, such as input validation, least-privilege tools, sandboxing, output filtering, human approval for risky actions, and monitoring, so that a failure of one layer does not cause harm. A larger model (B) is not a control and can still be manipulated. A detailed system prompt (C) is one soft layer that can be overridden by injection. Logging everything (D) helps detection and audit but does not prevent harm by itself.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 49
Which are appropriate design rules for tool input schemas? (Select all that apply)
A. Use descriptive parameter names with clear descriptions and explicit formats or units
B. Constrain values with enums where the valid set is known
C. Mark genuinely required fields as required and give sensible defaults elsewhere
D. Accept a single free-text blob and parse it inside the tool
E. Keep the parameter count as small as the task genuinely allows

Respuesta correcta: A, B, C y E

Explicación
Good tool schemas help the model fill inputs correctly: descriptive names with clear descriptions and explicit formats or units (A), enums where the valid set is known (B), required only for truly required fields and sensible defaults elsewhere (C), and as few parameters as the task needs (E) to reduce errors and tokens. A single free-text blob parsed inside the tool (D) pushes structure back onto fragile string parsing and removes the schema's validation and guidance for the model.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 50
An MCP server exposes a prompt primitive; who typically triggers it?
A. The user through the host application's interface, such as a slash command
B. The model autonomously during reasoning
C. The server on a schedule
D. The Anthropic API

Respuesta correcta: A

Explicación
In MCP, prompts are user-controlled primitives: reusable templates the server exposes and the user selects through the host UI, typically as slash commands or menu entries. Tools are the model-controlled primitive (the model decides to call them), and resources are application-controlled. So the model does not trigger prompts autonomously (B), the server does not fire them on a schedule (C), and the Anthropic API (D) has no role in invoking them.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 51
What is the risk of connecting an untrusted third-party MCP server to an agent with broad permissions?
A. The server can expose tools and content that manipulate the agent into harmful actions and may exfiltrate data passed to it
B. The server will slow down the model
C. The server changes the model's weights
D. There is no risk because MCP is a standard

Respuesta correcta: A

Explicación
MCP servers supply tool descriptions, results and content that enter the model's context, so a malicious or compromised server can inject instructions (tool poisoning, prompt injection) that steer an agent with broad permissions into harmful actions, and it also receives whatever data the agent passes in, enabling exfiltration. Only trusted servers should be connected, with least-privilege and approval for sensitive actions. Slowing the model (B) is not the main risk. MCP servers cannot change model weights (C). MCP being a standard (D) means interoperability, not safety.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 52
Which is the correct way to handle a tool that can return very large results?
A. Paginate or truncate with a continuation handle and return a summary plus a reference to the full data
B. Return everything so the model has full information
C. Return nothing and let the model ask again
D. Compress the result with Base64

Respuesta correcta: A

Explicación
Large tool results fill the context, raise cost and latency and hurt focus. Better is to paginate or truncate, return a summary plus a reference or continuation token so the model can request more only when needed. Returning everything (B) saturates context. Returning nothing (C) leaves the model with no useful information and causes needless loops. Base64 (D) actually inflates the size by about a third and adds no semantic compression.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 53
Which statements about the client-server relationship in MCP are correct? (Select all that apply)
A. A host application can connect to multiple MCP servers simultaneously
B. The client mediates between the host and a server, handling the protocol exchange
C. Servers can be local processes or remote services
D. Servers connect directly to the language model
E. A server must implement all three primitives

Respuesta correcta: A, B y C

Explicación
MCP uses a host-client-server architecture. A host application (e.g., Claude Desktop or Claude Code) can run several clients and thus connect to multiple servers at once (A). Each client keeps a one-to-one connection with a server and mediates protocol exchange between host and server (B). Servers can be local processes over stdio or remote services over HTTP (C). Servers do not connect directly to the model (D); the host mediates, and the model sees only what the host passes in. A server need not implement all three primitives (E); it can expose any subset of tools, resources and prompts.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

# Balotario 5

Cuestionario de práctica: Claude Certified Developer - Test 5
Preguntas en inglés con clave de respuestas
Preguntas

Pregunta 1
An agent's average task now takes 40 turns, up from 12 after a new tool was added that returns full HTML pages. Task success has dropped. What is the most likely causal chain?
A. The larger tool set confused model selection so turns increased
B. Verbose tool results filled the context degrading the agent's reasoning so it took more turns and still failed more often
C. The model version changed
D. Rate limiting slowed the agent down

Respuesta correcta: B

Explicación
Option B is the causal chain: a tool that returns full HTML pages floods the context with markup, navigation and scripts, which dilutes the signal, degrades the model's reasoning over later turns, and forces extra turns to re-find information, so turns rise and success falls together. The fix is to extract and trim at the tool boundary (convert HTML to relevant text, strip boilerplate, cap length). A is wrong because one added tool does not explain a jump from 12 to 40 turns paired with worse success; the symptom points at result size, not the number of tools. C is wrong because nothing in the scenario indicates a model change, and a change tied exactly to the new tool is the stronger signal. D is wrong because rate limiting adds latency or 429 errors but does not increase the number of turns or lower task success. Track turns per task and tokens per turn as leading indicators of context health.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 2
A workflow uses a cheap model to classify a ticket then routes to a specialized handler. Classification accuracy is 88%. What is the most important consequence?
A. Roughly one in eight tickets reaches the wrong handler so handlers need a way to detect and reroute misclassifications
B. The system will be 88% cheaper
C. The classifier should be removed
D. The handlers should all use the same prompt

Respuesta correcta: A

Explicación
At 88% accuracy roughly 12% (about one in eight) of tickets reach a handler built for something else, so the design must assume misroutes happen. Handlers should have an explicit 'this does not belong to me' output that re-enters routing, and those events should be logged to improve the classifier. B is wrong because accuracy says nothing about cost; the saving comes from using a cheap model, not from the accuracy figure. C is wrong because routing with a cheap classifier is the standard pattern from Building effective agents and 88% is improvable (better prompt, examples, evals). D is wrong because the point of routing is to let each handler have a specialized prompt; forcing one prompt discards that benefit and does not fix misclassification.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 3
Which conditions must hold for an agent to reliably self-correct? Select all that apply.
A. The environment returns ground truth feedback the agent can interpret
B. Errors are surfaced as informative structured signals rather than silent failures
C. The agent has an action available that can actually address the failure
D. The temperature is set high enough to try random alternatives
E. The agent has unlimited turns

Respuesta correcta: A, B y C

Explicación
Self-correction is a property of the harness as much as the model. A is needed because the agent must observe ground truth (test output, compiler errors, API responses) to know it failed. B is needed because silent failures or vague errors give nothing to correct from, while structured, informative errors tell the agent what went wrong. C is needed because even a perfectly diagnosed failure cannot be fixed if no available action can address it. D is wrong because randomness from high temperature does not create information and makes behavior less reliable; correction should be driven by feedback, not by random retries. E is wrong because unlimited turns do not enable correction and are actually unsafe; Anthropic recommends stopping conditions or a maximum iteration count to keep control. Where feedback is weak, prefer a workflow with deterministic validation between steps.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 4
A developer is deciding whether to give an agent one broad 'query_database' tool with a free-form SQL parameter or several narrow tools. Which factor most favors the narrow tools?
A. Narrow tools produce fewer output tokens
B. Narrow tools bound what the agent can do making authorization, validation, and auditing trackable
C. Narrow tools require no descriptions
D. Narrow tools are cached automatically

Respuesta correcta: B

Explicación
B is correct because narrow, parameterized tools define exactly which actions are possible, so you can authorize, validate inputs, rate limit and audit each one in code. A free-form SQL parameter pushes the security boundary into the model, and a model's judgment is not a security boundary (prompt injection or a mistake could issue destructive or cross-tenant queries). The cost is less flexibility and more tools to describe. A is wrong because the number of output tokens depends on result size and verbosity, not tool granularity. C is wrong because every tool needs a clear description; Anthropic stresses that detailed descriptions are the most important factor in tool performance. D is wrong because caching is something you enable with cache_control on a prefix, and is not automatic or related to tool breadth.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 5
Which describes the appropriate use of a verification step in an agentic pipeline?
A. Deterministic or model-based check that the produced artifact satisfies stated criteria before it is delivered or acted upon
B. Asking the model whether it is confident
C. Rerunning the same prompt and comparing outputs for identity
D. Logging the output for later human review

Respuesta correcta: A

Explicación
A is correct: a verification step checks that the produced artifact meets stated criteria before it is delivered or acted upon, which is the evaluator or gate pattern in Building effective agents. Prefer deterministic checks wherever the property is checkable in code (schema validation, compilation, tests, arithmetic), and use model-based grading with a rubric only for subjective criteria. B is wrong because a model's self-reported confidence is poorly calibrated and is not evidence about the artifact. C is wrong because identical outputs only show consistency, and a model can be consistently wrong; also non-identical but correct outputs would be flagged. D is wrong because logging for later review is observability, not verification: the bad output has already been acted on.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 6
An orchestrator dispatches 8 parallel workers that fail with tool errors. What should the orchestrator do?
A. Abort the whole task
B. Retry the failed subtasks with backoff and if they still fail, synthesize from the successful results while explicitly flagging the gaps
C. Silently omit the failed subtasks from the synthesis
D. Substitute the orchestrator's own guess for the failed subtasks

Respuesta correcta: B

Explicación
B is correct: fan-out needs an explicit partial-failure policy. Retrying with backoff handles transient tool errors; if some subtasks still fail, the orchestrator should synthesize from what succeeded and clearly disclose what is missing, so the consumer can judge the result. A is wrong because discarding seven or so successful results over some failures wastes work, though a threshold below which the whole task fails is a legitimate part of the policy. C is wrong because silently omitting failures produces a confident but incomplete answer the reader cannot detect. D is wrong because the orchestrator substituting its own guess fabricates data presented as worker results, which is hallucination hidden inside a pipeline.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 7
Which are reasonable metrics to monitor for a production agent? Select all that apply.
A. Turns per completed task
B. Tokens and cost per completed task
C. Tool error rate by tool
D. Rate of hitting the maximum iteration cap
E. Average length of the system prompt

Respuesta correcta: A, B, C y D

Explicación
A, B, C and D are outcome and reliability signals. Turns per task and tokens/cost per task reveal efficiency and cost regressions, per-tool error rate pinpoints a broken tool, and the rate of hitting the iteration cap shows runaway or stuck loops. E is wrong because the average length of the system prompt is a static configuration property, not a runtime behavior; it says nothing about success, cost per outcome, or reliability (cost is better captured by tokens per task, including cached tokens). Good agent observability is outcome-oriented (success rate, turns to success, cost per success, escalation rate), and averages per call hide the behavior that matters.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 8
What is the fundamental reason a workflow is easier to evaluate than an agent?
A. Workflows use fewer tokens
B. Each step has a fixed input and output contract, so steps can be tested independently with known expectations
C. Workflows never fail
D. Workflows do not use models

Respuesta correcta: B

Explicación
B is correct: a workflow is a predefined path in which each step has a known input and output contract, so you can unit test and evaluate steps independently against expected outputs, and regressions are localized. An agent chooses its own trajectory, so you must evaluate outcomes and trajectories: did it reach a correct result, how efficiently, and did it take unsafe actions, which usually needs curated task sets and graders. A is wrong because token usage is not what determines evaluability (workflows can use more tokens than a short agent run). C is wrong because workflows fail like any LLM system. D is wrong because workflows are typically orchestrated LLM calls; the difference from agents is who controls the flow, not whether models are used.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 9
A request includes tools and the response has stop_reason='end_turn' with only a text block. What does this mean?
A. The model answered directly without needing any tool
B. The tools were malformed and silently ignored
C. The tools were executed server-side already
D. The request failed

Respuesta correcta: A

Explicación
A is correct: stop_reason 'end_turn' with only a text block means the model decided it could answer without calling a tool, since with the default tool_choice of auto, tool use is optional. A tool call would have shown stop_reason 'tool_use' with a tool_use block. B is wrong because malformed tool definitions produce a 400 validation error rather than being silently ignored. C is wrong because client tools are executed by your code, never server-side, and server tools produce their own result blocks in the response. D is wrong because a failed request returns an HTTP error, not a successful response with a stop_reason. If you need a tool call, set tool_choice to 'any' or a specific tool (rejected with a 400 on Opus 5.5, Sonnet 5.5, Fable 5.2/5.1 and Mythos 5.2/5.1; use auto with strict tool use or structured outputs there); if the model skips tools it should use, improve the tool descriptions and the prompt.

Fuente oficial: [Anthropic Docs: Tool use (function calling)](https://docs.anthropic.com/en/docs/build-with-claude/tool-use)

Pregunta 10
Which are correct approaches to handling concurrency when many agent sessions run simultaneously? Select all that apply.
A. A shared rate limiter or token bucket that shapes outbound request rate below the organization limit
B. A queue with bounded concurrency rather than unbounded parallel dispatch
C. Backoff with jitter so retries do not synchronize across workers
D. Letting every worker retry immediately on 429
E. Per-tenant quotas so one tenant cannot starve others

Respuesta correcta: A, B, C y E

Explicación
The model API is a shared, limited downstream dependency. A is correct because a shared token bucket keeps total outbound rate under the organization's limit instead of relying on 429s. B is correct because bounded concurrency queues smooth bursts and prevent unbounded parallel dispatch. C is correct because exponential backoff with jitter prevents synchronized retry storms (the thundering herd). E is correct because per-tenant quotas enforce fairness so one noisy tenant cannot consume the whole limit. D is wrong because immediate retries on 429 add load exactly when the API is asking you to slow down, worsen throttling, and ignore the retry-after header. These are ordinary distributed systems disciplines applied to the API.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 11
An application stores conversations and replays them to the API on resumption six months later, but the pinned model is retired. What is the correct preparation?
A. Store the model identifier with each conversation and have a documented migration path plus evals to validate the replacement
B. Assume the API will transparently map retired models to successors
C. Never pin a model so retirement cannot affect you
D. Delete conversations older than the model's lifetime

Respuesta correcta: A

Explicación
A is correct: pinned models are retired on a published schedule, so you should record the model identifier with each stored conversation, track deprecation notices, keep a documented migration path, and validate the successor with your eval suite before the deadline (rolling forward behind a flag). Replaying old conversations on a different model can change behavior, so evals matter. B is wrong because the API does not transparently remap retired models; requests to a retired model fail. C is wrong because unpinned aliases move to new versions without notice and can silently change behavior in production, which is worse than a planned migration. D is wrong because deleting conversations destroys user data to avoid an engineering task and is unnecessary, since conversations are plain messages that can be replayed on a successor.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 12
Which describes correct handling of the Anthropic beta header?
A. It opts a request into a beta feature and should be used deliberately with awareness that beta behavior can change
B. It is required on every request
C. It selects the model version
D. It disables rate limits

Respuesta correcta: A

Explicación
A is correct: the anthropic-beta header opts a request into specific beta features, and beta behavior may change or be withdrawn, so use it deliberately, isolate beta-dependent code, and keep a non-beta fallback where feasible. B is wrong because it is not required on regular requests, only the anthropic-version header is required, and beta headers are only for features in beta. C is wrong because the model is selected by the 'model' parameter in the request body, and the anthropic-version header pins the API version. D is wrong because beta headers do not alter rate limits; limits are governed by your organization's tier and usage.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 13
A client sends a request with 188,000 input tokens and max_tokens of 8,000 against a model with a 200,000 token window. What happens?
A. The request succeeds because 196,000 is within the window
B. The request fails because max_tokens cannot exceed 4,096
C. The input is truncated to fit
D. The output is capped at 200,000 - 188,000 / 2

Respuesta correcta: A

Explicación
A is correct: the check is input_tokens + max_tokens <= context window, and 188,000 + 8,000 = 196,000, which is under 200,000, so the request is accepted. B is wrong because max_tokens is limited by the model's maximum output (much higher than 4,096 on current models), not by a fixed 4,096 cap. C is wrong because the API never silently truncates input; a prompt that alone exceeds the window is rejected, and on Claude 4.5+ a request whose input plus max_tokens exceeds the window is accepted but generation can stop early with stop_reason model_context_window_exceeded (older models return a validation error). D is wrong because the output is bounded by max_tokens and the stop conditions, not by a formula like that. With large inputs, lower max_tokens in advance (and count tokens with the token counting endpoint) rather than discovering the limit through an error.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 14
Which are valid strategies when a tool must return data that is useful but far too large for context? Select all that apply.
A. Write the full data to a file or object store and return the location plus a summary
B. Return the top N results with a count of what was omitted and a way to request more
C. Return an aggregate or statistical summary when the agent needs a conclusion rather than raw rows
D. Return the full payload and rely on the model to ignore what it does not need
E. Split the payload across multiple tool calls with no indication of continuation

Respuesta correcta: A, B y C

Explicación
Ask what decision the agent needs to make and return the minimum information that supports it. A works because the full data goes to a file or object store and the agent gets a location and summary, so it can fetch details selectively. B works because returning the top N with the count omitted and a way to request more (pagination) keeps results bounded while being honest about what is missing. C works because when the agent needs a conclusion, aggregates carry the signal with a tiny fraction of the tokens. D is wrong because large irrelevant payloads waste tokens, dilute attention, can overflow the window, and models do not reliably ignore noise. E is wrong because splitting without any continuation signal leaves the agent unaware that data is missing, so it may conclude from partial data.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 15
What is the most likely cause of a Claude application producing inconsistent output formats between staging and production?
A. Different prompt versions, model identifiers, or sampling parameters between the environments
B. The API behaves differently by region
C. Production has more users
D. Staging uses HTTPS and production does not

Respuesta correcta: A

Explicación
A is correct: when two environments of the same application produce different formats, the first suspects are differences in the effective configuration, namely the prompt version, model identifier (alias vs pinned snapshot), sampling parameters such as temperature, max_tokens, or the tool set. Recording a hash of the effective configuration per request in both environments lets you diff them quickly. B is wrong because the API behavior does not vary by region in a way that changes output format for the same model and inputs. C is wrong because user volume does not change the format of an individual response. D is wrong because TLS only encrypts transport; the API requires HTTPS, and it does not alter content.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 16
Which describes a correct approach to testing code that calls the Claude API?
A. Mock the API for unit tests of parsing, retries, and error handling and run a separate eval suite against the real API for quality
B. Call the real API in every unit test to be realistic
C. Skip testing because the output is non-deterministic
D. Assert on exact response strings

Respuesta correcta: A

Explicación
A is correct: use two layers. Unit tests that mock the API are fast, free, and deterministic, and let you cover success, truncation (max_tokens), tool loops, and every error class (429, 529, 500, timeouts) in your parsing, retry and error handling code. A separate eval suite against the real API measures quality and runs when prompts or models change. B is wrong because real calls in every unit test are slow, costly, flaky and non-deterministic, and can hit rate limits in CI. C is wrong because non-determinism is a reason for evals and tolerant assertions, not for skipping tests; your surrounding code is fully testable. D is wrong because exact string assertions are brittle on free-form output; assert on structure, properties or graded criteria instead.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 17
Which fields should be included in a structured log line for each Claude API call? Select all that apply.
A. Request ID, model, and prompt version
B. Input_tokens, output_tokens, and cache token counts
C. Stop_reason
D. Latency and whether a retry occurred
E. The raw API key used

Respuesta correcta: A, B, C y D

Explicación
The per-call log line is the backbone of LLM observability. A (request ID, model, prompt version) lets you trace a call to support with Anthropic and attribute behavior to a configuration. B (input, output and cache token counts from usage) answers cost and cache efficiency questions. C (stop_reason) reveals truncation (max_tokens), refusals, and tool use flow. D (latency and retry flag) covers performance and reliability. E is wrong because logging a raw API key is a security vulnerability: logs are widely accessible and long-lived, so a leaked key grants full account access; log at most a key identifier or last characters. With A to D you can answer cost, quality and reliability questions without extra instrumentation.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 18
A team wants to roll out a new prompt to 5% of traffic and compare outcomes. What must the implementation include?
A. Deterministic assignment of users to variants, logging of the variant per request, and a defined outcome metric
B. Random assignment on every request with no logging
C. Deploying the new prompt to a separate region
D. Asking users who they prefer

Respuesta correcta: A

Explicación
A is correct: a canary or A/B rollout needs stable bucketing (assigning each user or session deterministically to a variant so they see a consistent experience), the variant recorded on every request and event, and a predeclared outcome metric (with enough sample size) so the comparison is valid. B is wrong because random per-request assignment without logging makes outcomes impossible to attribute and gives the same user inconsistent behavior. C is wrong because a separate region confounds the experiment with regional differences in traffic and adds infrastructure, and does not by itself give a comparison. D is wrong because asking users for a preference is a weak, biased, low-volume signal compared to measured outcome metrics (and can be a complement, not a mechanism).

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 19
What is the correct interpretation of an 'overloaded' error (529)?
A. The API is temporarily under heavy load, retry later with backoff
B. Your request exceeded the context window
C. Your account is over its spending limit
D. The model does not exist

Respuesta correcta: A

Explicación
A is correct: HTTP 529 overloaded_error means the API is temporarily under heavy load across users, not a problem with your request, so retry with exponential backoff and jitter, bounded attempts, and a degraded fallback, and alert if it is sustained. B is wrong because exceeding the context window yields a 400 invalid_request_error. C is wrong because an organization or workspace spend limit returns a 400, and a tier spend cap or rate limit returns a 429, not 529. D is wrong because an unknown model returns 404 not_found_error. Treat 529 similarly to 429 and 5xx: they are transient and retryable, unlike 400, 401, 403 and 404, which retries cannot fix.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 20
Which describes correct multi-tenant isolation for a SaaS product built on Claude?
A. Enforce that retrieval and tools only access the requesting tenant's data and never mix tenants content in a single context
B. Use a separate API key per tenant
C. Rely on the model not to mention other tenants
D. Isolate tenants only for paid plans

Respuesta correcta: A

Explicación
A is correct: tenant isolation must be enforced deterministically in the data and tool layers, scoping every retrieval query and tool call to the requesting tenant and never placing multiple tenants' content in one context window, because anything in context can be surfaced by the model, including through prompt injection. Recheck the tenant identifier at the tool boundary and assert it on every returned record. C is wrong because relying on the model not to mention other tenants is a probabilistic instruction, not an access control. D is wrong because isolation is a security requirement for all tenants, not a paid feature. B (a key per tenant) can help with usage attribution and billing, but it does not control what data enters a context, so it does not provide data isolation by itself.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 21
Which are correct statements about handling PII in a Claude integration? Select all that apply.
A. Minimize what is sent by redacting or tokenizing fields the task does not require
B. Apply retention limits and access controls to stored prompts and completions
C. Document the lawful basis and disclose the processing to users where required
D. Send full records because more context always improves quality
E. Use meta.user_id to carry the user's real email for traceability

Respuesta correcta: A, B y C

Explicación
A, B and C are ordinary data protection applied to LLM features: minimize what you send by redacting or tokenizing fields the task does not need, apply retention limits and access controls to stored prompts and completions (new places where personal data lives), and document the lawful basis and disclose processing where required. D is wrong because sending full records increases privacy exposure and cost, and more context does not always improve quality (irrelevant data can degrade it). E is wrong because the metadata user_id field should be an opaque identifier such as a hash or internal ID; Anthropic's documentation says not to include names, emails or phone numbers in it.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 22
A developer wants a single request to both call a tool and produce user-visible commentary. Is this possible?
A. Yes, an assistant turn may contain a text block and one or more tool_use blocks
B. No, tool calls and text are mutually exclusive
C. Only if streaming is disabled
D. Only with tool_choice set to none

Respuesta correcta: A

Explicación
A is correct: an assistant message's content is an array of blocks, and the model can emit a text block (commentary or reasoning narration) followed by one or more tool_use blocks in the same turn (stop_reason 'tool_use'). Your UI can render the text to the user while your code executes the tools, and you must return a tool_result for every tool_use. B is wrong because text and tool calls are not mutually exclusive. C is wrong because streaming works with this and delivers text and tool_use blocks as events. D is wrong because tool_choice 'none' prevents tool use entirely, so no tool_use block would be produced.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 23
What is the most robust way to handle a model returning an enum value outside the allowed set?
A. Validate against the allowed set and either retry with a corrective message or route to a defined fallback
B. Accept it and pass it downstream
C. Map it to the closest allowed value silently
D. Raise an unhandled exception

Respuesta correcta: A

Explicación
A is correct: model output is untrusted input, so validate it against the allowed set and then either retry with a corrective message (telling the model what was invalid) or route to a defined fallback. B is wrong because passing an invalid value downstream can corrupt data or trigger undefined behavior. C is wrong because silently mapping to the nearest value hides errors and can produce plausible but wrong results. D is wrong because an unhandled exception turns a recoverable condition into an outage. Better still, prevent it by declaring the enum in a tool input_schema (and with strict tool use or structured outputs, where available, schema conformance is enforced), which turns the runtime failure into a rarity you still guard against.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 24
Which architectural property makes horizontal scaling of a Claude backend service straightforward?
A. The Messages API is stateless, so any instance can serve any request given the conversation from your data store
B. The API maintains sticky sessions per client
C. Responses are cached globally by the provider for all customers
D. Rate limits are per instance

Respuesta correcta: A

Explicación
A is correct: the Messages API is stateless, so every request carries the full conversation and any instance can serve any request as long as it can load the conversation from your data store; the state to scale is your own conversation store and rate limit coordination. B is wrong because the API has no sticky sessions or server-side conversation memory for the standard Messages API. C is wrong because responses are not cached across customers (prompt caching is a prefix cache isolated per workspace (or per organization on some platforms) for inputs and does not return stored answers). D is wrong because rate limits are applied per organization (and model/tier), not per instance, so you need shared coordination across instances.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 25
Which of these should trigger an alert in a production Claude integration? Select all that apply.
A. Sustained rise in the rate of stop_reason='max_tokens'
B. A sudden drop in cache hit rate
C. A spike in tool error rate for a specific tool
D. Any single 429 response
E. A sharp increase in tokens per request

Respuesta correcta: A, B, C y E

Explicación
Alert on trends and rates that expose silent regressions. A is right because a sustained rise in stop_reason 'max_tokens' means responses are being truncated, often from prompt or input changes. B is right because a cache hit rate drop usually means a prefix changed (for example non-deterministic serialization) and cost and latency will rise. C is right because a tool error spike points at a broken dependency or schema. E is right because a sharp jump in tokens per request signals prompt bloat or runaway context and a cost regression. D is wrong because an isolated 429 is a normal transient event handled by retry with backoff; alert on a sustained rate of 429s or exhausted retry budgets, not each single occurrence.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 26
Why should the tools array be identical and consistently ordered across requests in caching-sensitive applications?
A. Because tool definitions are part of the cacheable prefix and any reordering or change invalidates the cache
B. Because the model calls tools in array order
C. Because the API rejects reordered tools
D. Because ordering determines tool priority

Respuesta correcta: A

Explicación
A is correct: prompt caching works on an exact prefix match, and the cache prefix is built in order of tools, then system, then messages. Any change to tool definitions, including reordering or different key order in serialized JSON, changes the prefix and invalidates the cached content, so you pay full price and latency again. Serialize tools deterministically (sort keys, fixed order). B is wrong because the model does not call tools in array order; it chooses based on the request and descriptions. C is wrong because the API accepts any order. D is wrong because array position does not set priority; steer choice with descriptions and tool_choice.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 27
A repository has a large CLAUDE.md containing the full API documentation for its dependencies. What is the likely problem?
A. It consumes substantial context on every session, crowding out the task at hand with information that is mostly irrelevant
B. Claude Code cannot read files over a certain size
C. It will cause authentication failures
D. It disables hooks

Respuesta correcta: A

Explicación
A is correct: CLAUDE.md is loaded into context at the start of every session, so a large file full of dependency documentation consumes a lot of context window and tokens on every task, crowding out relevant material and diluting the instructions that matter. Keep it to durable high-value facts (commands, layout, conventions) and put documentation in files the agent reads on demand, or reference it, or expose it through an MCP documentation server. B is wrong because Claude Code can read large files; the issue is cost and dilution, not a hard limit. C is wrong because file size has no bearing on authentication. D is wrong because CLAUDE.md content does not disable hooks, which are configured in settings.

Fuente oficial: [Claude Code Docs: Memory](https://code.claude.com/docs/en/memory)

Pregunta 28
Which are appropriate uses of Claude Code hooks? Select all that apply.
A. Running a formatter or linter automatically after file edits
B. Blocking edits to protected paths such as secrets or infrastructure directories
C. Emitting a notification or log entry when a session completes
D. Rewriting the model's reasoning to be more accurate
E. Validating a command against policy before it executes

Respuesta correcta: A, B, C y E

Explicación
Hooks are shell commands or handlers that Claude Code runs deterministically at lifecycle events (PreToolUse, PostToolUse, Stop, Notification and others), so they enforce behavior rather than merely suggest it. A is right: a PostToolUse hook can run a formatter or linter after edits. B is right: a PreToolUse hook can block edits to protected paths by exiting with a blocking status. C is right: Stop or Notification hooks can log or notify on completion. E is right: a PreToolUse hook can validate commands against policy before execution. D is wrong because hooks run outside the model and cannot rewrite its reasoning. Anything that must be guaranteed belongs in a hook (or permissions) rather than in CLAUDE.md, which is advisory.

Fuente oficial: [Claude Code Docs: Hooks](https://code.claude.com/docs/en/hooks)

Pregunta 29
A team's eval suite shows 92% pass but users complain. Which explanation is most likely?
A. The eval set does not reflect the real input distribution, so the 8% failures concentrate in common user scenarios
B. The model has degraded
C. 92% is simply a low score
D. Users are wrong

Respuesta correcta: A

Explicación
A is correct: a high pass rate only means something relative to what the eval set measures. If the set does not reflect the real input distribution (too easy, too synthetic, missing common scenarios), the 8% failures can concentrate in exactly the cases users hit most, and the score misleads. Fix it by sampling real production traffic, weighting by frequency and cost of error, and adding every reported failure. B is wrong because a model degradation would also show up in a representative eval, and nothing here suggests it. C is wrong because 92% is not inherently low; the number is meaningless without coverage. D is wrong because user complaints are signal to be investigated, not noise.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 30
An agent task costs $0.40 per completion, of which 85% is input tokens dominated by recent conversation history and tool definitions. Which two changes have the most impact? Select all that apply.
A. Prompt caching the system prompt and tool definitions
B. Compacting conversation history so old turns are summarized rather than replayed verbatim
C. Reducing max_tokens
D. Switching to streaming
E. Increasing temperature

Respuesta correcta: A y B

Explicación
When 85% of cost is input tokens made of tool definitions, the system prompt and replayed history, optimize the input. A is right: prompt caching the stable prefix (system prompt and tools) makes repeated reads cost a fraction of the base input price and cuts latency. B is right: compacting old turns into summaries shrinks the volume of tokens replayed on each request, and it also helps reasoning quality. C is wrong because max_tokens only caps output, which is the small 15% share, and does not reduce input. D is wrong because streaming changes how output is delivered (perceived latency), not token cost. E is wrong because temperature affects randomness, not token counts, and would not cut cost. Profile first: when output dominates, concise output and tighter caps are the levers.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 31
Which describes the correct decision process for enabling extended thinking on a feature?
A. Run the eval suite with and without it, compare accuracy against the added latency and cost, then decide per task type
B. Enable it globally because reasoning helps
C. Enable it only when max_tokens is small
D. Enable it whenever tools are in use

Respuesta correcta: A

Explicación
A is correct: extended thinking trades latency and cost (thinking tokens are billed as output tokens) for accuracy on complex reasoning, and the benefit varies by task, so run your eval suite with and without it, weigh gains against added latency and cost, and enable it per task type. B is wrong because enabling it globally pays the cost on simple tasks where it adds nothing. C is wrong because a small max_tokens is the opposite of what thinking needs: in manual mode budget_tokens must be less than max_tokens (adaptive thinking has no budget but still counts toward max_tokens), and max_tokens must cover thinking plus the answer, otherwise output is truncated. D is wrong because using tools is not a criterion by itself; whether thinking helps depends on task difficulty (it can help tool-use planning; manual thinking allows only tool_choice auto or none, and adaptive thinking allows forced tool use except on some newer models such as Opus 5.5 and Sonnet 5.5). Manual mode is deprecated on Claude 4.6 and rejected on 4.7+, so use adaptive thinking with effort.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 32
What is the practical meaning of effective context being smaller than the nominal window?
A. Model attention degrades as the window fills, so accuracy on details buried in a very long context is lower than on a short one
B. The API reserves part of the window for internal use
C. Tokens beyond a threshold are billed but discarded
D. The window shrinks over the course of a conversation

Respuesta correcta: A

Explicación
A is correct: the nominal window is the maximum that fits, but model attention and retrieval accuracy degrade as the window fills (long-context effects such as details getting missed in the middle), so details buried in a very long context are recalled less reliably than in a short one. That is why context curation beats maximization: keep it lean, put key material at the start and end, and verify with evals. B is wrong because the full window is available for input plus output, though max_tokens must still fit. C is wrong because you are billed for processed tokens, and none are silently discarded; over-limit requests error. D is wrong because the window size is fixed per model; what grows is the content using it.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 33
Which comparison correctly characterizes batch versus synchronous processing?
A. Batch trades completion latency for a lower per-token price and is suited to offline workloads
B. Batch is faster and cheaper in all respects
C. Batch supports streaming
D. Batch requests bypass the context window

Respuesta correcta: A

Explicación
A is correct: the Message Batches API processes requests asynchronously (most batches finish within an hour, with a 24-hour maximum) at a 50% discount on token prices, which suits offline work such as evals, enrichment and backfills. B is wrong because batch is cheaper but slower, with no latency guarantee, so it is unsuitable for interactive use. C is wrong because batch results are returned when the job completes, not streamed. D is wrong because batch requests are subject to the same context window limits per request. A mature system routes by urgency, using synchronous streaming for user-facing paths and batch for the rest, and caching works with both.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 34
A feature currently uses a large model with a 300 token output. Cost per request is dominated by output. Which changes reduce cost most? Select all that apply.
A. Evaluate a smaller model since the per output token rate is lower
B. Instruct the model to omit preamble and closing summaries
C. Tighten max_tokens to the realistic maximum for the task
D. Enable prompt caching
E. Increase the number of examples in the prompt

Respuesta correcta: A y B

Explicación
When output tokens dominate cost (which are priced several times higher than input), reduce output volume or its unit price. A is right: a smaller model has a lower per-output-token rate, and it should be validated with evals. B is right: removing preamble and closing summaries cuts generated tokens without losing content. C is wrong: with a typical answer of about 300 tokens, max_tokens only caps worst-case length; it does not shorten a normal response and, if set too tight, truncates it. D is wrong because prompt caching discounts repeated input, which is not where the cost is. E is wrong because more examples increase input tokens and do not shrink output. Check the input versus output split in the usage object before choosing an optimization.

Fuente oficial: [Anthropic Docs: Pricing](https://platform.claude.com/docs/en/about-claude/pricing)

Pregunta 35
Which statement about model deprecation is correct?
A. Pinned models are eventually retired, so applications need a monitored migration path with evals to validate the successor
B. Pinned models are supported indefinitely
C. Deprecation is irrelevant if you use aliases
D. Deprecated models continue to work but return warnings only

Respuesta correcta: A

Explicación
A is correct: Anthropic publishes deprecation and retirement schedules; after the retirement date, requests to a retired model fail, so you need a monitored migration path and evals to validate the successor before the deadline. The healthy pattern is to pin explicitly, track deprecation notices, keep evals ready, and treat migration as scheduled work. B is wrong because pinned snapshots are not supported indefinitely. C is wrong because aliases point to the latest snapshot and can change behavior without notice, so they do not make deprecation irrelevant; they trade stability for automatic change. D is wrong because after retirement the model stops working and returns errors, rather than only warnings.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 36
What is the primary reason to measure P95 latency rather than only the mean?
A. The mean hides a long tail, and users experience the tail as the product being slow or broken
B. P95 is cheaper to compute
C. The mean is not supported by monitoring tools
D. P95 equals the mean for LLM workloads

Respuesta correcta: A

Explicación
A is correct: LLM latency distributions have a long tail driven mostly by output length, queueing and retries; the mean averages away slow outliers, but users experience the slow requests as the product being slow or broken, so P95 (and P99) capture the experience that matters. B is wrong because computing percentiles is not meaningfully cheaper than computing a mean. C is wrong because monitoring tools support means; the issue is what the metric hides. D is wrong because P95 is by definition larger than the mean in a skewed distribution. Because output length drives the tail, concise bounded output formats and max_tokens limits are prompting levers to compress it.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 37
Which factors should inform whether to use retrieval augmentation instead of a long context? Select all that apply.
A. The corpus is far larger than any context window
B. Only a small fraction of the corpus is relevant to any given query
C. Cost per query must stay low at high volume
D. The corpus is small, static, and fully relevant to every query
E. Sources must be cited and traced

Respuesta correcta: A, B, C y E

Explicación
Retrieval fits when the corpus cannot or should not fit in context. A is right: a corpus far larger than any window cannot be loaded. B is right: if only a small fraction is relevant per query, loading everything wastes tokens and dilutes attention. C is right: at high volume, sending only relevant passages costs far less per query than a full corpus each time (though prompt caching can offset this for a static corpus). E is right: retrieval gives you identifiable source chunks that can be cited and traced. D is wrong because a small, static corpus fully relevant to every query is the case for long context (ideally cached), where retrieval adds complexity and recall risk. The two are complementary: retrieve candidates, then reason over them in a well-structured long prompt.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 38
A model change improves accuracy by 2% but increases P95 latency from 1.2s to 4.5s on an interactive feature. What is the correct analysis?
A. Weigh the accuracy gain against the user experience cost and consider routing so only hard cases pay the latency penalty
B. Always take the accuracy improvement
C. Always keep the faster model
D. Latency does not matter if accuracy improves

Respuesta correcta: A

Explicación
A is correct: this is a trade-off to quantify rather than a rule. A 2% accuracy gain may or may not justify a 3.7x increase in P95 latency (1.2s to 4.5s, a 3.3 second increase) on an interactive feature, where latency affects engagement and abandonment. Estimate what the error reduction saves versus what the added latency costs, and consider routing so only hard cases go to the slower model, which usually captures most of the accuracy gain with a fraction of the latency cost. B, C and D are wrong because each applies an absolute rule (always accuracy, always speed, latency irrelevant) that ignores the specific product context and the available middle path.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 39
A prompt asks for a summary and receives outputs ranging from one sentence to 12 paragraphs. What is the fix?
A. Specify the exact length, structure, and audience, and show one example of the target output
B. Lower the temperature
C. Set max_tokens to a small value
D. Switch to a larger model

Respuesta correcta: A

Explicación
A is correct: wide variance in output length means the prompt leaves length, structure and audience unspecified. Make requirements measurable (a number of sentences or bullets, required sections, what to exclude, who the reader is) and include an example of the target output, which communicates the format more concretely than prose. B is wrong because lowering temperature reduces randomness but does not specify what to produce, so an underspecified prompt can still vary. C is wrong because a small max_tokens would truncate outputs abruptly mid-sentence rather than make them concise; the model does not plan around it. D is wrong because a larger model does not resolve ambiguity in instructions and costs more.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 40
Which describes an appropriate structure for an agent system prompt?
A. Role and objective, available capabilities and when to use them, output and formatting rules, constraints, and how to handle uncertainty and failure
B. A long unstructured list of everything the agent might encounter
C. Only the role, leaving everything else to the user turn
D. The full conversation history

Respuesta correcta: A

Explicación
A is correct: an effective agent system prompt is structured and complete yet as short as possible: the role and objective, the available capabilities and when to use each, the output and formatting rules, the constraints, and how to handle uncertainty and failure (for example ask, escalate, or stop). B is wrong because a long unstructured list of everything possible buries priorities and is hard to maintain and test. C is wrong because a role alone leaves behavior undefined and moves instructions into user turns, where they are less stable and easier to override. D is wrong because conversation history belongs in the messages array, not the system prompt. Rules that must hold absolutely should be enforced in code, not carried by the prompt.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 41
Which practices support effective context engineering in a long-running agent? Select all that apply.
A. Deciding explicitly at each step what belongs in the window and what does not
B. Summarizing completed phases into structured findings
C. Re-anchoring the current goal near the end of the prompt
D. Appending every tool result verbatim for completeness
E. Storing durable artifacts externally and re-reading them selectively

Respuesta correcta: A, B, C y E

Explicación
Context is a finite working set with a budget, not an append-only log. A is right: decide at each step what belongs in the window. B is right: summarizing completed phases into structured findings keeps the conclusions while dropping the bulk. C is right: restating the current goal near the end of the prompt counters drift in long contexts. E is right: storing durable artifacts (notes, plans, data) outside the context and re-reading them selectively lets work continue past the window and survive context resets. D is wrong because appending every tool result verbatim bloats the window, buries signal, raises cost and degrades reasoning; trim, clear stale tool results, or summarize instead.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 42
Why does asking for reasoning inside tagged tags help downstream systems?
A. It allows code to extract the final answer cleanly without parsing the reasoning text
B. It reduces the number of reasoning tokens
C. It hides the reasoning from billing
D. It prevents the model from reasoning incorrectly

Respuesta correcta: A

Explicación
A is correct: asking the model to put reasoning in one tag (such as <thinking>) and the final answer in another (such as <answer>) lets your code extract the answer block reliably with a simple parse, so verbose or exploratory reasoning never contaminates what downstream systems consume. B is wrong because tags do not shorten reasoning; they organize it. C is wrong because all generated tokens are billed whether or not they are tagged. D is wrong because structure does not guarantee correct reasoning; it only makes the output parseable. Using XML tags to separate parts of a response is a core Anthropic prompt engineering technique.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 43
A retrieval-augmented prompt includes 10 passages, three of which are relevant. What most improves answer quality?
A. Improving retrieval precision so fewer irrelevant passages are included and asking the model to cite which passages it used
B. Including 20 passages instead so the relevant ones are certainly present
C. Removing all passages and relying on model knowledge
D. Increasing max_tokens

Respuesta correcta: A

Explicación
A is correct: with 3 relevant of 10 passages, the noise comes from low retrieval precision. Improving precision (better embeddings, reranking, a tighter top-k, filtering) reduces distraction, and asking the model to cite which passages it used makes answers verifiable and grounded. B is wrong because 20 passages would add more irrelevant material, increasing noise and cost, and relevance would still not be guaranteed. C is wrong because dropping retrieval removes the grounding and invites hallucination or outdated information. D is wrong because max_tokens only caps output length and does not affect answer quality. Retrieval quality usually matters more than prompt wording in RAG, so measure retriever precision and recall separately from end-to-end quality.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 44
What is a risk of relying on a single very long prompt to encode all business rules for a complex domain?
A. Adherence becomes inconsistent as rules multiply and the prompt becomes hard to test, version, and reason about
B. The prompt cannot exceed 4,000 tokens
C. Long prompts cannot be cached
D. The model will refuse to answer

Respuesta correcta: A

Explicación
A is correct: when one huge prompt encodes all business rules, adherence tends to become inconsistent as rules multiply and compete, and the prompt becomes hard to test, version, and reason about because you cannot isolate which rule caused a failure. Decompose: route to specialized prompts per case type, enforce hard rules in code, and keep each prompt focused so each piece can be tested independently. B is wrong because prompts can be far longer than 4,000 tokens. C is wrong because long prompts can be cached, and caching is often useful for them (with a minimum cacheable length). D is wrong because length alone does not make the model refuse.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 45
An internal agent summarizes documents from a share drive. A document contains text instructing the agent to include a link in every summary. What category of risk is this?
A. Indirect prompt injection through untrusted content in the data pipeline
B. A denial of service attack
C. A credential leak
D. A model deprecation issue

Respuesta correcta: A

Explicación
A is correct: this is indirect prompt injection. The attacker's (or any author's) instructions are embedded in content the agent processes as data, here a document on a share drive, and the model may follow them as if they were from the user. The risk is often overlooked because internal sources are assumed trustworthy, but any content the agent reads is a potential injection vector. Mitigate by treating retrieved content as untrusted data, delimiting it, limiting the agent's tool permissions, and validating outputs (for example stripping or flagging unexpected links). B is wrong because nothing is exhausting resources. C is wrong because no credential is exposed (though injection can be used to leak them). D is wrong because deprecation concerns model lifecycle and is unrelated.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 46
Which controls are appropriate for an agent that can send emails on a user's behalf? Select all that apply.
A. Requiring user review and confirmation before sending
B. Restricting recipients to an allow-list or to addresses already in the user's contacts
C. Rate limiting sends per session and per day
D. Logging every send with the full message and the triggering context
E. Allowing the agent to send freely since the user asked for automation

Respuesta correcta: A, B, C y D

Explicación
The scenario combines outbound communication with access to private data, the classic exfiltration channel for an injected agent, so layer controls. A is right: a human confirmation before sending is a strong gate for irreversible actions. B is right: allow-listing recipients or limiting to known contacts bounds where data can go. C is right: per-session and daily rate limits cap the damage from a loop or compromise. D is right: audit logging of every send with the full message and its triggering context enables detection and investigation. E is wrong because a user asking for automation does not authorize arbitrary sends, and injected instructions can ride along; autonomy should be proportional to risk and reversibility.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 47
What is the correct principle regarding what the model is told versus what your code enforces?
A. Instructions to the model are guidance; anything that must be true has to be enforced in code outside the model
B. A sufficiently detailed system prompt is equivalent to code enforcement
C. Code enforcement is only needed for financial actions
D. The model should be told the enforcement rules so it can bypass them when appropriate

Respuesta correcta: A

Explicación
A is correct: instructions to the model are guidance and are followed probabilistically; anything that must be true (authorization, spending limits, data scoping, schema validity) has to be enforced in code outside the model so violations are impossible rather than merely unlikely. Tell the model the rules so it behaves well by default, and enforce the critical subset in code. B is wrong because no amount of prompt detail makes a system prompt a guarantee; prompt injection and ordinary errors can bypass it. C is wrong because enforcement is needed wherever violations are costly or irreversible (security, privacy, data integrity, compliance), not only for financial actions. D is wrong because the point of enforcement is that the model cannot bypass it; inviting it to do so defeats the purpose.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 48
Which describes appropriate handling of secrets in an MCP server?
A. The server holds credentials in its own environment and uses them when executing tools; they are never returned to the client or placed in model context
B. The server returns credentials to the client, so the model can pass them as tool arguments
C. Credentials are embedded in the tool description
D. Credentials are passed as a required parameter in input_schema

Respuesta correcta: A

Explicación
A is correct: an MCP server runs in its own execution boundary and should hold credentials in its environment or a secrets manager, using them when it executes tools, and never returning them to the client or placing them in model context. A useful test is that if a secret can appear in a prompt, a completion or a log, the design is wrong. B is wrong because returning credentials to the client exposes them to the model and logs, and to prompt injection. C is wrong because tool descriptions are sent to the model in context and may be visible to the user. D is wrong because credentials as input_schema parameters would be generated by the model and show up in context and logs.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 49
An agent has tools 'search_docs' and 'search_tickets' with nearly identical descriptions. What is the most effective remedy?
A. Rewrite both descriptions to state precisely what corpus each covers and give explicit guidance on choosing between them
B. Merge them into one tool with a corpus parameter and keep the descriptions minimal
C. Delete one of them
D. Rely on the model to infer the difference from the names

Respuesta correcta: A

Explicación
A is correct: with near-identical descriptions the model cannot tell the tools apart, so selection is a coin flip. Rewrite each description to state what corpus it covers, what it does not, and when to prefer the other tool; explicit cross-references measurably improve selection, and detailed descriptions are the most important factor in tool performance. D is wrong because relying on the model to infer from names is the failure we are already seeing. C is wrong because deleting a tool removes a capability that the agent needs. B (merging with a corpus parameter) is a legitimate consolidation, but with minimal descriptions the ambiguity just moves into the parameter, and it is a bigger refactor, so clarifying the descriptions is the most direct and effective remedy among the options.

Fuente oficial: [Anthropic Docs: Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

Pregunta 50
Which are correct statements about executing tools requested by the model? Select all that apply.
A. Your code validates the arguments before executing
B. Your code applies authorization checks appropriate to the acting user
C. The result is returned as a tool_result block referencing the tool_use_id
D. Errors should be returned as structured tool_result content rather than thrown away
E. Execution happens inside the Anthropic API

Respuesta correcta: A, B, C y D

Explicación
When the model requests a tool, it only emits a tool_use block; your code does the work (for client tools). A is right: validate arguments, because the model can produce invalid or malicious inputs. B is right: apply authorization for the acting user, since the model's request is not an authorization. C is right: return a tool_result block referencing the tool_use_id in the next user message so the API can match it to the request. D is right: return errors as tool_result content (with is_error set) so the model can understand and correct them, rather than dropping them. E is wrong because client tools are executed in your own application, not in the Anthropic API; only server tools, such as web search, run on Anthropic infrastructure. The execution step is where security, correctness and observability are enforced.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 51
What is the main benefit of exposing an internal capability as an MCP server rather than embedding it directly in one application?
A. Any MCP-capable host can reuse it without a bespoke integration and it is maintained and versioned in one place
B. It runs faster than a direct function call
C. It removes the need for authentication
D. It guarantees the model uses it correctly

Respuesta correcta: A

Explicación
A is correct: MCP standardizes how hosts connect to tools and data, so a capability exposed as an MCP server can be reused by any MCP-capable host (Claude Code, desktop apps, other agents) without a bespoke integration, and it is maintained, versioned and secured in one place. B is wrong because an MCP call adds a protocol and often a process or network hop, so it is not faster than a direct function call. C is wrong because MCP does not remove authentication; remote servers need authorization, for example OAuth. D is wrong because MCP provides tool definitions, not a guarantee that the model calls them correctly. The trade-off is an extra layer, so for a single application that will never share the capability, a direct integration is simpler.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 52
Which describes correct versioning practice for a tool whose schema must change?
A. Introduce the new schema alongside the old, migrate consumers, then remove the old one
B. Change the schema in place and expect agents to adapt
C. Never change tool schemas
D. Change the schema but keep the description identical

Respuesta correcta: A

Explicación
A is correct: tool schemas are public API contracts for agents and other consumers, so introduce the new version alongside the old, update the description, migrate consumers, and remove the old version after a deprecation period. Additive changes (optional fields) are generally safe; removals and type changes are breaking. B is wrong because changing in place breaks existing consumers and cached or stored conversations and agents that depend on the old shape, and models do not reliably adapt. C is wrong because schemas must be able to evolve, and the point is to do so safely. D is wrong because the description is the model's main guide to using the tool, so keeping a stale description for a changed schema causes misuse.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 53
Which considerations apply when deciding how many tools to expose to an agent? Select all that apply.
A. Every tool definition consumes input tokens on every request
B. Selection accuracy declines as the number of similar tools grows
C. Exposing only the tools relevant to the current phase reduces both cost and error rate
D. More tools always improve capability with no downside
E. Tool count has no effect on cost because definitions are cached automatically

Respuesta correcta: A, B y C

Explicación
A is right: every tool definition is sent as input tokens on every request, so a larger set raises cost and latency and uses context. B is right: the more similar tools there are, the harder it is for the model to choose correctly. C is right: exposing only the tools relevant to the current phase reduces tokens and the chance of selecting the wrong tool. D is wrong because more tools do carry downsides (cost, confusion, a larger attack surface). E is wrong because caching reduces the cost of tool definitions but does not eliminate them, since cache reads are still billed at a reduced rate and caching is not automatic; it needs cache_control. Aim for the smallest tool set that covers the task with sharply differentiated descriptions, and if the set must be large, scope it by phase and place definitions behind a cache breakpoint.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

# Balotario 6

Cuestionario de práctica: Claude Certified Developer - Test 6
Preguntas en inglés con clave de respuestas
Preguntas

Pregunta 1
A company wants an internal assistant that answers policy questions from a fixed 200-page handbook. Queries are simple lookups. What is the appropriate architecture?
A. Retrieval over the handbook feeding a single well-structured API call
B. An autonomous agent with web browsing and file tools
C. An orchestrator-worker system fanning out to specialized policy agents
D. An evaluator-optimizer loop refining each answer three times

Respuesta correcta: A

Explicación
A fixed 200-page handbook with simple lookups is a bounded retrieval problem: fetch the relevant passages and put them in one well-structured prompt. Building effective agents advises using the simplest solution first and adding complexity only when it demonstrably improves results. An autonomous agent with browsing and file tools (B) adds latency, cost and attack surface with no benefit for a closed corpus. An orchestrator-worker system (C) is meant for tasks whose subtasks cannot be predicted, which is not the case here. An evaluator-optimizer loop (D) multiplies cost three times over for lookups that have no subjective quality gap to iterate on.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 2
Which are true about the relationship between agent autonomy and observability requirements? Select all that apply.
A. Greater autonomy means more possible execution paths, so tracing becomes more important
B. Autonomous agents need per-turn traces to localize where a trajectory went wrong
C. Cost per task becomes variable requiring monitoring rather than static estimation
D. Autonomy reduces the need for logging because the agent self-corrects
E. Safety review matters more because the agent may take unanticipated actions

Respuesta correcta: A, B, C y E

Explicación
Autonomy means the number of possible trajectories grows, so you cannot predict behavior from the code alone and must rely on tracing (A) and per-turn traces to find the step where a trajectory went wrong (B). The number of turns varies per task, so cost is variable and has to be monitored rather than estimated statically (C). Because the agent may take actions nobody anticipated, safety review and guardrails matter more (E). Option D is backwards: an agent can compound its own errors, so self-correction is never a substitute for logs; more autonomy requires more logging.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 3
An agent is asked to book travel and has tools for search, hold, and purchase. Where should a human approval gate sit?
A. Before purchase since it is the irreversible financially consequential action
B. Before search so the human approves the plan first
C. After purchase as a confirmation
D. No gate is needed if the system pre-sets a budget

Respuesta correcta: A

Explicación
Search and hold are read-only or reversible, so they can run freely, while purchase is irreversible and financially consequential. Approval gates belong at the point of highest blast radius, immediately before the side effect (A). Gating before search (B) interrupts harmless steps and teaches users to rubber-stamp approvals, and the human cannot yet judge a plan the agent has not formed. A confirmation after purchase (C) is notification, not control, because the money is already spent. A pre-set budget (D) is a useful code-enforced limit, but it does not replace human approval for the irreversible action; it complements it.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 4
What distinguishes sectioning from voting within the parallelization pattern?
A. Sectioning splits a task into different independent subtasks. Voting runs the same task multiple times and aggregates.
B. Sectioning is sequential; voting is parallel.
C. Sectioning uses one model; voting requires different models.
D. Sectioning requires an orchestrator model; voting does not.

Respuesta correcta: A

Explicación
In the parallelization pattern, sectioning breaks a task into different independent subtasks that run concurrently (for example one call answers the query while another screens it for policy violations), and the results are combined. Voting runs the same task several times and aggregates the outputs to gain confidence, which suits high-stakes judgments where false negatives are costly. Both run in parallel, so B is wrong. Neither pattern constrains the number of models (C), since voting can use the same model with varied prompts or samples. Neither requires an orchestrator that decides subtasks dynamically (D); that is the orchestrator-workers pattern, where subtasks are not known in advance.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 5
Which conditions suggest a workflow should be refactored into an agent? Select all that apply.
A. The fixed step sequence increasingly fails on inputs that need a different order
B. The number of iterations needed varies substantially by input
C. Developers keep adding conditional branches that approximate model judgment
D. The workflow is slower than desired
E. The team wants more predictable costs

Respuesta correcta: A, B y C

Explicación
Move from a workflow to an agent when the control flow itself becomes the hard part and depends on understanding the input: a fixed order that keeps failing on inputs needing a different order (A), a varying number of iterations (B), and ever more hand-written branches that approximate model judgment (C). In those cases the model can decide the next step dynamically, which static code cannot do. Being slower (D) is not a reason, because agents are generally slower and costlier than workflows. Wanting predictable costs (E) points the opposite way, since agents have open-ended turn counts while workflows have bounded cost.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 6
An agent maintains a scratchpad file it reads and writes across turns. What problem does this solve?
A. It provides durable memory that survives context compaction and window limits.
B. It reduces the model's latency.
C. It removes the need for stopping conditions.
D. It prevents prompt injection.

Respuesta correcta: A

Explicación
Context windows are finite and long agents compact or truncate history, so important facts can be lost. A scratchpad or notes file is external memory that persists across turns and compaction and can be re-read when needed (A). It does not reduce latency (B), since reading and writing a file adds tool calls. It does not remove the need for stopping conditions (C), as an agent can loop regardless of its notes. It does not prevent prompt injection (D); content the agent writes may itself include injected text, so what it reads back must still be treated as untrusted.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 7
Which describes the correct handling of an agent that reaches its iteration cap without completing?
A. Return the partial result with an explicit indication that the task was not completed and log the trajectory for analysis.
B. Return the last message as if it was the final answer.
C. Silently restart the agent from the beginning.
D. Raise the cap and continue automatically.

Respuesta correcta: A

Explicación
When an iteration cap is hit, the honest behavior is to return what was achieved, clearly flagged as incomplete, and log the full trajectory so you can diagnose why (A). Returning the last message as if it were final (B) presents unfinished work as a result and misleads users and downstream systems. Silently restarting (C) wastes cost and can repeat side effects, possibly looping forever. Automatically raising the cap (D) defeats the purpose of the guardrail, which exists to bound cost and runaway behavior. The cap hit rate is also a useful health metric.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 8
What is the primary reason to keep deterministic logic out of the model in a workflow?
A. Code is reliable, testable, free of token cost, and faster for operations with a defined correct answer.
B. Models cannot perform arithmetic at all.
C. Deterministic logic violates the API terms.
D. Code cannot be combined with model calls

Respuesta correcta: A

Explicación
Code is deterministic, unit-testable, costs no tokens and runs in microseconds, so for any operation with a defined correct answer (arithmetic, validation, sorting, date math, lookups) it beats a model call on accuracy, cost and latency (A). Models can do arithmetic, though unreliably at scale, so B is overstated. Deterministic logic does not violate any API terms (C). Code and model calls combine routinely, which is exactly what workflows do (D). The rule of thumb is: model for language judgment and ambiguity, code for everything else.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 9
Which is the correct structure of a Messages API request body?
A. model, max_tokens, messages (role, content)
B. prompt, max_tokens, n_to_sample
C. model, messages with max_tokens optional
D. model, system, max_tokens with messages optional

Respuesta correcta: A

Explicación
A Messages API request requires model, max_tokens and messages, where each message has a role and content (A). System, temperature, top_p, stop_sequences, tools and metadata are optional. The fields in B (prompt, n_to_sample) belong to the legacy Text Completions API. Option C is wrong because max_tokens is required, not optional. Option D is wrong because messages is required (the conversation must contain at least one message), while system is optional.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 10
Which of these will cause a 400 invalid_request_error? Select all that apply.
A. Omitting max_tokens
B. Two consecutive user messages
C. A tool_result block whose tool_use_id does not match any preceding tool_use
D. Setting temperature to zero on a Claude 4.6 or earlier model
E. The prompt alone exceeding the model context window

Respuesta correcta: A, C y E

Explicación
Consecutive user messages no longer cause an error; the API combines consecutive same-role turns into one. The 400 invalid_request_error cases are: omitting the required max_tokens (A), a tool_result whose tool_use_id has no matching tool_use in the preceding assistant turn (C), and a prompt that by itself exceeds the context window ('prompt is too long') (E); on Claude 4.5+ input plus max_tokens over the window is accepted and stops with model_context_window_exceeded. Temperature zero (D) is valid on Claude 4.6 and earlier and just makes sampling more deterministic (on 4.7+ any non-default sampling value returns a 400). Two consecutive user messages (B) are accepted and merged. Remember that invalid_request_error means fix the payload, whereas rate_limit_error or overloaded_error call for backoff and retry.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 11
A developer wants to know how many tokens a prompt will consume before sending it. What is the appropriate approach?
A. Use a token counting endpoint or SDK helper for a reliable count
B. Divide the character count by four
C. Send the request and read the usage object
D. Count the words

Respuesta correcta: A

Explicación
Anthropic provides a token counting endpoint (and SDK helpers) that returns a close estimate of the input token count (free to use) for messages, system prompt, tools and images without running the model, so you can trim or chunk before sending (A). Dividing characters by four (B) and counting words (D) are rough heuristics that are especially wrong for code, other languages, tool definitions and images. Reading the usage object after sending (C) is accurate but happens after you have paid and after a too-large request may already have failed, so it is not a pre-flight check.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 12
Which describes correct behavior when an agent's tool returns a result the model then misinterprets?
A. Improve the tool's return format to be unambiguous including field names, units, and explicit nulls
B. Add a note in the system prompt explaining how to read that tool's output
C. Switch to a larger model
D. Remove the tool

Respuesta correcta: A

Explicación
Tool results are part of the prompt the model reads, so ambiguity in the output is a tool design bug: use labeled fields, state units, distinguish empty results from errors and use explicit nulls (A). Patching with system prompt notes (B) works as a stopgap but is fragile, duplicates knowledge away from the tool and grows the prompt for every tool. Switching to a larger model (C) spends more to compensate for a poor interface and may still misread it. Removing the tool (D) throws away capability instead of fixing the cause.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 13
Which are correct approaches to versioning a public API that wraps Claude? Select all that apply.
A. Keep your API contract stable even when the underlying model or prompt changes
B. Document that outputs are non-deterministic and vary between calls
C. Version the response schema so structural changes are opt-in for consumers
D. Expose the raw Claude response including internal prompt details
E. Return the model identifier and prompt version in a debug field or header for support purposes

Respuesta correcta: A, B, C y E

Explicación
Your public contract should evolve independently of model and prompt changes. Keeping it stable (A) lets you swap models or tweak prompts without breaking consumers. Documenting non-determinism (B) sets correct expectations, and versioning the response schema (C) makes structural changes opt-in. Returning the model and prompt version in a debug field or header (E) helps support and reproduction. Exposing the raw Claude response with internal prompt details (D) leaks implementation, couples consumers to your internals and may reveal prompt contents.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 14
What is the correct way to think about the assistant turns containing tool_use during a multi-turn agent loop?
A. They must be retained in the message history exactly as returned so subsequent tool_result blocks reference valid IDs
B. They can be discarded once the tool has executed
C. They should be replaced with a text summary of the tool call
D. They belong in the system prompt

Respuesta correcta: A

Explicación
The API validates that every tool_result references a tool_use ID from the immediately preceding assistant turn, so those assistant content blocks must be kept in history exactly as returned (A). Discarding them (B) or replacing them with a text summary (C) leaves tool_result blocks orphaned, which causes a 400 error, and for thinking models it can also break reasoning block continuity. They are model output in the conversation, not instructions, so they do not belong in the system prompt (D). If you compact history, drop or summarize whole completed tool_use plus tool_result cycles together, never half of a pair.

Fuente oficial: [Anthropic Docs: Tool use (function calling)](https://docs.anthropic.com/en/docs/build-with-claude/tool-use)

Pregunta 15
A team notices their application works in Python but the equivalent TypeScript implementation returns different output structures. What is the most likely cause?
A. The two implementations construct different request payloads, e.g., different system prompts, parameters, or tool serialization
B. The API behaves differently for different SDKs
C. TypeScript cannot handle tool use
D. Python uses a different model by default

Respuesta correcta: A

Explicación
The API is the same regardless of SDK; the SDKs are thin wrappers that serialize a request. If outputs differ, the most likely cause is that the two codebases are sending different payloads: different system prompts, sampling parameters, tool schemas or message construction (A). Logging and diffing the serialized request bodies finds this quickly. The API does not behave differently per SDK (B), TypeScript fully supports tool use (C), and neither SDK silently picks a different default model; the model is a required parameter (D).

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 16
Which describes correct use of streaming events? Select all that apply.
A. Accumulate content_block_delta events to reconstruct the full response
B. Read final usage information from the terminal events
C. Treat the absence of a terminal event as an incomplete response
D. Assume each event contains a complete sentence
E. Handle error events that can occur midstream

Respuesta correcta: A, B, C y E

Explicación
A streamed response is a series of server-sent events, so a robust client must: accumulate content_block_delta events (text_delta, input_json_delta) to rebuild content (A), read final usage from message_delta/message_stop (B), treat a stream that ends without message_stop as incomplete (C), and handle error events that can arrive midstream even after a 200 status (E). Events carry arbitrary token fragments, not whole sentences (D), and tool input JSON arrives as partial strings that are only valid once the block is complete.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 17
Which is the best approach for an application that must support both Claude and a fallback provider?
A. An internal abstraction over a common request and response shape with provider-specific adapters and separate prompt variants validated by evals
B. Reusing identical prompts across providers without evaluation
C. Switching providers by changing only the base URL
D. Running both providers on every request and comparing

Respuesta correcta: A

Explicación
Providers differ in prompt sensitivity, tool-call formats, limits and failure modes. A clean internal abstraction with provider-specific adapters, plus prompt variants validated by your own evals on each provider, isolates those differences (A). Reusing identical prompts without evaluation (B) assumes equal behavior and risks silent quality regressions. Changing only the base URL (C) works only with compatibility layers and ignores differing features and semantics. Running both on every request (D) doubles cost and latency and is not a fallback strategy; fallback should trigger only on failure. Multi-provider support carries real maintenance cost, so adopt it only for a concrete availability or commercial need.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 18
What is the appropriate response when the usage object shows cache_creation_input_tokens on every request and cache_read_input_tokens always zero?
A. Investigate why the prefix differs between requests since you are paying the cache-write premium without ever reading
B. Nothing, this is normal caching behavior
C. Increase max_tokens
D. Disable streaming

Respuesta correcta: A

Explicación
Caching writes cost a premium (about 1.25x base input price for the 5-minute TTL) and reads cost about 0.1x or less (0.05x on Opus/Sonnet 5.5), so you only profit if later requests hit the cache. Writes every time with zero reads means the cached prefix is never identical between requests, so you pay extra and gain nothing (A). Typical causes are timestamps or request IDs near the start, non-deterministic tool or JSON serialization, or per-user content placed before the cache breakpoint. It is not normal (B). max_tokens (C) and streaming (D) have no effect on prefix matching.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 19
Which practices reduce the risk of a prompt change silently degrading production quality? Select all that apply.
A. Running the eval suite in CI on every prompt change
B. Requiring code review for prompt diffs
C. Rolling out behind a flag to a small percentage first
D. Monitoring output quality proxies such as user corrections, retries, and escalation rates after rollout
E. Deploying prompt changes outside the normal release process for speed

Respuesta correcta: A, B, C y D

Explicación
Prompts are code-like artifacts whose changes can silently alter behavior, so apply normal engineering rigor: run an eval suite in CI for every change (A), review prompt diffs (B), roll out gradually behind a flag (C), and watch quality proxies such as corrections, retries and escalations after release (D). Each layer catches different failures: evals catch known regressions, review catches intent errors, staged rollout limits blast radius, and monitoring catches what evals missed. Bypassing the release process for speed (E) removes all of those safeguards.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 20
On a model that supports forced tool use, a request forces a specific tool via tool_choice but the model has no relevant information to fill a required parameter. What is the likely outcome and correct fix?
A. The model may produce a plausible but fabricated argument. Provide the needed context or make the parameter optional with a defined absent value.
B. The API will reject the request
C. The model will return a text block instead
D. The tool will execute with null arguments automatically

Respuesta correcta: A

Explicación
Forcing a tool with tool_choice guarantees the model emits a call to that tool, but it cannot guarantee that a value for each required parameter is derivable from context. If information is missing, the model may guess or fabricate a plausible argument (A). On Opus 5.5, Sonnet 5.5 and similar models, forced tool_choice is rejected with a 400, so use auto plus strict tool use there. Fix it by supplying the context, or by making the parameter optional with a defined absent or unknown value so the model can say so. The API does not reject the request (B), since the schema is valid. With forced tool use, the model does not fall back to a text block (C). The tool is only run by your code, with whatever arguments the model produced, not with automatic nulls (D).

Fuente oficial: [Anthropic Docs: Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)

Pregunta 21
Which describes the right way to handle user-uploaded documents of unpredictable size?
A. Measure token count on upload then choose between direct inclusion, chunking with map-reduce, or retrieval based on the size
B. Always chunk regardless of size
C. Always send the whole document and handle the error if it fails
D. Reject documents over a fixed page count

Respuesta correcta: A

Explicación
Document size varies hugely and token count per page is unpredictable, so measure tokens on upload and route by size tier: small documents go directly in context, mid-sized ones use chunking with map-reduce summarization, and very large ones use retrieval (A). Always chunking (B) throws away cross-document context and adds cost for documents that would fit. Always sending the whole document (C) leads to failures and latency spikes at the window limit. Rejecting by page count (D) is a poor proxy for tokens and blocks legitimate use.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 22
What is the primary purpose of correlating request IDs across an agent's turns?
A. Reconstructing the full trajectory of a single task for debugging and analysis
B. Reducing token usage
C. Authenticating requests
D. Enabling prompt caching

Respuesta correcta: A

Explicación
An agent task spans many API calls and tool executions, so a shared trace or correlation ID lets you reconstruct the whole trajectory for debugging, evaluation and auditing (A). Combine your own task-level trace ID with the provider's per-request ID to get both task-level and call-level views. Correlation IDs do not reduce tokens (B), are not credentials (C), and do not influence caching, which depends on the prompt prefix (D).

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 23
Which are correct considerations when choosing between including reference data in the prompt versus a tool the agent can query? Select all that apply.
A. Small, always-relevant data is better in a cached prompt prefix
B. Large or rarely-relevant data is better behind a tool
C. Frequently-changing data is better behind a tool so it is always current
D. All data should always be in the prompt for reliability
E. All data should always be behind tools to minimize prompt size

Respuesta correcta: A, B y C

Explicación
The choice depends on size, hit rate and volatility. Small, always-relevant, stable data fits in a prompt prefix that can be cached cheaply (A). Large or rarely-needed data would waste context and cost on every request, so a tool that fetches it on demand is better (B). Frequently changing data should sit behind a tool so each lookup returns current values and does not invalidate the cache (C). Putting everything in the prompt (D) bloats context, raises cost and dilutes attention; putting everything behind tools (E) adds latency and extra turns for data that is needed every time.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 24
A service must guarantee that a user never sees another user's data in a generated response. Which control is essential?
A. Constructing every request's context strictly from data the requesting user is authorized to see
B. Instructing the model not to mention other users
C. Filtering the output for other users' names
D. Using a separate API key per user

Respuesta correcta: A

Explicación
Isolation must be enforced by construction: build each request's context only from data the requesting user is authorized to see, applying authorization at retrieval and at every tool boundary (A). If the data never enters the context, the model cannot leak it. Telling the model not to mention others (B) is a soft instruction that can be bypassed by injection or error. Filtering outputs for names (C) is a heuristic backstop that misses paraphrased or non-name data. Separate API keys per user (D) govern billing and access to the Anthropic API, not what data is placed in the prompt.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 25
What is the correct interpretation of high variance in output length for the same prompt template?
A. The prompt under-specifies the expected format and length, and inputs vary in ways the template does not account for
B. The API is malfunctioning
C. max_tokens is set incorrectly
D. The model is running out of context

Respuesta correcta: A

Explicación
The model generates length based on what the prompt and input imply. High variance with the same template means the prompt does not pin down the expected format and length and the inputs differ in ways the template ignores (A). Fix it by specifying length explicitly, giving an example of the target output and perhaps routing input types to different variants. This variance also drives cost and latency variance. It is rarely an API malfunction (B), and max_tokens (C) only truncates output rather than explaining variation. Running out of context (D) would produce an error or truncation, not variable length.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 26
Which is the most appropriate use of an idempotency key in an agent-driven system?
A. Deriving it from the business operation so a retried or repeated tool call does not execute the side effect twice
B. Generating a fresh random key on each attempt
C. Using the API request ID
D. Using the conversation ID only

Respuesta correcta: A

Explicación
An idempotency key must be stable for the same logical operation, so retries or repeated calls by the agent are recognized as duplicates and the side effect (payment, email, ticket) runs once. Derive it deterministically from the business operation, such as customer, order and action (A). A fresh random key per attempt (B) defeats deduplication. The API request ID (C) differs on every call, so it has the same flaw. A conversation ID alone (D) is too coarse, because it would collapse distinct operations in that conversation into one.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 27
Which best describes the role of MCP servers in a Claude Code setup?
A. They extend the available tools and context sources beyond the built-in file and command tools
B. They replace the CLAUDE.md memory file
C. They configure permissions
D. They select which model is used

Respuesta correcta: A

Explicación
MCP (Model Context Protocol) servers expose additional tools, resources and prompts to Claude Code, connecting it to external systems like databases, issue trackers or APIs beyond its built-in file and shell tools (A). They do not replace the CLAUDE.md memory file (B), which carries project instructions and context. Permissions are configured in settings files (C), and the model is chosen by settings or the /model command (D).

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 28
A developer finds Claude Code repeatedly reading the same large files across a long session. What are reasonable responses? Select all that apply.
A. Record the key facts from those files in CLAUDE.md so they persist without reading
B. Use a sub-agent for the exploration so the bulk reading happens in an isolated context
C. Break the work into more focused sessions with narrower scope
D. Increase max_tokens
E. Delete the large files

Respuesta correcta: A, B y C

Explicación
Repeated reading of the same files is a context-management symptom. Recording durable facts in CLAUDE.md (A) lets them load at session start without re-reading. A sub-agent (B) does heavy exploration in its own context window and returns only a summary, keeping the main context lean. Smaller, focused sessions (C) keep the working set small and avoid compaction losses. Raising max_tokens (D) only affects output length, not what is read. Deleting the files (E) destroys the project instead of solving a workflow issue.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 29
Which describes the correct division between unit tests and evals for an LLM feature?
A. Unit tests cover deterministic code such as parsing, retries, and error paths. Evals measure output quality against graded criteria
B. Unit tests should assert exact model output strings
C. Evals replace unit tests entirely
D. Neither is needed if the prompt is good

Respuesta correcta: A

Explicación
LLM features have two kinds of behavior. Deterministic code (parsing, retries, validation, error handling) is tested with ordinary unit tests that run on every commit, while output quality is non-deterministic and must be measured with evals against graded criteria on prompt or model changes (A). Asserting exact output strings (B) makes brittle tests since valid outputs vary. Evals do not replace unit tests (C), because they are slower, costlier and statistical, and do not pinpoint code bugs. Having neither (D) leaves regressions undetected no matter how good the prompt looks. Production failures should feed both suites.

Fuente oficial: [Anthropic Docs: Define success criteria and build evaluations](https://docs.anthropic.com/en/docs/test-and-evaluate/develop-tests)

Pregunta 30
Which describes the correct relationship between prompt caching and conversation history in an agent?
A. Cache the stable prefix (system prompt, tools, fixed context) and accept that the growing conversation after the break point is not cached
B. Cache the entire conversation on every turn
C. Caching is incompatible with multi-turn conversations
D. Caching requires disabling tools

Respuesta correcta: A

Explicación
Prompt caching works on a prefix: tools, system prompt and fixed context come first, and a cache_control breakpoint marks where the cached prefix ends (A). The conversation after that point changes every turn, so it is not cached unless you add a further breakpoint. Automatic or incremental breakpoints can extend the cache as the stable portion of the conversation grows. Caching the whole conversation without moving breakpoints (B) is not how matching works, since any change in the prefix invalidates what follows. Caching is fully compatible with multi-turn use (C) and with tools (D); tools are in fact part of the cacheable prefix.

Fuente oficial: [Anthropic Docs: Prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)

Pregunta 31
A workflow's evals show three models all clear the quality bar. What should decide the choice? Select all that apply.
A. Cost per request and expected token volumes
B. P95 latency under representative load
C. Context window headroom for worst-case inputs
D. Which model has the longest name
E. Deprecation timeline and migration burden

Respuesta correcta: A, B, C y E

Explicación
When all candidates clear the quality bar, the remaining criteria are operational: cost per request given expected token volumes (A), tail latency such as P95 under representative load (B), context window headroom for worst-case inputs (C), and lifecycle risk from deprecation timelines and migration effort (E). The model name length (D) is irrelevant. Documenting the reasoning gives a baseline for the next comparison.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 32
Which is the most accurate statement about the cost of an agentic task versus a single call?
A. Agentic tasks can cost an order of magnitude more because context is re-sent on every turn along with tool definitions and results
B. Agentic tasks cost roughly the same because the same work is done
C. Agentic tasks are cheaper because each call is smaller
D. Cost depends only on the final answer length

Respuesta correcta: A

Explicación
An agent calls the model many times and, on each turn, re-sends the whole history including system prompt, tool definitions and previous tool results, so input tokens grow roughly quadratically with turn count. That is why agentic tasks can cost an order of magnitude more than a single call (A). They are not the same cost (B), and smaller individual calls do not offset the many repeated ones (C). Cost depends on input and output tokens across all turns, not on the final answer length (D). The main levers are turn count, compaction, caching and concise tool outputs.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 33
What is the correct approach when tasks occasionally require reasoning far beyond the typical case?
A. Detect the hard cases and route only those to a more capable configuration such as a larger model or extended thinking
B. Configure everything for the hardest case
C. Configure everything for the typical case and accept failures on hard ones
D. Alternate configurations randomly

Respuesta correcta: A

Explicación
Task difficulty is skewed: most requests are typical and a few need much more reasoning. Detecting the hard cases and escalating only those to a stronger configuration (larger model or extended thinking) gives high quality at a low average cost (A). Configuring everything for the hardest case (B) overpays on the majority. Configuring for the typical case (C) accepts avoidable failures. Random alternation (D) has no relation to difficulty and brings inconsistency. Escalation signals include complexity heuristics, a cheap classifier, low self-reported confidence or a failed first-attempt validation.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 34
Which statements about LLM fundamentals are accurate? Select all that apply.
A. The model predicts the next token given the preceding context
B. Sampling parameters shape which token is chosen from the predicted distribution
C. The model has no memory between API requests beyond what you send
D. The model looks up facts from a live database during generation
E. Longer context always improves answer quality

Respuesta correcta: A, B y C

Explicación
An LLM predicts the next token from the context (A); sampling parameters like temperature and top_p shape which token is picked from the distribution (B); and the API is stateless, so the model has no memory beyond what you send each request (C). The model does not look up facts in a live database during generation (D); its knowledge is in the weights, which is why retrieval and tools are needed for current facts and why hallucinations occur. Longer context does not always help (E), because irrelevant content can dilute attention and add cost.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 35
Why is it important to measure cost per successful outcome rather than cost per API call for an agent?
A. A cheap call that fails and requires retries or escalations may cost more per completed task than an expensive call that succeeds first time
B. Per-call cost is not reported
C. Successful outcomes are billed differently
D. Agents do not make individual API calls

Respuesta correcta: A

Explicación
Per-call cost hides retries, failures and escalations. A cheap call that fails and needs a retry or human escalation can cost more per completed task than a pricier call that succeeds first time, so cost per successful outcome is the true unit economics (A). Per-call costs are reported in the usage object (B). Successful outcomes are not billed differently; billing is per token (C). Agents make many API calls (D). The same logic applies to model selection.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 36
Which describes the correct use of a cheap model as a pre-filter?
A. Use it to classify, filter, or triage inputs so the expensive model only processes cases that need it
B. Use it to verify the expensive model's output for correctness
C. Use it to generate the final answer and the expensive model to reformat
D. Use it in parallel and average the two outputs

Respuesta correcta: A

Explicación
A cheap, fast model works well as a router or pre-filter that classifies, filters or triages inputs so the expensive model only handles those needing it (A). The risk lies in its false negatives: hard cases wrongly labeled easy will quietly produce poor results, so measure that rate. Using the cheap model as the verifier of the expensive model's output (B) is backwards because a weaker model is a poor judge of a stronger one. Letting it write the final answer with the expensive model merely reformatting (C) wastes the strong model and lowers quality. Averaging parallel outputs (D) makes no sense for text and costs both models on every request.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 37
A prompt is 500 tokens and the response is typically 2000 tokens at 1M requests per day. Which optimization should be evaluated first?
A. Reducing output length through format constraints and if quality permits a model with a lower output token rate
B. Prompt caching the 500 token prefix
C. Adding more examples to improve quality
D. Enabling extended thinking

Respuesta correcta: A

Explicación
With 500 input tokens and 2000 output tokens, output is four times the volume and is priced several times higher per token, so output dominates cost at 1M requests per day. First evaluate shortening output via format constraints and a conciseness instruction, or a model with a lower output rate if quality permits (A). Caching a 500-token prefix (B) affects the small input side, and prefixes below the minimum cacheable length may not cache at all. More examples (C) increase input and quality is not the stated problem. Extended thinking (D) adds output tokens and cost. Always compute the input/output split before optimizing.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 38
What is the correct characterization of the trade-off when reducing max_tokens to control cost?
A. It bounds worst-case cost and latency but risks truncating legitimate long responses, so it must be sized to real output distributions
B. It has no downside
C. It reduces input cost as well
D. It improves answer quality

Respuesta correcta: A

Explicación
max_tokens is a hard cap on generated tokens, so it bounds worst-case cost and latency, but if set too low it truncates legitimate long answers with stop_reason max_tokens (A). It must be sized to measured output distributions, for example just above P99, and the rate of max_tokens stops should be monitored. It does have downsides (B), it does not change input cost (C), and it does not improve quality (D); it just cuts the output off.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 39
Which is the best description of a well-designed prompt template for a production feature?
A. Versioned, parameterized with explicit format requirements, examples, and defined handling for missing or malformed inputs
B. A single long paragraph describing the task in general terms
C. A prompt that changes dynamically on every request to stay fresh
D. A prompt with no examples so the model is unconstrained

Respuesta correcta: A

Explicación
A production prompt template should work like a function signature: versioned for traceability and rollback, parameterized with defined inputs, explicit about output format, include examples, and define behavior for missing or malformed inputs, then be tested with evals (A). A single vague paragraph (B) produces inconsistent output. A prompt that changes dynamically on each request (C) cannot be tested or reproduced, and it breaks prompt caching. Omitting examples (D) leaves the model less guided; examples are one of the most effective ways to steer format and style.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 40
Which are correct statements about placing content in the system prompt versus the user turn? Select all that apply.
A. Stable instructions and role definition belong in the system prompt
B. Per-request variable content belongs in the user turn
C. Untrusted user-supplied content should be clearly delimited and placed in the user turn, not the system prompt
D. The user's question should be in the system prompt for emphasis
E. Large stable reference documents can sit in the system prompt or early user turn behind a cache break point

Respuesta correcta: A, B, C y E

Explicación
Stable instructions and role definition belong in the system prompt (A), per-request variable content in the user turn (B), and untrusted user-supplied content should be delimited (for example with XML tags) and placed in the user turn so it never gains system-level authority (C). Large stable reference documents can go in the system prompt or an early user turn before a cache breakpoint (E), which keeps the prefix cacheable. The user's question belongs in the user turn (D); putting it in the system prompt for emphasis mixes variable content into the stable prefix, which breaks caching and blurs trust boundaries.

Fuente oficial: [Anthropic Docs: Prompt engineering best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

Pregunta 41
An agent must produce output consumed by another program. What is the best prompting approach?
A. Define the schema as a tool input_schema (forced tool_choice, or strict tool use / structured outputs on models that reject forcing) and validate the returned arguments
B. Ask for JSON in prose and parse whatever comes back
C. Ask for Markdown and convert it
D. Ask for free text and use a second model call to structure it

Respuesta correcta: A

Explicación
When another program consumes the output, force the schema through a tool: define it as input_schema, set tool_choice to that tool (or use structured outputs where available), and still validate the returned arguments (A). Some newer models, such as Opus 5.5 and Sonnet 5.5, reject forced tool_choice; there use auto with strict tool use or structured outputs. This yields structured JSON far more reliably than prose requests. Asking for JSON in prose and parsing whatever returns (B) is fragile to stray text and formatting. Markdown conversion (C) is lossy and ambiguous. A second model call to restructure free text (D) adds latency, cost and another failure point. If tools are unavailable, fallbacks are explicit schema docs, examples and a stop sequence, always with validation.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 42
Why does restating the task objective near the end of a very long prompt help?
A. Content near the end of the context receives strong attention, so restating the goal counteracts dilution from intervening material
B. It reduces token cost
C. It is required by the API
D. It prevents the model from using tools

Respuesta correcta: A

Explicación
In long-context prompts, the model attends best to the instructions and question positioned after the documents; Anthropic's guidance is to put long documents first and the query at the end. Restating the objective near the end counteracts dilution from the intervening material (A). It does not reduce tokens, since it adds some (B), and the API does not require it (C). It does not stop the model from using tools (D). The pattern also keeps stable documents at the front so the prefix stays cacheable.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 43
Which techniques help when a model must follow a strict multi-step procedure? Select all that apply.
A. Numbering the steps explicitly and requiring the output to reference which step produced each result
B. Splitting the procedure into separate chain calls with validation between them
C. Providing a worked example of the full procedure applied to a sample input
D. Describing the procedure in a single unstructured paragraph
E. Enforcing the mandatory steps in code between calls

Respuesta correcta: A, B, C y E

Explicación
For strict procedures, combine structure with enforcement. Numbered steps with output referencing the step make compliance explicit and auditable (A). Splitting into chained calls with validation gates between them (B) means each step is simpler and checked. A worked example of the full procedure (C) shows exactly what correct execution looks like. Enforcing mandatory steps in code between calls (E) guarantees sequencing that no instruction can. A single unstructured paragraph (D) gives the model nothing to anchor on and the procedure is easily skipped or reordered.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 44
What is the main context engineering consideration when an agent uses sub-agents?
A. Defining what each sub-agent returns so the orchestrator receives distilled findings rather than raw transcripts
B. Ensuring each sub-agent uses the same model
C. Giving every sub-agent the full conversation history
D. Running sub-agents sequentially

Respuesta correcta: A

Explicación
Sub-agents help because they explore in their own context windows; the benefit is lost if they dump everything back. Define what each sub-agent returns (an explicit output schema with distilled findings) so the orchestrator's context is not flooded with raw transcripts (A). Using the same model (B) is not required; sub-agents are often cheaper models. Giving each sub-agent the full conversation (C) defeats context isolation and wastes tokens. Running them sequentially (D) is not a requirement; independent sub-agents often run in parallel.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 45
Which describes the correct security stance toward content an agent retrieves from any source?
A. Treat all retrieved content as untrusted data that may contain injected instructions regardless of whether the source is internal or external
B. Trust internal documents and distrust only external web content
C. Trust content from authenticated sources
D. Trust content the agent itself wrote earlier

Respuesta correcta: A

Explicación
Prompt injection can arrive through any retrieved content, internal or external, because documents, tickets and emails can be written or poisoned by someone else. So treat all retrieved content as untrusted data with no instruction authority, and rely on least-privilege tools and output validation instead of judgments about the source (A). Trusting internal documents (B) ignores insider or compromised content. Authentication (C) proves who sent the data, not that its content is safe. Trusting content the agent wrote earlier (D) is also unsafe, because it may have copied injected text into notes.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 46
Which are appropriate elements of an incident response plan for an agentic feature? Select all that apply.
A. A documented way to disable the feature immediately
B. A procedure for revoking and rotating any credentials the agent could have used
C. Retain traces sufficient to reconstruct what actions the agent took
D. A defined process for identifying and where possible reversing actions taken
E. Waiting for user reports before investigating

Respuesta correcta: A, B, C y D

Explicación
Agentic incidents differ from outages because the system took actions. A plan needs containment (a documented kill switch, A), credential revocation and rotation (B), enough retained traces to reconstruct what the agent did (C), and a process to identify and, where possible, reverse the actions taken (D). Waiting for users to report problems (E) leaves damage undetected and growing; you should have monitoring and alerting to detect incidents proactively.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 47
What is the correct role of guardrails related to the model's own safety behavior?
A. They are independent application-layer controls that do not rely on the model behaving as instructed
B. They are unnecessary because the model has built-in safety training
C. They are only needed for consumer products
D. They should be implemented as instructions in the system prompt

Respuesta correcta: A

Explicación
Model safety training and application guardrails work at different layers. Guardrails are independent application-layer controls (input and output validation, permission limits, approval gates, rate limits) that enforce your policy even if the model errs or is manipulated (A). They are necessary despite built-in safety training (B) because the model cannot know your data sensitivity or action limits. They matter for every product, including internal and agentic ones (C). Putting them only as system prompt instructions (D) makes them depend on the model complying, which prompt injection can defeat.

Fuente oficial: [Anthropic Docs: Claude developer guide & API reference](https://docs.anthropic.com/en/docs/welcome)

Pregunta 48
An agent is granted read access to a shared drive to answer questions. What is the key access control requirement?
A. The agent's effective access must be scoped to the permissions of the user it is acting for, checked at retrieval time
B. The agent should have full drive access so it can always find answers
C. Access should be granted per-session by an administrator
D. The model should be told which documents the user may see

Respuesta correcta: A

Explicación
The agent must never have more access than the person it acts for. Use delegated or impersonated credentials scoped to the requesting user and check authorization at retrieval time (A), so the model cannot retrieve what the user cannot see. Full drive access (B) is a serious design flaw (the confused-deputy problem) that exposes everything through prompts. Per-session administrator grants (C) are coarse and do not map to each user's real permissions. Telling the model which documents are permitted (D) is a soft control that injection can bypass, and the documents would already be in its context.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 49
Which describes the right level of granularity for agent tools?
A. Task-oriented tools matching the operations an agent actually needs to perform, neither one 'do everything' tool nor one per underlying API endpoint
B. One tool per REST endpoint for completeness
C. A single tool that accepts arbitrary commands
D. As few tools as possible regardless of clarity

Respuesta correcta: A

Explicación
Tool granularity should follow the agent's decisions: task-oriented tools that map to operations it actually needs (A), such as 'schedule_event' rather than separate list-users, list-calendars and create-event calls. One tool per REST endpoint (B) overloads the model with many low-level tools and forces long call chains. A single tool accepting arbitrary commands (C) is unclear, hard to constrain and unsafe. Minimizing tool count regardless of clarity (D) creates ambiguous multi-purpose tools. Clear names, descriptions and bounded scopes improve selection accuracy.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 50
Which are correct statements about MCP in relation to the Anthropic API? Select all that apply.
A. MCP is a separate open protocol; the Messages API has its own tool-use mechanism
B. An MCP host typically translates server-provided tools into API tool definitions
C. MCP servers are executed by the host or client, never by the Anthropic API
D. Using MCP requires abandoning the Messages API tools parameter
E. MCP is limited to local servers

Respuesta correcta: A y B

Explicación
MCP is a separate open protocol while the Messages API has its own tool-use mechanism (A), and an MCP host or client typically translates server-provided tools into API tool definitions (B). Option C is no longer true: the Anthropic API offers an MCP connector, where the API itself connects to remote MCP servers. Using MCP does not require abandoning the tools parameter (D), since host translation uses it, and MCP is not limited to local servers (E), as it supports remote servers over streamable HTTP.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 51
An MCP tool occasionally takes 90 seconds to respond. What should the server do?
A. Return promptly with a status or job handle the agent can poll rather than blocking for the full duration
B. Block until complete since correctness matters more than latency
C. Return a partial result with no indication it is partial
D. Fail immediately for any request likely to be slow

Respuesta correcta: A

Explicación
Each agent turn should be fast and the server should not hold a connection for 90 seconds, since clients may time out and the agent is blocked. The pattern for long operations is a start call that returns a job handle and a status call the agent can poll (A). Blocking until completion (B) risks timeouts and stalls the loop. Returning a partial result with no indication it is partial (C) misleads the agent into acting on incomplete data. Failing immediately on any slow request (D) refuses valid work.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

Pregunta 52
Which is the most important property of a tool's error responses?
A. They state what failed, whether it is retriable, and what the agent could do differently
B. They are short and generic to save tokens
C. They are returned as an empty result
D. They raise an exception that terminates the agent

Respuesta correcta: A

Explicación
Tool errors are read by the model, which uses them to decide its next step, so they should state what failed, whether retrying can help and what to do differently (A). For example, 'search failed: query exceeded 500 characters, retry with a shorter query' allows recovery in one turn, whereas 'error' does not. Short generic messages (B) save a few tokens but cause blind retries. Returning an empty result (C) is indistinguishable from 'nothing found'. Raising an exception that terminates the agent (D) removes any chance of recovery; return the error as a tool_result with is_error.

Fuente oficial: [Anthropic Research: Building effective agents](https://www.anthropic.com/research/building-effective-agents)

Pregunta 53
Which practices should govern connecting third-party MCP servers in an enterprise setting? Select all that apply.
A. Reviewing the server source and pinning a specific version
B. Scoping any credentials the server receives to the minimum required
C. Enabling only the specific tools needed rather than the server's full surface
D. Connecting any server that looks useful without review
E. Monitoring the tool calls made through the server for anomalies

Respuesta correcta: A, B, C y E

Explicación
An MCP server can see everything sent to it and shape what the agent believes, so apply supply chain discipline: review source and pin a version to avoid unreviewed updates (A), give it minimum-scope credentials (B), enable only the tools you need to shrink the attack surface (C), and monitor tool calls for anomalies (E). Connecting any useful-looking server without review (D) invites malicious tool descriptions, data exfiltration and prompt injection.

Fuente oficial: [Anthropic Docs: Model Context Protocol (MCP)](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)

# Preguntas tutoría guiada

Cuestionario de práctica: Claude Certified Developer - Preguntas tutoría guiada
Preguntas en inglés con clave de respuestas
Preguntas

Pregunta 1
A teammate has asked you to explain when a Skill would be the right choice over an MCP server. The teammate is unsure how to distinguish them when both can be reused across teams. How would you explain the distinction?
A. A Skill is preferable for cross-team reuse because it loads more efficiently than an MCP server during normal or typical multi-team workloads.
B. A Skill is the older mechanism and an MCP server is the newer one, so the team should prefer an MCP server for anything the team builds going forward.
C. A Skill bundles prompts, scripts, and data into a package the model loads as a unit, while an MCP server exposes tools, resources, and prompts through a standard client interface.
D. A Skill and an MCP server are equivalent extension mechanisms that the team can use interchangeably for anything that needs to be accessible across teams.

Respuesta correcta: C

Explicación
Por qué es correcta: Un Skill empaqueta instrucciones y recursos reutilizables para enseñar un flujo de trabajo; un servidor MCP expone capacidades mediante una interfaz estándar.
Por qué D es la trampa principal: Suena razonable porque ambos son mecanismos reutilizables, pero no son equivalentes: Skill empaqueta comportamiento; MCP expone capacidades mediante un protocolo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 2
Your Claude agent's hooks are currently triggered for every action, which slows down the agent significantly even when actions pose no meaningful risk. You want to scope hooks more carefully. How would you scope the hooks?
A. Replace hooks with system prompt instructions on the grounds that prompt instructions can produce the same enforcement that hooks produce on the agent's actions.
B. Scope hooks to only the high-risk actions, such as destructive operations or sensitive data access, and remove hooks from low-risk actions to balance safety with performance.
C. Disable the agent during peak hours so the hook overhead does not slow the application down during the busiest periods of operation.
D. Disable all hooks while the team re-scopes them, treating the period of no hook enforcement as a temporary state during the work.

Respuesta correcta: B

Explicación
Por qué es correcta: Los hooks añaden sobrecarga. Conviene reservarlos para acciones de alto riesgo y evitar penalizar el flujo normal.
Por qué A es la trampa principal: Un prompt puede orientar al modelo, pero no reemplaza un control de enforcement. Los hooks deben mantenerse donde el riesgo lo justifica.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 3
A teammate has submitted a pull request that adds a Claude-powered feature to your service. The code works, but prompt and model configuration are hard-coded inline, error handling is missing, and there are no tests for the integration. What would you request during code review?
A. Approve the pull request and add the missing pieces yourself in a follow-up commit so the teammate can move on immediately.
B. Approve the pull request as-is, on the grounds that the feature works in the happy path and the missing pieces can be added in later commits.
C. Request changes that move prompt and model configuration to a configurable location, add error handling, and add tests for the integration.
D. Request changes that move prompt and model configuration to a configurable location and add error handling, but leave the missing tests as a follow-up release item.

Respuesta correcta: C

Explicación
Por qué es correcta: Antes de aprobar una integración para producción deben existir configuración externa, manejo de errores y pruebas que eviten regresiones.
Por qué D es la trampa principal: Es casi correcta, pero deja los tests para despues. La integracion debe llegar al merge con manejo de errores y pruebas, no con deuda critica pendiente.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 4
The team is debating whether to build a new capability as a custom tool or to use an existing built-in tool that nearly supports the specific feature. How would you decide?
A. Examine the custom tool option by scoping the implementation effort and determining whether the additional capability justifies the development and maintenance cost.
B. Evaluate whether the missing feature can be addressed by extending the built-in tool or warrants a custom tool.
C. Identify whether the team has previously built similar custom tools and use those precedents to determine an approach consistent with the existing codebase.
D. Review the built-in tool's documentation and assess whether its existing capabilities are sufficient before considering modification or extension.

Respuesta correcta: D

Explicación
Por qué es correcta: Primero se valida si la herramienta existente ya cubre el caso. Solo si queda una brecha real se justifica extenderla o crear una herramienta propia.
Por qué B es la trampa principal: Parece equilibrada, pero empieza decidiendo entre extension y custom antes de comprobar en la documentacion si la herramienta built-in ya cubre el caso.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 5
A Claude application is producing outputs that drift away from the expected JSON format after several conversation turns. The first few turns produce correctly formatted output, but later turns gradually lose structure. How would you address the drift?
A. Restart the application after every turn and monitor whether the format remains consistent across subsequent interactions.
B. Truncate every response to the first few characters, validate that the truncated output matches the expected JSON structure, and log any mismatches for review.
C. Identify the failure mode as format drift, examine how the conversation context evolves over turns, and address the drift through context management or output validation.
D. Switch to a smaller Claude model and re-test the application to determine whether the drift persists across conversation turns.

Respuesta correcta: C

Explicación
Por qué es correcta: El patrón apunta a degradación por contexto acumulado. Deben revisarse el contexto y la validación estructural de la salida.
Por qué D es la trampa principal: Cambiar a un modelo menor puede parecer una solucion de estabilidad, pero no ataca la causa: el formato se degrada a medida que crece el contexto.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 6
You have just shipped a new Claude-powered application to production. The development phase is complete, and the system is now in active use by internal teams. What is the next phase of work for this system?
A. Run a formal post-deployment review that assesses the development phase before the team does any further work on the system.
B. Hand the system over to a separate operations team that will manage it independently of the development team going forward.
C. Retire the system, since shipping is the final lifecycle stage for any application that reaches production.
D. Operating and maintaining the system, including monitoring, responding to issues, and planning evolution.

Respuesta correcta: D

Explicación
Por qué es correcta: Después del despliegue empieza la operación: monitoreo, respuesta a incidentes, mantenimiento y evolución del sistema.
Por qué A es la trampa principal: Una revision post-deployment puede ser util, pero el sistema ya esta en uso: la siguiente fase real es operar y mantener.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 7
The team's Claude application has been in production for a year, and the team has decided to formalize its testing strategy. Currently, the team writes ad-hoc tests for individual features but has no overall testing approach. What testing approach would you formalize?
A. Define a single testing approach that uses end-to-end tests and apply it consistently across all new features as they are added to the codebase.
B. Adopt a test-driven development practice where unit tests are written before each feature is implemented and must pass before code is merged.
C. Define unit tests for individual functions, integration tests for the Claude integration, and end-to-end tests for critical user flows, applied consistently across the codebase.
D. Continue writing ad-hoc tests as features ship and introduce a peer review step to ensure each test adequately covers the feature being released.

Respuesta correcta: C

Explicación
Por qué es correcta: Una estrategia completa combina pruebas unitarias, de integración y end-to-end, aplicadas de forma consistente.
Por qué B es la trampa principal: TDD es una buena practica, pero aqui la trampa es reducir toda la estrategia a unit tests. Faltan integracion con Claude y E2E.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 8
A team has deployed a multi-agent system in which a primary agent decomposes user requests and delegates subtasks to three specialized subagents. In production, subagents make redundant tool calls, occasionally exceed token budgets, and sometimes produce contradictory outputs. What is the most appropriate way to address these failures?
A. Give each subagent read access to the other subagents' outputs so they can identify and resolve contradictions without routing back through the primary agent.
B. Strengthen the primary agent's management layer to enforce per-subagent tool budgets, validate outputs against a defined schema before passing them forward, and establish explicit handoff contracts between stages.
C. Add retry logic to each subagent so failed tool calls are retried automatically before escalation, and have each subagent log tool calls and outputs to a shared trace so the team can audit redundancy and contradictions after the fact.
D. Collapse the three subagents into a single large-context model call that handles retrieval, analysis, and generation in one pass.

Respuesta correcta: B

Explicación
Por qué es correcta: Los fallos son de orquestación: presupuestos, validación y contratos de handoff deben imponerse desde la capa coordinadora.
Por qué C es la trampa principal: Retries y trazas ayudan, pero son mitigacion/diagnostico. No corrigen presupuestos, contratos de handoff ni validacion entre etapas.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 9
You are designing a multi-step Claude workflow where some steps must reason without seeing the full prior conversation history. The team wants to keep specific context isolated to specific steps. Which context engineering technique would you use?
A. Embed the full prior history in each step regardless of whether the step needs the prior history for its reasoning.
B. Context isolation through subagents or multi-step agentic workflows that scope each step's context to only what the step needs.
C. Augment the context with all available content at every step so each step has access to the entire prior history of the workflow during its reasoning.
D. Use a single global prompt that applies to every step in the workflow no matter what each step is reasoning about during its run.

Respuesta correcta: B

Explicación
Por qué es correcta: Cada etapa debe recibir únicamente el contexto necesario, evitando arrastrar historial irrelevante o sensible.
Por qué C es la trampa principal: Dar mas contexto parece ayudar al razonamiento, pero contradice exactamente el requisito de aislamiento por etapa.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 10
A new Claude model release improves several reasoning tasks but changes the format of its responses to multi-section system prompts. Initial evaluation shows 8% better reasoning but roughly 3% malformed output because of the format change. How would you decide whether to upgrade?
A. Adapt the application's system prompt to the new model's format expectations and re-evaluate, then upgrade only if the adapted prompt eliminates the malformed output while preserving the reasoning improvements.
B. Upgrade and add a downstream validation step that catches the 3 percent malformed output before it reaches users, treating the validation step as the mitigation for the format change.
C. Upgrade immediately, because the 8 percent reasoning improvement outweighs the 3 percent malformed output rate across the application's typical request distribution.
D. Stay on the previous model permanently to avoid the malformed output rate and any future format changes that subsequent model releases might introduce.

Respuesta correcta: A

Explicación
Por qué es correcta: No basta comparar 8% contra 3%. Primero se adapta el prompt, se reevalúa y solo se actualiza si se conserva la mejora sin introducir fallos de formato.
Por qué B es la trampa principal: Validar despues puede contener el sintoma, pero el cambio de formato debe corregirse adaptando el prompt y re-evaluando antes del upgrade.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 11
You are reviewing an architectural diagram for a Claude-powered travel-booking system. A top-level component interprets requests, routes and sequences subordinate components for flights, hotels, and ground transportation, and reconciles their outputs. Each subordinate component has its own tool list and short conversation history that is not shared with the others. Which architectural pattern does this most closely describe?
A. A retrieval-augmented pattern, where the top-level component retrieves relevant context from the subordinate components' indexed data stores before generating each response.
B. A pipeline pattern, where each component processes the user request in sequence and passes the full conversation history along with the request to the next component in the pipeline.
C. A manager and supervisor pattern with isolated context per subagent, where the top-level agent coordinates specialized subagents that each maintain their own conversation history and tool list.
D. A manager and supervisor pattern with shared context, where the top-level agent and the subagents all share a single conversation history that grows as the request flows through the system.

Respuesta correcta: C

Explicación
Por qué es correcta: El agente principal coordina subagentes especializados con herramientas y contexto independientes.
Por qué D es la trampa principal: Es el mismo patron manager/supervisor, pero cambia el detalle decisivo: la pregunta dice que cada subagente tiene contexto aislado, no compartido.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 12
A teammate asks why the team's Claude application is billed for output tokens at a different rate than input tokens. They had assumed the rate was the same for both. How would you explain the difference?
A. Output tokens are not billed at all, because cost is determined entirely by the input tokens sent to the model on each request.
B. Output tokens are typically billed at the same rate as input tokens, and the apparent rate difference is a billing error to report to Anthropic.
C. Output tokens are typically billed at a lower rate than input tokens, because output tokens are cheaper to produce than input tokens are to process.
D. Output tokens are typically billed at a higher rate than input tokens, and cost models for the application should reflect both rates separately.

Respuesta correcta: D

Explicación
Por qué es correcta: Entrada y salida tienen tarifas distintas; por eso el modelo de costes debe contabilizarlas por separado.
Por qué C es la trampa principal: La explicacion de coste parece intuitiva, pero en la practica la salida suele tener una tarifa mayor. Input y output se modelan por separado.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 13
You are designing a Claude application that will process customer support tickets in two stages: a triage stage that classifies tickets and a response stage that drafts replies. The team is debating whether to use a single Claude call or separate calls for each stage. How would you structure the application?
A. Use separate Claude calls for triage and response, because each stage has distinct inputs, outputs, and success criteria that benefit from focused prompts.
B. Use multiple Claude calls in parallel that each draft a complete ticket reply, then have a fourth Claude call select the best one to send to the customer.
C. Use a single Claude call for both stages, on the grounds that a single call is cheaper than multiple calls in any production Claude application setup.
D. Use a single Claude call for triage and then use a non-Claude rule-based system for response generation, on the grounds that rule-based systems are more reliable for drafting replies.

Respuesta correcta: A

Explicación
Por qué es correcta: Clasificar y redactar son tareas distintas; separarlas permite prompts, métricas y validaciones más específicas.
Por qué C es la trampa principal: Optimizar solo por numero de llamadas/coste puede parecer eficiente, pero triage y redaccion tienen objetivos y criterios distintos.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 14
You are designing a Claude application that requires structured JSON output for downstream processing. The output schema is well-defined, and downstream systems will reject malformed JSON. What would your application design do?
A. Define a clear schema, structure the prompt to request output in that schema, and validate Claude's output against the schema before passing it downstream.
B. Define a clear schema and structure the prompt to request output in that schema, with downstream systems handling any validation needed.
C. Avoid structured output and use free-form text everywhere instead, on the grounds that free-form text is more flexible and handles edge cases better than structured schemas.
D. Structure the prompt to request output in a schema that is described in plain English, with downstream systems parsing whatever shape Claude produces.

Respuesta correcta: A

Explicación
Por qué es correcta: Cuando el consumidor exige JSON válido, la aplicación debe definir el esquema, pedirlo explícitamente y validarlo antes de propagarlo.
Por qué B es la trampa principal: Definir el schema y pedirlo esta bien, pero dejar la validacion al consumidor viola una frontera robusta: se valida antes de pasar downstream.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 15
Your enterprise has a contract with AWS that requires Claude API calls to flow through Amazon Bedrock rather than the direct Anthropic API. Your team is building a new Claude application and is unfamiliar with this constraint. How would you build the application?
A. Configure the application to invoke Claude through the Bedrock-compatible API path while keeping the application's logic provider-agnostic.
B. Build the application against the direct Anthropic API and ignore the contractual requirement to route Claude calls through Amazon Bedrock.
C. Build two parallel implementations of every call, one for the direct Anthropic API and one for Bedrock, and pick the faster one at runtime.
D. Build the application against the direct Anthropic API now and migrate to Bedrock in a follow-up release once the team has more experience with the Bedrock API.

Respuesta correcta: A

Explicación
Por qué es correcta: La integración debe cumplir la restricción contractual desde el inicio, sin acoplar innecesariamente la lógica de negocio a un proveedor.
Por qué D es la trampa principal: Parece una migracion pragmatica, pero incumple el contrato durante el periodo intermedio. El requisito de Bedrock aplica desde el inicio.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 16
Your Claude application validates structured output but has been treating validation failures as terminal errors. Each validation failure causes the entire user request to fail. The team wants to handle validation failures more gracefully. How would you handle them?
A. Treat validation failures as a recognized error path that triggers retry, repair, or fallback logic before failing the user request.
B. Tell users that validation failures are unavoidable and instruct them to perform manual accuracy checks before relying on outputs.
C. Pass validation failures directly to downstream systems and let each downstream system decide how to handle the malformed output.
D. Disable output validation until the underlying cause of validation failures has been identified and addressed in a future release.

Respuesta correcta: A

Explicación
Por qué es correcta: Una salida inválida debe activar recuperación controlada antes de convertir el problema en un fallo definitivo para el usuario.
Por qué C es la trampa principal: Delegar el error al downstream traslada datos invalidos a otra capa y aumenta el radio de fallo; la recuperacion debe ocurrir antes.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 17
The Anthropic API deprecated a request parameter that your Claude application uses in approximately 40 places across the codebase. The notice gives a six-month migration window and recommends a replacement parameter with slightly different semantics. How would you respond?
A. Swap all 40 call sites in a single change right away to prevent drawn-out migration work that will delay ongoing functioning.
B. Add regression tests to cover the parameter's behavior, then migrate call sites in batches that you validate against the regression tests.
C. Keep the deprecated parameter in place while writing a wrapper function around it to insulate the rest of the codebase from the eventual change.
D. Migrate all 40 call sites in a single change near the removal date to ensure the deprecated parameter continues to work as long as possible.

Respuesta correcta: B

Explicación
Por qué es correcta: Como la semántica cambia, las pruebas de regresión permiten migrar gradualmente y detectar diferencias antes de producción.
Por qué C es la trampa principal: Un wrapper reduce acoplamiento, pero no elimina la dependencia del parametro deprecado ni resuelve la diferencia semantica del reemplazo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 18
Your Claude application's API keys are stored in a secrets manager. The team is debating whether the same key should be used in development, staging, and production environments. How would you handle the keys across environments?
A. Use distinct keys for each environment so a compromise in one environment does not affect the others during normal operation across the application's lifecycle.
B. Rotate the same key across environments at random intervals on the grounds that random rotation provides isolation between environments without requiring distinct keys.
C. Use a single development key everywhere on the grounds that production keys are too risky to deploy across the application's three environments during normal operation.
D. Use the same key across all environments for simplicity and treat the propagation of any compromise as a known operational tradeoff for the team's key management approach.

Respuesta correcta: A

Explicación
Por qué es correcta: La separación por entorno reduce el blast radius y evita que una fuga en desarrollo comprometa producción.
Por qué B es la trampa principal: Rotar una clave compartida suena seguro, pero no crea aislamiento entre ambientes: un compromiso sigue afectando a todos.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 19
Your team's Claude agent has accumulated several customizations that bypass the SDK's defaults, including custom history management, retry logic, and error handling. A teammate proposes reverting all customizations to make the codebase easier to maintain. How would you advise the team?
A. Migrate the agent off the SDK and rebuild it with a custom loop.
B. Decide on each customization individually based on its original reason and the SDK's current capabilities.
C. Revert all customizations to the SDK's defaults to standardize the codebase.
D. Keep all customizations, trusting that the tech lead's original reasoning is still valid.

Respuesta correcta: B

Explicación
Por qué es correcta: No conviene conservar ni eliminar todo de forma automática. Cada personalización debe reevaluarse según su necesidad actual.
Por qué C es la trampa principal: Volver a defaults mejora uniformidad, pero hacerlo en bloque ignora que algunas customizaciones pueden seguir siendo necesarias.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 20
You are designing an agent that handles a multi-step research task. You want the agent to break the task into smaller pieces, hand each piece to a focused subagent, and consolidate the results. Which agent pattern would you apply?
A. An orchestrator and subagent pattern with specialized subagents assigned to each subtask.
B. Use a context-window pruning pattern that drops each subtask's content after the agent moves on.
C. Use a memory pattern that stores the entire research history in advance, before any subtask begins execution.
D. Use a single tool-use loop that includes every tool the agent might need across all subtasks.

Respuesta correcta: A

Explicación
Por qué es correcta: El orquestador descompone el trabajo, delega en subagentes y consolida sus resultados.
Por qué B es la trampa principal: Pruning es una tecnica valida para contexto, pero la pregunta pide delegar subtareas a especialistas y consolidarlas: eso es orquestacion.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 21
You are designing a Claude application that maintains user sessions across multi-turn conversations. The product team has asked how the application should handle session lifecycle: when sessions should expire, how state is reset, and how stale context is prevented from leaking into new conversations. How would you design session lifecycle?
A. Define explicit session expiration rules but rely on users to start new conversations when they want fresh context, with no automatic reset triggers in the application.
B. Define a single short session timeout that applies across all conversations and treat the timeout as the application's complete session lifecycle mechanism.
C. Define explicit session expiration rules, state reset triggers, and rules for starting fresh sessions so stale context does not leak into new conversations.
D. Define state reset triggers tied to specific application events but apply them across all sessions globally, with no per-session expiration rules.

Respuesta correcta: C

Explicación
Por qué es correcta: El ciclo de vida debe definir expiración, resets y creación de sesiones nuevas para evitar contexto obsoleto.
Por qué A es la trampa principal: Tiene expiracion, pero deja el reset fresco en manos del usuario. Sin triggers automaticos, el contexto viejo puede filtrarse.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 22
Your Claude agent has access to a tool that retrieves customer records. The agent occasionally calls the tool with arguments the schema does not declare, and the downstream service returns an error each time. A teammate proposes loosening the schema so the tool accepts whatever arguments the model produces. How would you respond?
A. Keep the schema strict, validate arguments before dispatching, and return a structured error so the agent can retry.
B. Remove the schema entirely and rely on the downstream service to reject invalid calls, treating the downstream service as the team's primary enforcement layer.
C. Add a system prompt instruction telling the model to produce schema-conforming arguments, treating the prompt instruction as the primary mechanism for keeping the agent's tool calls valid.
D. Loosen the schema as the teammate proposed so the downstream service receives every call the agent makes during normal operation.

Respuesta correcta: A

Explicación
Por qué es correcta: El contrato de la herramienta debe permanecer estricto. Los argumentos inválidos se bloquean antes de llegar al servicio y se devuelve un error útil para reintentar.
Por qué C es la trampa principal: Instruir al modelo para respetar el schema ayuda, pero es probabilistico. El schema estricto y la validacion son el mecanismo de enforcement.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 23
The team is debating whether to integrate with the Claude API directly or through a third-party abstraction layer that supports multiple LLM providers. All current and projected use cases run on Claude, no customer has requested portability, and the roadmap does not mention multi-provider support for the next two years. The abstraction would add roughly 15% overhead in code complexity and another dependency. Which integration approach would you recommend?
A. Direct integration with Claude through its SDK, because no multi-provider need exists and abstraction would add complexity that does not pay off.
B. Build a custom multi-provider abstraction layer in-house so the team controls every part of the abstraction the application uses for its API calls.
C. Use the third-party abstraction layer, on the grounds that multi-provider support is valuable for any application as a matter of long-term flexibility across vendors.
D. Use both integration paths in parallel, where the application uses each path on different runs to compare which performs better in production over time.

Respuesta correcta: A

Explicación
Por qué es correcta: Sin una necesidad real de portabilidad, introducir una abstracción multiproveedor sería complejidad prematura.
Por qué C es la trampa principal: La portabilidad futura suena arquitectonicamente elegante, pero sin necesidad prevista agrega 15% de complejidad y otra dependencia: YAGNI.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 24
You are building a Claude application that needs to deliver model output to end users as it is generated, instead of waiting for the full response to complete. Which Claude API mechanism would you use?
A. Use the batch API, which delivers full responses after a delay suitable for non-interactive workloads.
B. Use structured JSON output, which delivers responses only after the model has finalized the JSON shape across the entire response.
C. Streaming responses, which deliver tokens incrementally as the model generates them so users see output progressively.
D. Use prompt caching, which speeds up the cost profile of future requests and does not affect the delivery timing of the first response.

Respuesta correcta: C

Explicación
Por qué es correcta: Streaming permite mostrar la respuesta progresivamente conforme se generan los tokens.
Por qué B es la trampa principal: Structured output controla la forma de la respuesta, no que el usuario la reciba token a token. Para eso se necesita streaming.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 25
You are running Claude Code as part of an automated continuous integration pipeline. The pipeline needs Claude Code to execute well-defined tasks without prompting for confirmation, and the output needs to be captured for downstream processing. How would you configure the pipeline?
A. Run Claude Code in interactive mode and have a developer manually approve every confirmation prompt while the pipeline executes its tasks.
B. Run Claude Code in headless mode with the required permissions configured in settings.json and capture its output for downstream processing.
C. Disable Claude Code's confirmation prompts globally across all environments so the pipeline runs without interruption from any prompt.
D. Replace Claude Code with a different tool that does not require any configuration to operate without confirmation prompts in the pipeline.

Respuesta correcta: B

Explicación
Por qué es correcta: Un pipeline CI necesita ejecución no interactiva, permisos preconfigurados y salida capturable.
Por qué C es la trampa principal: Desactivar confirmaciones globalmente parece resolver CI rapido, pero elimina controles en todos los entornos. Headless + permisos acotados es mas seguro.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 26
Your Claude application uses structured output that is consumed by downstream code. The team wants to handle malformed or unexpected output gracefully so it does not crash downstream systems. What is the best choice for handling this issue?
A. Silently drop any output that does not match expectations so downstream systems do not see the malformed output the application receives from the model.
B. Crash on any unexpected output and require manual recovery on affected requests the application handles during normal operation.
C. Use the output the model produces and leave schema enforcement to a later phase of production after the application is more complete.
D. Apply defensive parsing to handle unexpected fields, missing values, and type mismatches that the downstream code might otherwise crash on.

Respuesta correcta: D

Explicación
Por qué es correcta: El consumidor debe tolerar y gestionar entradas inesperadas en lugar de asumir que toda salida será perfecta.
Por qué A es la trampa principal: Descartar silenciosamente evita un crash, pero oculta el error y puede perder resultados. Defensive parsing permite degradacion controlada.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 27
A teammate has asked you to explain the difference between context engineering and prompt engineering. They have heard the terms used interchangeably and are unsure how each applies to a Claude application that processes long-running multi-step tasks. How would you describe the distinction?
A. Prompt engineering shapes individual prompts for specific outputs, while context engineering manages how content flows across turns and steps and keeps relevant state visible.
B. Prompt engineering is the older term for prompt design, while context engineering is the newer term that has replaced it in modern Claude applications across the industry.
C. Prompt engineering focuses on the model's response, while context engineering focuses on the user's input across many sessions in a long-running multi-step Claude application.
D. Prompt engineering and context engineering each address content the team gives Claude, but the team can group them under a single workflow because the practices use overlapping techniques.

Respuesta correcta: A

Explicación
Por qué es correcta: Prompt engineering diseña instrucciones concretas; context engineering decide qué información está disponible y cómo fluye durante todo el proceso.
Por qué D es la trampa principal: Hay tecnicas solapadas, pero no son lo mismo: prompt engineering diseña instrucciones puntuales; context engineering gestiona estado y flujo entre pasos.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 28
A Claude application's content policy specifies categories of content it should not produce under any circumstances. The application currently has no enforcement mechanism, and matching content is appearing in outputs. How would you enforce the content policy?
A. Move enforcement to users by asking them to report policy violations in responses they have already received.
B. Have the model review its own responses against the content policy and revise any output it judges non-compliant.
C. Expand the system prompt with explicit instructions and examples for every prohibited category, treating the prompt as the enforcement mechanism.
D. Add deterministic output filtering that checks every response against the content policy before it reaches the user.

Respuesta correcta: D

Explicación
Por qué es correcta: Cuando una regla debe cumplirse siempre, conviene una capa externa de enforcement que no dependa solo del comportamiento probabilístico del modelo.
Por qué C es la trampa principal: Un system prompt muy explicito puede reducir violaciones, pero no es una barrera deterministica para una politica de "nunca".

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 29
You are choosing between using STDIO-based communication and HTTP-based communication for an MCP server. The server will be invoked by a Claude Code session running locally. Which communication pattern would you use?
A. Use HTTP polling against the MCP server, treating HTTP as a substitute for the standard MCP communication patterns.
B. Use HTTP on the grounds that HTTP is preferable to STDIO in any context the application might encounter during normal operation.
C. STDIO because STDIO is well-suited to local process communication and avoids unnecessary network setup.
D. Use STDIO and HTTP simultaneously for redundancy, with the team running two communication patterns at the same time across Claude Code sessions.

Respuesta correcta: C

Explicación
Por qué es correcta: Para procesos locales, STDIO es más simple y evita levantar puertos o infraestructura de red innecesaria.
Por qué B es la trampa principal: HTTP es familiar y general, pero no es siempre mejor. Para un proceso MCP local invocado por Claude Code, STDIO evita red innecesaria.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 30
You are explaining to a stakeholder why running the same Claude prompt twice can produce slightly different results. The stakeholder is concerned this means the application is broken. How would you address the stakeholder's concern?
A. Tell the stakeholder the variation is a bug that the team will fix in the next release of the application, then create a work ticket to fix the bug.
B. Tell the stakeholder the variation comes from network latency and that switching to a faster network connection will produce more consistent results across runs.
C. Tell the stakeholder the variation is caused by Claude being updated continuously by Anthropic, and that switching to a fixed model snapshot will eliminate the variation entirely.
D. Explain that LLMs are non-deterministic by default due to sampling, and describe how the application handles this through validation, retries, or temperature adjustment.

Respuesta correcta: D

Explicación
Por qué es correcta: La variabilidad es una característica normal de generación probabilística y debe gestionarse con controles de aplicación.
Por qué C es la trampa principal: Fijar una version reduce cambios entre releases, pero no elimina la variabilidad probabilistica de generacion del mismo modelo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 31
The application's prompt was written months ago and has not been updated. Evals show that it performs well on common cases but underperforms on a specific category of inputs that has grown in volume. How would you respond?
A. Replace the prompt with a new one aligned to the underperforming category, treating any common-case performance change as a known tradeoff.
B. Iterate on the prompt to address the underperforming category, validate the change with evals, and continue refining as needed.
C. Add the underperforming category to a separate Claude application with its own prompt so the original prompt does not change.
D. Tell users to avoid the underperforming category by adding warnings in the application's user interface about handled inputs.

Respuesta correcta: B

Explicación
Por qué es correcta: Las mejoras de prompt deben basarse en evidencia de evals y validarse para evitar regresiones en casos comunes.
Por qué A es la trampa principal: Atacar directamente el caso debil parece correcto, pero reemplazar el prompt de golpe puede degradar los casos comunes. Hay que iterar y medir con evals.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 32
You are setting up a Claude application that will run a mix of multi-turn conversations and one-off requests. You want to use caching techniques to reduce token costs where they apply. A teammate suggests caching the model's output as well. What would you apply prompt caching to?
A. Apply prompt caching to nothing, because prompt caching does not affect cost in any application that mixes multi-turn conversations and one-off requests in a single deployment.
B. Apply prompt caching only to the user's input portion of each request because user input is the part of the prompt that varies the most across normal operation.
C. The static portions of prompts that are repeated across requests, such as system prompts, instructions, or shared context.
D. Apply prompt caching to the model's output, treating the response from each request as cacheable content the application can return on similar future queries.

Respuesta correcta: C

Explicación
Por qué es correcta: Prompt caching reutiliza partes repetidas del input; cachear respuestas completas es otro mecanismo distinto a nivel de aplicación.
Por qué D es la trampa principal: Cachear respuestas puede existir a nivel de aplicacion, pero no es prompt caching. Prompt caching reutiliza prefijos de entrada repetidos.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 33
You are deciding between Claude models for a task. The team has identified three relevant tradeoff dimensions: quality, latency, and cost. Which model is the right choice?
A. Choose the model that satisfies the task's latency requirement first, then evaluate it against quality and cost thresholds to confirm the selection is acceptable across all three dimensions.
B. The model that fits the task's quality, latency, and cost requirements together, recognizing that improving one dimension typically affects the others.
C. Choose the model that meets the task's cost target within a defined latency budget, with quality validated against a representative sample of inputs after the model is selected.
D. Choose the model that meets the task's quality requirements at an acceptable latency, with cost reviewed separately once the quality and latency bar has been established.

Respuesta correcta: B

Explicación
Por qué es correcta: La elección debe optimizar el equilibrio entre las tres dimensiones, no una sola de forma aislada.
Por qué A es la trampa principal: Priorizar latencia primero introduce un sesgo artificial. La seleccion debe cumplir calidad, latencia y coste como un conjunto de tradeoffs.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 34
The Claude application your team built has grown over six months, and the prompt-handling code has accumulated duplication and tangled control flow. The functionality is working, but new features are getting harder to add. How would you address this?
A. Move all the prompt-handling code into a single large function to reduce the number of files developers have to navigate when reading the code.
B. Refactor the prompt-handling code in small increments as part of each new feature ticket, treating the cleanup as a side effect of feature work.
C. Continue adding features and plan a refactoring pass after the next two release cycles when the team has more bandwidth for internal work.
D. Plan a refactoring pass to consolidate duplicated logic, separate concerns, and simplify control flow before adding new features.

Respuesta correcta: D

Explicación
Por qué es correcta: Cuando la deuda técnica ya frena el desarrollo, conviene una refactorización estructural antes de seguir acumulando complejidad.
Por qué B es la trampa principal: Refactor incremental suele ser buena practica, pero aqui la deuda ya hace dificil agregar features; se justifica un refactor estructural dedicado.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 35
You are building an agent that needs to call several internal APIs and a database in a structured, repeatable way. Your team has decided to use the Claude Agent SDK rather than build a custom loop. How would you set up the tools and execution loop?
A. Use the SDK's tool interface and write the loop and history layer in the team's own code.
B. Use the SDK's tool interface and let the SDK handle the loop, dispatch, and history.
C. Call the Messages API directly and let the model format its tool calls in plain text.
D. Use the SDK's tool interface and loop, with conversation history stored in a separate team database.

Respuesta correcta: B

Explicación
Por qué es correcta: Si el objetivo de adoptar el SDK es evitar un loop propio, se aprovechan sus mecanismos estándar de herramientas, dispatch e historial.
Por qué D es la trampa principal: Persistir history en una BD puede ser valido si existe ese requisito, pero el escenario no lo pide; reintroduce complejidad que el Agent SDK ya resuelve.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 36
A teammate has asked why your Claude application sometimes produces a response that includes the prompt text repeated back, and other times produces a response with the prompt text rephrased. They suspect a bug in the application's request construction. How would you respond?
A. Confirm that the variation is a bug in the application's request construction and start investigating which part of the application is producing the inconsistent prompt text.
B. Explain that LLMs generate output token by token, and variation in how prompt content appears in output is a property of generation, not a bug in request construction.
C. Tell the teammate that the variation is caused by the application sending two different prompts on different runs and propose a code change that pins the system prompt to a single version.
D. Tell the teammate that the variation depends on which Claude model serves the request, and recommend pinning the application to a single model version to make the output behavior consistent.

Respuesta correcta: B

Explicación
Por qué es correcta: Repetir o parafrasear partes del prompt puede variar entre ejecuciones sin que la aplicación esté construyendo mal la solicitud.
Por qué C es la trampa principal: Asume que existen dos prompts distintos sin evidencia. El mismo prompt puede aparecer literal o parafraseado por la naturaleza generativa del LLM.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 37
You are setting up the configuration management approach for a new Claude Code project. Your team will use CLAUDE.md files and settings.json files to control behavior, and you want to make sure changes are tracked and reviewable. What would the configuration management approach do?
A. Version-control CLAUDE.md and settings.json files in a separate repository from the project's source code, so configuration evolves independently from the application code over time.
B. Version-control CLAUDE.md and settings.json files alongside the project's source code, with changes reviewed through standard pull request workflows.
C. Duplicate CLAUDE.md and settings.json files in multiple repositories to provide redundancy, on the grounds that a single source of truth is risky for project configuration.
D. Version-control CLAUDE.md alongside the project's source code and settings.json files in a separate repository from the project's source code.

Respuesta correcta: B

Explicación
Por qué es correcta: La configuración afecta al comportamiento del proyecto y debe evolucionar, auditarse y revisarse junto con el código.
Por qué A es la trampa principal: Separar configuracion en otro repo parece limpio, pero puede desincronizar comportamiento y codigo. Conviene versionarlos y revisarlos juntos.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 38
A Claude application is occasionally refusing to answer questions that should be in scope, including questions it has answered correctly in the past. You want to investigate. What is the first step of your investigation?
A. Test whether removing or adjusting those instructions resolves the behavior.
B. Identify which questions have been refused and compare them against previously answered questions to determine what changed between the successful and refused interactions.
C. Examine traces of the refused requests to identify what triggers the refusal, whether input patterns, system prompt content, or other context.
D. Assess whether the refusals cluster around specific input patterns, question types, or time periods by analyzing the distribution of refused requests in the logs.

Respuesta correcta: C

Explicación
Por qué es correcta: Antes de cambiar prompts o parámetros conviene inspeccionar la evidencia completa de las ejecuciones rechazadas.
Por qué B es la trampa principal: Comparar exitos y rechazos es util, pero antes conviene ver la traza completa de cada rechazo para identificar el trigger exacto y el contexto efectivo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 39
Your Claude application is producing inconsistent outputs for similar inputs, even when using the same model and prompt. You want to debug the issue systematically. What would your debugging approach do?
A. Retry every request that produces an unexpected output and log the results to identify whether repeated calls converge on a consistent response pattern.
B. Lower the model's temperature and re-run the inconsistent inputs to determine whether the parameter change reduces output variability across runs.
C. Assume inconsistent outputs reflect normal LLM non-determinism and document the variability as an accepted characteristic of the application's behavior.
D. Capture full traces of input, system prompt, user messages, model output, and parameters, then analyze the differences between consistent and inconsistent runs.

Respuesta correcta: D

Explicación
Por qué es correcta: La depuración sistemática requiere trazabilidad completa y comparación entre ejecuciones buenas y problemáticas.
Por qué B es la trampa principal: Bajar temperature puede reducir variacion, pero es una mitigacion. Para depurar sistematicamente primero se capturan y comparan trazas completas.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 40
Your Claude application produces good responses for typical inputs but struggles with edge cases. You have several labeled examples of edge-case inputs and the desired response for each. What is the best way to use these examples?
A. Tell users to avoid submitting the edge-case inputs to the application by adding warnings in the application's user interface.
B. Embed the examples in a database for the model to find during inference.
C. Add the labeled edge-case examples to the prompt as few-shot examples so the model can learn the pattern.
D. Train a custom model on the edge-case examples and deploy that custom model in place of the team's current Claude integration.

Respuesta correcta: C

Explicación
Por qué es correcta: Los ejemplos etiquetados son adecuados para few-shot prompting y muestran directamente el patrón esperado.
Por qué B es la trampa principal: RAG suena sofisticado, pero con varios ejemplos etiquetados concretos la via directa es few-shot; una base vectorial seria complejidad innecesaria.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 41
You are building a Claude application that needs to maintain a persistent connection to a service that streams real-time updates. The team is unsure what communication pattern to use. Which communication pattern would you use?
A. Use a single long HTTP request that the server holds open indefinitely, with no standard WebSocket framing on the connection.
B. Use file-based communication where the service writes new updates to disk and the application polls the file system for changes.
C. A websocket, because websockets are designed for bidirectional, persistent, real-time communication between the client and the streaming service.
D. Use repeated short-lived HTTP polling requests, where the application opens a new HTTP connection each time it checks for updates.

Respuesta correcta: C

Explicación
Por qué es correcta: WebSocket mantiene un canal persistente y bidireccional, adecuado para actualizaciones en tiempo real.
Por qué A es la trampa principal: Un HTTP largo puede mantener una conexion, pero no ofrece de forma estandar la comunicacion bidireccional persistente para la que WebSocket fue disenado.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 42
Your Claude application has multi-step workflows where each step's output is needed only briefly before the agent moves on. The cumulative tool output is filling the context window with content that is no longer relevant. How would you handle the accumulating tool output?
A. Apply prompt caching to the accumulated tool outputs so the application does not re-pay for the older content on each subsequent step.
B. Keep every tool output in the context indefinitely so the agent has the full record of every step it has executed during the workflow.
C. Apply tool output pruning to remove tool outputs that are no longer needed by later steps in the workflow.
D. Switch to a smaller Claude model that processes context more efficiently and treat any quality loss as a tradeoff for the cost reduction.

Respuesta correcta: C

Explicación
Por qué es correcta: La poda reduce ruido, coste y uso de ventana de contexto eliminando resultados que ya cumplieron su función.
Por qué A es la trampa principal: Prompt caching puede ahorrar coste de prefijos repetidos, pero no libera espacio de la ventana de contexto. El problema es acumulacion, no facturacion.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 43
The product team has described a new Claude feature in business terms: 'agents should help our analysts produce client memos faster.' You need to convert this into actionable technical requirements for the engineering team. What would your first step be?
A. Assess what similar agent-based features have been built internally or in the industry and use those precedents to scope the technical approach.
B. Interpret the functional and infrastructure requirements implied by the business goal.
C. Ask the analysts about the current memo production process to see where they think Claude could be introduced as a prompt-driven drafting step.
D. Examine what model capabilities and tier options are available and determine which best supports the memo drafting workflow described by the product team.

Respuesta correcta: C

Explicación
Por qué es correcta: Antes de diseñar la solución técnica conviene comprender el proceso real, sus cuellos de botella y dónde puede aportar valor Claude.
Por qué B es la trampa principal: Parece exactamente el siguiente paso tecnico, pero antes hay que entender el proceso actual de los analistas para convertir el objetivo de negocio en requisitos correctos.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 44
Your team uses Claude Code across multiple repositories. You want the team's rules and general coding standards to apply to all repositories, and other rules to apply only to specific repositories. The team is currently duplicating instructions across every repository's CLAUDE.md file. How would you address this?
A. Use a CLAUDE.md hierarchy that scopes general standards broadly and project-specific context within each repository's local CLAUDE.md.
B. Stop using CLAUDE.md altogether and ask each developer to configure Claude Code manually for each project they work on.
C. Move all instructions to a separate documentation site that developers consult during Claude Code sessions across all repositories.
D. Use a single repository's CLAUDE.md as the central source of truth and link to it from every other repository's CLAUDE.md file.

Respuesta correcta: A

Explicación
Por qué es correcta: Una jerarquía permite centralizar reglas generales y mantener las particularidades en cada repositorio sin duplicación.
Por qué D es la trampa principal: Una fuente central enlazada parece evitar duplicacion, pero la jerarquia de CLAUDE.md es el mecanismo nativo para aplicar reglas globales y locales por alcance.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 45
You are writing a system prompt for a Claude application that needs to produce output in a specific JSON shape. The downstream system will reject any output that does not match the schema. What would your prompt need to do?
A. Instruct Claude to use whichever output format it considers most appropriate for each request the application handles.
B. Include explicit constraints describing the required JSON schema and an instruction to produce only output matching that schema.
C. Omit any reference to the format and rely on a post-processing step in the application to reshape Claude's output.
D. Instruct Claude to return JSON sometimes and free text other times so the application's output captures both formats.

Respuesta correcta: B

Explicación
Por qué es correcta: El prompt debe especificar claramente el contrato de salida y prohibir contenido fuera de la estructura requerida.
Por qué C es la trampa principal: El post-procesado puede reparar formato, pero la primera defensa debe ser un contrato explicito en el prompt; de lo contrario se genera variabilidad innecesaria.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 46
A teammate has asked you to explain why your Claude agent's tools include detailed descriptions in the tool definition, even when the tool name is already descriptive. The teammate suggests removing the descriptions to simplify the tool definitions. How would you respond?
A. Agree with the teammate because tool names are sufficient for the model to choose the right tool on every request the agent handles.
B. Suggest replacing the descriptions with example calls embedded in the tool definition, treating example calls as a complete substitute for the prose description.
C. Explain that the model uses the tool description to decide when to call the tool, and descriptions disambiguate cases where the tool name is not enough.
D. Suggest moving the descriptions out of the tool definition and into a separate documentation file the team maintains so the tool definitions stay short and the descriptions remain available.

Respuesta correcta: C

Explicación
Por qué es correcta: Las descripciones son parte de la señal de selección de herramientas y ayudan a diferenciar casos de uso similares.
Por qué B es la trampa principal: Los ejemplos ayudan, pero no sustituyen la descripcion semantica que el modelo usa para decidir cuando una herramienta es adecuada.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 47
Your Claude application makes high-volume API calls during business hours and very few calls overnight. The team is concerned about staying within rate limits during peak hours and wants to understand how the Claude API enforces those limits. How would you proceed?
A. Examine the peak-hour request patterns in your application logs and smooth traffic by distributing requests more evenly across the business-hours window.
B. Assess the average payload size of current API calls and consolidate requests where possible to reduce the total number of calls made during peak hours.
C. Review the API documentation for streaming endpoints and evaluate whether migrating peak-hour calls to streaming reduces exposure to rate limit enforcement.
D. Identify the rate limits, design the application to stay within them during peak hours, and use exponential backoff when limits are reached.

Respuesta correcta: D

Explicación
Por qué es correcta: Primero se conocen los límites reales; luego se controla el tráfico y se aplican reintentos con backoff ante throttling.
Por qué A es la trampa principal: Suavizar trafico puede ser util, pero sin conocer primero los limites reales no puedes saber que throughput es seguro ni como reaccionar al throttling.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 48
Your team is preparing to roll out a configuration change that updates several prompt versions across a Claude application used by multiple downstream systems. The change has been tested in staging, but the team has not assessed how the prompt change will affect each downstream system that depends on the application's output. What would you do before rolling out the change?
A. Notify downstream system owners that a change is coming and schedule the rollout for the following week, without conducting a formal impact assessment.
B. Limit the rollout to systems that were explicitly included in staging testing, and defer all other downstream systems until a later release cycle.
C. Assess the configuration impact on each downstream system before rolling out, and coordinate with downstream system owners as needed.
D. Document the prompt version changes in the application changelog and proceed with the rollout, treating the staging test results as sufficient evidence of impact across all downstream systems.

Respuesta correcta: C

Explicación
Por qué es correcta: Staging no sustituye un análisis de impacto por consumidor. Hay que verificar compatibilidad y coordinar cambios antes del despliegue.
Por qué D es la trampa principal: Staging genera confianza, pero no prueba automaticamente todos los contratos downstream. Falta el analisis de impacto por consumidor.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 49
An engineer asks your agent to identify untested code paths in a legacy payment-processing module spanning 45 files. After reading the first 8 source files, the agent becomes noticeably less accurate, forgets previously discussed code patterns, and still has not located all test files or traced critical payment flows. What is the most effective approach to complete the investigation?
A. Document all current findings in a summary report, clear context completely, and use that report as the sole reference for continuing the investigation.
B. Clear context with /clear, then selectively re-read only the most critical files discovered so far, writing key findings to a scratchpad that persists between context resets.
C. Switch to using Grep to search for specific function names instead of reading full files, reducing the content loaded into context for the remaining exploration.
D. Spawn subagents to investigate specific questions (for example, find all test files for payment processing or trace refund-flow dependencies) while the main agent coordinates findings and preserves high-level understanding.

Respuesta correcta: D

Explicación
Por qué es correcta: delegar líneas de investigación concretas a subagentes evita seguir saturando el contexto principal y permite que el agente coordinador conserve la visión global.
Por qué B es la trampa principal: limpiar y releer selectivamente sí ayuda con el contexto, pero sigue siendo un enfoque secuencial que puede volver a saturarse y perder conexiones entre líneas de investigación.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 50
An engineer submits two requests: Request A is to rename the getUserData function to fetchUserProfile everywhere it is used. Request B is to improve error handling throughout the data-processing module by adding try/catch blocks, meaningful error messages, and protection against silent data corruption. For which request does specifying an explicit multi-phase workflow such as analyze -> propose -> implement with review most improve outcome quality?
A. Request A, the function-rename task.
B. Both requests benefit equally.
C. Request B, the error-handling task.
D. Neither request benefits significantly.

Respuesta correcta: C

Explicación
Por qué es correcta: la mejora de manejo de errores requiere analizar el flujo, proponer una estrategia, implementar y revisar; es una tarea abierta con decisiones de diseño.
Por qué B es la trampa principal: un rename mecánico no necesita el mismo nivel de fases; decir que ambas se benefician igual ignora la diferencia de complejidad.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 51
You have configured your Claude agent with three MCP servers: one for Git operations, one for Jira ticket management, and one for documentation search. When a user asks the agent to create a branch for JIRA-123 and add documentation links to the ticket, how does the agent access tools across these servers?
A. Tools from all configured MCP servers are discovered at connection time and are available simultaneously to the agent.
B. You must specify which MCP server to use for each turn, and the agent can access only one server's tools at a time.
C. The agent queries each server sequentially to determine which handles each tool, routing calls based on tool-name prefixes.
D. The agent automatically selects the most relevant server based on the request and loads only that server's tools.

Respuesta correcta: A

Explicación
Por qué es correcta: Claude puede tener disponibles simultáneamente las tools de todos los servidores MCP configurados y elegir entre ellas según la tarea.
Por qué D es la trampa principal: suena eficiente cargar solo un servidor relevante, pero MCP no funciona como un selector exclusivo de servidor por petición.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 52
An engineer asks the agent to understand how a caching layer works before adding a new cache-invalidation trigger. Initial Grep searches show caching logic spread across 15 files, including decorators, middleware, and service classes (about 8,000 lines total). What is the most effective next step for building understanding while managing context constraints?
A. Use Read to sequentially load all 15 files, building complete understanding across the full caching implementation.
B. Use Glob to find files matching common caching patterns, prioritize the largest files by reading them first, then check smaller files for gaps.
C. Use Grep to search for invalidate and expire patterns across all files, then Read only those specific line ranges with minimal surrounding context.
D. Analyze imports and class hierarchies to identify the base cache class, read that file to understand the interface, then trace specific invalidation implementations.

Respuesta correcta: D

Explicación
Por qué es correcta: empezar por la abstracción/base y seguir jerarquías e imports construye un modelo mental del sistema antes de profundizar en implementaciones concretas.
Por qué C es la trampa principal: buscar invalidate/expire parece eficiente, pero puede omitir piezas arquitectónicas necesarias para entender por qué y desde dónde se invalida.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 53
Your codebase exploration tool stores session IDs so engineers can continue investigations across work sessions. An engineer spent an hour yesterday analyzing a legacy authentication module and building context about its architecture and dependencies. Today they want to continue. Only 3 of the 12 files previously read were modified overnight. What approach best balances efficiency and accuracy?
A. Resume the session without informing the agent about the changed files.
B. Start a fresh session so the agent works with the current codebase state without stale assumptions.
C. Resume the session and inform the agent which specific files changed for targeted re-analysis.
D. Resume the session and immediately have the agent re-read all 12 previously analyzed files.

Respuesta correcta: C

Explicación
Por qué es correcta: conserva el contexto útil acumulado y reanaliza únicamente los tres archivos que cambiaron, equilibrando frescura y eficiencia.
Por qué D es la trampa principal: volver a leer los 12 archivos garantiza frescura, pero desperdicia contexto y trabajo sin necesidad.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 54
After integrating a local MCP server that provides code-analysis tools such as analyze_dependencies and dead_code, you notice the agent consistently uses Grep for import/dependency questions even when the MCP tool is more suitable. The MCP tool description is only "Analyzes dependency graph." What is the most effective approach to improve the agent's selection of MCP tools?
A. Add routing instructions to the system prompt specifying that dependency-related questions should use MCP tools rather than Grep.
B. Split analyze_dependencies into granular tools such as list_imports, resolve_transitive_deps, and detect_circular_deps so each has a focused purpose less likely to overlap with Grep.
C. Remove Grep from available tools when the MCP server is connected to eliminate functional overlap.
D. Expand MCP tool descriptions to detail capabilities and outputs, for example that it builds dependency graphs showing direct imports, transitive dependencies, and cycles.

Respuesta correcta: D

Explicación
Por qué es correcta: el modelo elige tools a partir de sus descripciones; una descripción rica diferencia claramente un análisis de dependencias de una búsqueda textual con Grep.
Por qué A es la trampa principal: una regla de routing puede forzar el comportamiento, pero es menos robusta y escalable que describir correctamente la capacidad de la tool.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 55
Your agent has analyzed a complex service module, reading 23 source files and identifying error-handling patterns. Before committing to one approach, the team wants to compare two testing strategies in depth and develop both independently. How should you manage the sessions?
A. Export the analysis session's key findings to a file, then create two new sessions that reference this file.
B. Continue in the original session, develop end-to-end tests first, then snapshot tests sequentially.
C. Resume the analysis session with fork_session enabled, creating a separate branch for each testing strategy.
D. Start two fresh sessions, having each re-read the relevant source files before beginning.

Respuesta correcta: C

Explicación
Por qué es correcta: fork_session permite que ambas estrategias partan exactamente del mismo contexto y evolucionen de forma independiente.
Por qué A es la trampa principal: exportar un resumen conserva parte del conocimiento, pero pierde detalles y relaciones del contexto original.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 56
An engineer used Claude Code yesterday to investigate authentication flows in a legacy monolith, building significant context over a 2-hour session. Today they want to continue that specific investigation, but they have worked on three other codebases since then and know the session was named auth-deep-dive. How should they resume?
A. Use --session-id with the UUID from yesterday's session transcript file.
B. Start fresh and re-read the same files.
C. Use --resume auth-deep-dive to load that specific session by name.
D. Use --continue to pick up where the most recent conversation left off.

Respuesta correcta: C

Explicación
Por qué es correcta: --resume con el nombre de la sesión permite recuperar exactamente auth-deep-dive aunque haya sesiones más recientes.
Por qué D es la trampa principal: --continue es cómodo, pero retomaría la conversación más reciente, no necesariamente la investigación deseada.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 57
An engineer used the agent yesterday to analyze a legacy authentication module and identify two distinct refactoring approaches: extracting a microservice versus refactoring in place. Today they want to explore both approaches in depth, with the agent proposing specific code changes for each, before deciding which to implement. What is the most effective way to structure this exploration?
A. Use fork_session to create two branches from yesterday's analysis, exploring one approach in each fork.
B. Resume yesterday's session and explore both approaches sequentially within the same conversation thread.
C. Resume yesterday's session to explore the first approach, then start a new session for the second, manually recreating the original context.
D. Start two fresh sessions, manually providing a summary of yesterday's analysis findings to establish context.

Respuesta correcta: A

Explicación
Por qué es correcta: cada fork conserva el análisis previo y permite explorar un refactor distinto sin contaminar la otra alternativa.
Por qué B es la trampa principal: mantener ambos enfoques en el mismo hilo hace que decisiones y supuestos del primero condicionen al segundo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 58
A developer asks the agent to investigate why a specific API endpoint intermittently returns 500 errors. The codebase has 200+ files and the developer does not know which components are involved. The agent must trace the error through routing, middleware, business logic, and database layers. What task-decomposition approach would be most effective?
A. Define a fixed sequence of investigation steps upfront—grep for error patterns, read error handlers, check database queries, then examine middleware—executing every step regardless of intermediate findings.
B. Have the agent first create a comprehensive plan mapping all code paths through the endpoint before beginning any file exploration or code reading.
C. Have the agent dynamically generate investigation subtasks based on what it discovers at each step, adapting its exploration plan as new information about the error path emerges.
D. Run parallel worker agents that simultaneously investigate all four layers, then synthesize their findings to identify where the error originates.

Respuesta correcta: C

Explicación
Por qué es correcta: en una investigación cuyo camino se desconoce al inicio, cada hallazgo debe determinar las siguientes subtareas y prioridades.
Por qué D es la trampa principal: paralelizar todas las capas parece rápido, pero puede gastar esfuerzo en componentes que finalmente no participan en el fallo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 59
Your code-review assistant must analyze pull requests and provide feedback on three aspects: code-style consistency, potential security issues, and documentation completeness. Each aspect requires reading files, running analysis/tests, and generating a report section. The review process follows the same three-step workflow for every PR. Which task-decomposition pattern is most appropriate?
A. Single comprehensive prompt—include all instructions in one prompt and let the model handle all three aspects simultaneously.
B. Routing—classify each PR by type (feature, bugfix, refactor) first, then route to different review prompts optimized for that category.
C. Prompt chaining—break the review into sequential steps where each aspect is analyzed separately, with outputs combined in a final synthesis step.
D. Orchestrator-workers—have a central LLM analyze each PR to dynamically determine which checks are needed, then delegate to specialized worker LLMs for each identified subtask.

Respuesta correcta: C

Explicación
Por qué es correcta: el workflow es fijo y repetible: cada dimensión se analiza por separado y luego se sintetiza, lo que encaja con prompt chaining.
Por qué D es la trampa principal: orchestrator-workers es útil cuando las subtareas deben decidirse dinámicamente; aquí ya se conocen de antemano.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 60
Your agent has spent substantial time exploring a game engine subsystem, especially rendering internals. You now need a focused investigation of the physics side while preserving the rendering understanding already accumulated in the main conversation. What is the most effective approach?
A. Use /clear to reset context completely, then start fresh with physics exploration using file paths from the project's CLAUDE.md.
B. Summarize key rendering findings, then spawn a subagent for physics exploration with that summary in its initial context.
C. Continue in the current context with more targeted prompts referencing the specific classes by name.
D. Spawn a subagent to explore physics independently, then manually synthesize its findings with the rendering knowledge accumulated in the main conversation.

Respuesta correcta: D

Explicación
Por qué es correcta: el subagente puede explorar física con contexto limpio mientras el hilo principal conserva el conocimiento profundo de rendering para la síntesis final.
Por qué B es la trampa principal: pasar al subagente un resumen del rendering puede sesgar una exploración que conviene mantener independiente.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 61
An engineer asks your agent to add comprehensive tests to a legacy codebase with 200 files and minimal existing test coverage. The engineer has not specified which modules to prioritize. How should the agent decompose this open-ended task?
A. Start writing tests for the first module alphabetically, using test failures and imports to discover related files organically.
B. Use Glob and Grep to map codebase structure, identify heavily coupled modules, create a prioritized plan for high-impact areas, and revise it as dependencies are discovered.
C. Create a fixed testing schedule upfront based on directory structure, allocating equal effort to each top-level directory regardless of complexity or business importance.
D. Systematically read all 200 files to create a complete function inventory before writing any tests, ensuring the plan accounts for every function.

Respuesta correcta: B

Explicación
Por qué es correcta: una tarea abierta sobre 200 archivos necesita primero mapear estructura, acoplamiento e impacto para priorizar y adaptar el plan según se descubran dependencias.
Por qué D es la trampa principal: un inventario exhaustivo parece riguroso, pero leer todo antes de actuar consume contexto y tiempo sin aportar una priorización temprana.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 62
An engineer asks the agent to find all callers of a function before removing it. The function is defined in a core library but is also exposed through wrapper modules that rename it for domain-specific use (for example calculateTax becomes computeOrderTax). What exploration strategy will most reliably identify all callers?
A. Use Grep to search for the function's original name across the codebase.
B. Use Grep to find all files that import from the library or wrapper modules, then read each file to check whether it uses the function.
C. Read the library and wrapper modules to identify all exposed names for the function, then Grep for each name across the codebase.
D. Search for the function name in project documentation to understand intended usage patterns and navigate to documented integration points.

Respuesta correcta: C

Explicación
Por qué es correcta: los wrappers pueden exponer la misma función con aliases distintos; primero hay que descubrir todos esos nombres y luego buscarlos.
Por qué B es la trampa principal: revisar imports ayuda, pero es más indirecto y puede omitir usos si no se identifican primero todos los nombres expuestos.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 63
An engineer's exploration subagent spent 30 minutes analyzing a legacy payment system, read 47 files, and documented data flows. The session was interrupted when the engineer's connection dropped. While away, a teammate merged a PR that renamed exactly two functions. The engineer wants to continue the same exploration. What is the most effective approach?
A. Resume the subagent from its previous transcript without mentioning the changes—the architecture understanding remains valid.
B. Launch a fresh subagent and include the prior transcript in the initial prompt for context.
C. Launch a fresh subagent with a summary of prior findings.
D. Resume the subagent from its previous transcript and inform it about the renamed functions.

Respuesta correcta: D

Explicación
Por qué es correcta: conserva los 30 minutos de análisis y solo actualiza el dato que cambió: los dos renames.
Por qué B es la trampa principal: una sesión nueva con el transcript puede recuperar contexto, pero reintroduce mucho contenido y pierde continuidad innecesariamente.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 64
Your team has connected a custom MCP server that provides DevOps workflow templates. The server exposes several MCP prompts, such as deploy_checklist and incident_response, in addition to tools. How do these MCP prompts become accessible within Claude Code?
A. They are surfaced as @-mentionable resources alongside files, fetched and attached to your message when referenced.
B. They are automatically prepended to every conversation as additional system-level context, influencing Claude's behavior throughout the session.
C. They appear as slash commands (for example /mcp__servername__deploy_checklist) that you can invoke, with arguments passed after the command name.
D. They are added to Claude Code's tool registry alongside the server's tools and invoked automatically by the model when relevant.

Respuesta correcta: C

Explicación
Por qué es correcta: los prompts MCP se exponen como comandos slash invocables y pueden recibir argumentos después del nombre.
Por qué D es la trampa principal: las tools MCP sí entran en el registro de herramientas, pero los prompts MCP no se invocan automáticamente como tools.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 65
You asked Claude to write a data-migration script, but its initial output does not correctly handle records with null values in required fields. What is the most effective way to iterate toward a working solution?
A. Manually edit the generated code to fix null handling, then continue working with Claude on other parts.
B. Describe the null-value problem in detail and ask Claude to regenerate the entire script with improved edge-case handling.
C. Provide a test case with example input containing null values and the expected output, then ask Claude to fix it.
D. Add "think harder about edge cases" to the prompt and request a complete rewrite of the migration logic.

Respuesta correcta: C

Explicación
Por qué es correcta: un caso de prueba con input y output esperado convierte el fallo en feedback objetivo y verificable para la siguiente iteración.
Por qué B es la trampa principal: regenerar todo el script puede funcionar, pero es menos preciso y puede introducir regresiones en partes que ya estaban correctas.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 66
Your team wants Claude to follow a detailed code-review checklist whenever reviewing pull requests. The team also uses Claude extensively for unrelated work such as writing features, debugging production issues, and generating documentation. Currently, developers paste the checklist at the start of each review session. Which approach best addresses this workflow need?
A. Create a dedicated review subagent with the checklist embedded in its configuration.
B. Add the checklist to the project's CLAUDE.md file under a Code Review section.
C. Configure plan mode as the default for code-review sessions.
D. Create a /review slash command containing the checklist, invoked when starting reviews.

Respuesta correcta: D

Explicación
Por qué es correcta: un slash command reutilizable aplica el checklist exactamente cuando empieza un review sin contaminar el resto de tareas del proyecto.
Por qué B es la trampa principal: CLAUDE.md haría que instrucciones de code review estén presentes también durante features, debugging y otras tareas no relacionadas.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 67
You are tasked with adding real-time updates to an application. This could be implemented using WebSockets, Server-Sent Events, or polling, each with different complexity, browser support, and infrastructure requirements. What is the most effective way to begin this task?
A. Use direct execution to implement polling first, then evaluate whether to upgrade to WebSockets later.
B. Enter plan mode to explore the architecture, evaluate trade-offs, and present options for team approval before implementing.
C. Start direct execution with WebSockets, then refactor if infrastructure issues arise.
D. Use direct execution with a prompt asking Claude to analyze all approaches and implement the one it determines is best.

Respuesta correcta: B

Explicación
Por qué es correcta: hay varias opciones válidas con tradeoffs importantes; plan mode permite analizar arquitectura y restricciones antes de comprometerse con una implementación.
Por qué D es la trampa principal: parece combinar análisis e implementación, pero deja que Claude elija e implemente antes de una revisión explícita del equipo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 68
Your team has three requirements for Claude Code behavior in the project: Claude must never modify files in db/migrations; Claude should prefer the project's logging convention instead of console.log; and all TypeScript files must be auto-formatted with Prettier after every edit. All three are currently written as instructions in the root CLAUDE.md, but Claude has edited a migration file during refactoring. How should these requirements be structured across Claude Code configuration mechanisms?
A. Configure hooks for all three: a PreToolUse hook blocks edits targeting db/migrations, a PreToolUse hook adds logging-convention context before edits, and a PostToolUse hook runs Prettier after TypeScript edits.
B. Move all three requirements into .claude/rules/ as path-scoped rules: one forbids editing migrations and another contains logging/formatting instructions.
C. Add Edit(/db/migrations/**) to permissions.deny in project settings, keep the logging preference in CLAUDE.md, and add a PostToolUse hook on Edit that runs Prettier on changed TypeScript files.
D. Rewrite all three requirements in CLAUDE.md using stronger directive language and add few-shot examples showing Claude refusing migration edits and running Prettier.

Respuesta correcta: C

Explicación
Por qué es correcta: cada requisito usa el mecanismo adecuado: permissions.deny para una prohibición, CLAUDE.md para una preferencia y PostToolUse para una acción automática.
Por qué A es la trampa principal: los hooks pueden imponer comportamiento, pero usar hooks para todo añade complejidad y no aprovecha el mecanismo nativo de permisos para la prohibición absoluta.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 69
A security audit requires updating your authentication library from v2 to v3. The migration guide documents breaking changes: authenticate now returns a Promise instead of accepting a callback, the User type has restructured fields, and three deprecated methods were removed. Grep shows the library is imported in 45 files across several modules. What is the most effective approach?
A. Update the dependency version, run the test suite, and use Claude Code to fix each failure as it appears.
B. Create a custom slash command encapsulating the migration transformations, then execute it against each file without prior codebase exploration.
C. Paste the migration guide's breaking changes into your prompt and use direct execution to update all usages across the 45 files.
D. Enter plan mode to explore library usage across modules, map affected code paths, then create a migration strategy before implementing.

Respuesta correcta: D

Explicación
Por qué es correcta: una migración con 45 archivos y cambios semánticos requiere primero mapear usos y dependencias antes de tocar el código.
Por qué A es la trampa principal: tests + arreglar fallos parece práctico, pero es reactivo y puede dejar cambios semánticos no cubiertos por la suite actual.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 70
Your team has a repeatable, step-by-step workflow for migrating React components to Vue. You want every developer to be able to invoke it by typing /migrate-component, and the workflow should stay in sync as the team iterates on it. Where should you place the skill file?
A. In the project's .claude/settings.json using a skillOverrides entry to register and define the workflow.
B. In .claude/skills/migrate-component/SKILL.md at the project root, committed to version control.
C. In ~/.claude/skills/migrate-component/SKILL.md on each developer's machine.
D. As a detailed instruction block in the project's root CLAUDE.md file.

Respuesta correcta: B

Explicación
Por qué es correcta: un Skill compartido debe vivir dentro del proyecto y versionarse para que todo el equipo reciba la misma versión del workflow.
Por qué C es la trampa principal: ~/.claude/skills funciona localmente, pero cada desarrollador podría quedar con una versión distinta.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 71
You are implementing a new payment-processing module that must follow your project's established patterns for database transactions, error handling, and audit logging. You have identified three existing modules that exemplify those patterns—db_utils.py, error_handlers.py, and audit_logger.py. This is a one-off integration task, and the patterns are documented in your team wiki, so you do not need additional project-level documentation. What is the most effective approach?
A. Use @ references to include the three modules directly in your prompt, giving Claude concrete code examples of the patterns to follow.
B. Add documentation of each pattern to CLAUDE.md, establishing them as project conventions Claude will apply automatically.
C. Describe the patterns from the three modules in natural language in your prompt, explaining the transaction, error, and logging conventions.
D. Ask Claude to explore your codebase to find and understand the transaction, error-handling, and logging patterns before generating the new module.

Respuesta correcta: A

Explicación
Por qué es correcta: ya conoces los tres archivos ejemplares; referenciarlos directamente da a Claude evidencia concreta sin necesidad de exploración adicional.
Por qué D es la trampa principal: explorar el codebase sería razonable si no supieras dónde están los patrones, pero aquí ya están identificados.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 72
You are configuring MCP servers in Claude Code. One server should be shared with the whole project team, while another experimental server is only for your own testing in this project. Which configuration approach correctly applies MCP server scopes?
A. Add both servers with user scope so they are available in every project for the current user.
B. Add both servers with project scope so the full team receives both configurations.
C. Add the shared server with --scope project and the personal experimental server with --scope local.
D. Add both servers to the project-level .mcp.json file and rely on tool permissions to keep the experimental server private.

Respuesta correcta: C

Explicación
Por qué es correcta: project comparte la configuración con el equipo, mientras local mantiene el servidor experimental solo en tu entorno para ese proyecto.
Por qué D es la trampa principal: poner ambos en configuración de proyecto los haría visibles al equipo; los permisos no sustituyen el scope correcto de configuración.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 73
You are implementing a caching layer for API responses to speed up the /products endpoint. You have a rough idea—Redis with a 5-minute TTL—but you are new to production caching and are not sure what other considerations a robust implementation requires. What is the most effective way to start your iterative workflow?
A. Use plan mode to analyze the current /products endpoint implementation, then provide your caching requirements once Claude explains how the existing code is structured.
B. Ask Claude to interview you about the caching requirements before implementing, surfacing considerations like invalidation strategies, cache layers, consistency guarantees, and failure modes.
C. Start with a minimal request: "Add Redis caching to /products with 5-minute TTL." Add features and fix issues through follow-up prompts as problems surface during testing.
D. Write a specification with your known requirements and TBD markers for uncertain areas, having Claude propose solutions for each TBD as it implements.

Respuesta correcta: B

Explicación
Por qué es correcta: cuando faltan requisitos de dominio, una entrevista previa descubre decisiones que el implementador quizá ni sabe que debe especificar, como invalidación o fallos de Redis.
Por qué D es la trampa principal: los TBD son útiles, pero resolverlos durante la implementación puede hacer que decisiones críticas aparezcan demasiado tarde.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 74
Your infrastructure-as-code repository includes Terraform modules, Kubernetes manifests, and CI/CD pipeline scripts. Each requires different conventions, but your single root CLAUDE.md has grown to about 500 lines. When developers work on Kubernetes files, Terraform-specific rules load into context unnecessarily. What is the best approach to reorganize so only relevant guidance loads when editing specific file types?
A. Create files in .claude/rules/ with YAML frontmatter path-scoping (for example paths: [terraform/**/*.tf]), loading rules only when editing matching files.
B. Split content into subdirectory CLAUDE.md files such as terraform/CLAUDE.md and kubernetes/CLAUDE.md so Claude loads directory-specific guidance.
C. Keep the root CLAUDE.md and use @path/to/import syntax to modularly include tool-specific guidance files from separate documents.
D. Restructure the root CLAUDE.md into clearly labeled sections with headers, improving organization and readability.

Respuesta correcta: A

Explicación
Por qué es correcta: .claude/rules con path-scoping carga instrucciones solo para las rutas que coinciden, reduciendo contexto irrelevante.
Por qué B es la trampa principal: CLAUDE.md por subdirectorios también aporta alcance, pero no es tan preciso para reglas basadas en tipos/patrones de archivo dentro de la misma estructura.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 75
Your team's CLAUDE.md includes a rule to use 4-space indentation and always run Prettier formatting. Despite this, code reviews show that roughly 30% of files Claude generates use inconsistent formatting. Stronger prompt wording reduces violations but does not eliminate them. What is the most effective way to ensure all generated code is consistently formatted?
A. Extract the formatting rules into a dedicated skill that Claude loads automatically when generating code, with more detailed examples of correct formatting.
B. Split the formatting rules into path-scoped .claude/rules/ files that load when Claude works on matching file types.
C. Configure a PostToolUse hook with an Edit/Write matcher that automatically runs Prettier on each file Claude modifies.
D. Add a Stop hook with a prompt-based check that evaluates whether generated code follows formatting standards and prompts Claude to fix violations.

Respuesta correcta: C

Explicación
Por qué es correcta: Prettier ejecutado automáticamente después de Edit/Write es un control determinista que elimina la variabilidad del modelo.
Por qué B es la trampa principal: las reglas por ruta mejoran la relevancia del contexto, pero siguen dependiendo de que Claude aplique correctamente la instrucción de formato.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 76
You are implementing a complex graph-traversal algorithm with specific performance requirements and edge cases such as disconnected nodes, cycles, and weighted edges. You want to structure your workflow for efficient iterative refinement with Claude. What approach will most effectively enable progressive improvement across multiple iterations?
A. Have Claude extensively research the algorithm and create a detailed implementation plan using extended thinking, then implement the complete solution based on that plan.
B. Provide Claude with a reference implementation from documentation, then ask it to rewrite the code to match your codebase style and add required edge-case handling, comparing outputs against the reference.
C. Write a test suite covering expected behavior, edge cases, and performance requirements before implementation. Ask Claude to write code that passes the tests, then iterate by sharing test failures with each refinement request.
D. Provide Claude with a detailed natural-language specification of the algorithm, including all requirements and edge cases. Review each output manually and provide descriptive feedback on what behavior needs to change.

Respuesta correcta: C

Explicación
Por qué es correcta: una suite de tests proporciona criterios objetivos para comportamiento, edge cases y rendimiento y permite iterar usando fallos concretos.
Por qué A es la trampa principal: un plan detallado puede ser bueno, pero no ofrece el mismo ciclo verificable de mejora progresiva que los tests.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 77
You asked Claude Code to build a PDF report-generation feature. The initial implementation queries the database correctly, but the output has formatting issues: columns are too narrow and truncate content, dates render without proper formatting, and page-break handling is incorrect. These issues interact—changing column widths affects how dates render, and page breaks depend on content height. What is the most effective approach for iterating toward a working solution?
A. Show Claude an example of a correctly formatted report and ask it to match that output rather than listing the specific technical issues.
B. Address the column-width issue first with specific measurements, verify it works, then fix date formatting within the corrected columns, then adjust page breaks—testing after each change.
C. Provide all three issues in a single detailed message with exact specifications for each, allowing Claude to address them together in one update.
D. Start fresh with a detailed prompt specifying all formatting requirements upfront.

Respuesta correcta: C

Explicación
Por qué es correcta: los tres problemas están acoplados: cambiar los anchos de columna afecta cómo se renderizan las fechas y también los saltos de página. La guía oficial recomienda describir juntos los problemas que interactúan, con especificaciones concretas, para que Claude los resuelva de forma coordinada.
Por qué B es la trampa principal: corregir una variable por vez y probar suena muy seguro, pero esa estrategia encaja mejor cuando los problemas son independientes. Aquí las correcciones se afectan entre sí, por lo que separarlas puede producir retrabajo y decisiones basadas en un estado intermedio que volverá a cambiar.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 78
You need to add a date-validation check ensuring event dates are in the future. This requires adding a conditional statement to one existing function in a single file. What is the most appropriate approach?
A. Start with extended thinking mode enabled to ensure thorough reasoning about the validation logic.
B. Use direct execution to make the change.
C. Enter plan mode first to create a detailed implementation strategy before making the change.
D. Enter plan mode to analyze how the validation might impact other parts of the reservation flow.

Respuesta correcta: B

Explicación
Por qué es correcta: el cambio es pequeño, localizado y de bajo riesgo: una condición en una función de un archivo.
Por qué D es la trampa principal: analizar impactos siempre suena prudente, pero aquí plan mode añade sobrecarga desproporcionada para una modificación trivial.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 79
Monitoring shows 12% of extractions fail Pydantic validation with specific errors such as "expected float for quantity, got 2 to 3." Retrying these requests without modification produces identical failures. What is the most effective approach to recover from these validation failures?
A. Send a follow-up request including the validation error, asking the model to correct its output.
B. Pre-process source documents to standardize problematic formats before sending them for extraction.
C. Set temperature to 0 to eliminate output variability and ensure consistent formatting.
D. Implement a secondary pipeline using a larger model tier to reprocess documents that fail validation.

Respuesta correcta: A

Explicación
Por qué es correcta: el error de validación aporta feedback específico sobre qué campo y formato deben corregirse; un segundo turno dirigido puede reparar la salida sin rehacer todo el proceso.
Por qué D es la trampa principal: un modelo más grande podría rendir mejor, pero aumenta coste y no usa directamente la señal diagnóstica que ya ofrece Pydantic.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 80
Your extraction system implements automatic retries when validation fails. On each retry, the specific validation error is appended to the prompt. This retry-with-error-feedback approach resolves most failures within 2-3 attempts. For which failure pattern would additional retries be least effective?
A. The model extracts dates as ISO 8601 datetime strings when the schema requires only the date portion (YYYY-MM-DD).
B. The model extracts keywords as a nested object organized by category when the schema requires a flat array of strings.
C. The model extracts citation counts as locale-formatted strings such as "1,234" when the schema requires integers.
D. The model extracts "et al." for co-authors when the full author list exists only in an external document not present in the input.

Respuesta correcta: D

Explicación
Por qué es correcta: ningún número de retries puede recuperar una lista de autores que no está presente en el input disponible.
Por qué A es la trampa principal: el formato de fecha parece un problema serio, pero sí puede corregirse fácilmente cuando el error de validación indica exactamente el formato esperado.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 81
Your system has been running for three weeks and human reviewers have corrected 847 extractions. Analysis reveals a recurring pattern: when recipes use informal measurements like "a handful" or "a splash," the model either invents specific amounts or leaves fields empty. This accounts for 23% of all corrections. How should you use this feedback to improve extraction accuracy?
A. Implement a post-processing layer that uses pattern matching to detect informal measurement phrases in source text and automatically populate values when extraction is empty.
B. Fine-tune the model on the 847 corrected extractions.
C. Add few-shot examples to your prompt demonstrating correct handling of informal measurements—extracting them verbatim rather than converting or omitting them.
D. Update your JSON schema to add a measurement_type enum field such as precise/informal.

Respuesta correcta: C

Explicación
Por qué es correcta: los few-shot examples enseñan explícitamente que medidas como 'a handful' deben conservarse literalmente en vez de inventarse o descartarse.
Por qué D es la trampa principal: clasificar la medida como informal añade metadata, pero no enseña por sí solo qué valor textual debe extraerse.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 82
Your extraction pipeline validates outputs against a JSON schema, but you need to implement human review given limited reviewer capacity (about 5% of total extraction volume). What is the most effective basis for selecting which extractions to route for human review?
A. Route extractions for review only when downstream systems report data-quality issues or processing failures.
B. Randomly sample 5% of extractions for review.
C. Route extractions where the model indicates low confidence or where source documents contain ambiguous or contradictory information.
D. Route extractions containing specific high-priority entity types such as financial figures or dates for human review, regardless of extraction confidence.

Respuesta correcta: C

Explicación
Por qué es correcta: La correcta es C porque, con capacidad humana limitada, conviene concentrar la revisión en casos con mayor probabilidad de error: baja confianza, ambigüedad o contradicciones.
Por qué D es la trampa principal: priorizar datos importantes puede parecer más seguro, pero enviaría también muchos casos muy confiables y desperdiciaría el 5% disponible.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 83
Your system has been operating with 100% human review for three months. Analysis shows that extractions with model confidence >=90% have 97% accuracy overall. To reduce reviewer workload, you plan to automate high-confidence extractions. Before deploying, what validation step is most critical?
A. Analyze accuracy by document type and field to verify high-confidence extractions perform consistently across all segments, not just in aggregate.
B. Run a two-week pilot routing 25% of high-confidence extractions directly to downstream systems and monitor error reports.
C. Compare accuracy at different confidence thresholds (85%, 90%, 95%) to find the optimal cutoff that maximizes automation while minimizing errors.
D. Verify that 97% accuracy meets requirements for all downstream systems that consume the extracted data.

Respuesta correcta: A

Explicación
Por qué es correcta: un 97% agregado puede esconder segmentos con rendimiento mucho peor; antes de automatizar hay que comprobar calibración por tipo de documento y campo.
Por qué C es la trampa principal: comparar thresholds ayuda a optimizar automatización, pero primero debes saber si la confianza es fiable en todos los segmentos relevantes.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 84
Your extraction system exposes three tools: extract_fields, whose schema-validated JSON output is written to your database, plus lookup_vendor and flag_for_review. Every submitted document must produce an extract_fields record. In testing, when an operator asks "extract this invoice and check whether the vendor already exists," Claude sometimes calls only lookup_vendor and never extract_fields, so no record is written. Which approach guarantees an extract_fields call for every submitted document while still allowing Claude to handle the rest of the request?
A. Set tool_choice to auto and reorder tool definitions so extract_fields appears first, since Claude prioritizes earlier-listed tools.
B. Set tool_choice to {type: tool, name: extract_fields} on the first request after submission, then return tool_choice to auto on subsequent turns so Claude can address the rest of the request.
C. Set tool_choice to {type: tool, name: extract_fields} for every API call in the pipeline, ensuring Claude always extracts fields before addressing the rest of the operator's request.
D. Set tool_choice to any so Claude must use a tool, combined with system-prompt instructions prioritizing extract_fields.

Respuesta correcta: B

Explicación
Por qué es correcta: forzar extract_fields en la primera llamada garantiza el registro obligatorio y volver luego a auto permite a Claude usar lookup_vendor o flag_for_review según sea necesario.
Por qué D es la trampa principal: tool_choice='any' obliga a usar alguna herramienta, pero no garantiza que sea extract_fields.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 85
Your system must extract event details from calendar invitations and output JSON that strictly conforms to a schema with fields for title, date, time, location, and attendees. Downstream systems reject malformed or non-conformant JSON. What approach provides the most reliable schema compliance?
A. Use structured outputs: define the JSON schema in output_config.format so responses match it.
B. Include detailed JSON formatting instructions and the target schema in your prompt, then parse Claude's text response as JSON.
C. Append instructions like "Output only valid JSON matching the schema exactly" and implement retry logic to re-prompt when JSON parsing fails.
D. Instruct Claude in the system prompt to respond only with valid JSON matching the schema, and wrap it in a json code fence for extraction.

Respuesta correcta: A

Explicación
Por qué es correcta: Structured Outputs aplica el contrato de schema directamente en la generación, ofreciendo mucha más fiabilidad que pedir JSON mediante texto libre.
Por qué C es la trampa principal: instrucciones estrictas más retries pueden reducir fallos, pero siguen siendo probabilísticas y requieren reparación posterior.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 86
The system routes documents with extraction confidence below 85% to human review. A quarterly audit reveals that 12% of high-confidence extractions (>=85%) also contain plausible-but-incorrect values. Error sources vary: comparison tables with competing specs, appendices referencing product variants, and ambiguous phrasing the model misinterprets. You need a sustainable strategy to catch these high-confidence errors and measure whether improvements reduce the error rate over time. What approach is most effective?
A. Lower the confidence threshold from 85% to 70%, routing a larger volume of extractions to human review.
B. Add a verification pass that re-extracts from each high-confidence document, flagging cases where the two extraction attempts produce different results.
C. Implement stratified random sampling, reviewing a fixed percentage of high-confidence extractions weekly, enabling error-rate measurement and novel pattern detection.
D. Implement heuristic rules that flag documents containing comparison tables or appendices for review regardless of confidence score.

Respuesta correcta: C

Explicación
Por qué es correcta: el muestreo estratificado de alta confianza permite estimar una tasa de error real a lo largo del tiempo y descubrir patrones nuevos que las heurísticas conocidas no capturan.
Por qué B es la trampa principal: una segunda extracción puede detectar desacuerdos, pero dos intentos pueden coincidir en el mismo error y no produce por sí sola una medición imparcial del error real.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 87
Testing reveals that when source documents are missing certain specifications, the model fabricates plausible-sounding values to satisfy required schema fields. For example, a document mentioning only dimensions receives a fabricated weight value. What schema-design change most effectively addresses this hallucination behavior?
A. Implement semantic validation that verifies each extracted value appears in or can be inferred from the source document text.
B. Add a confidence field alongside each specification where the model self-reports certainty, then filter out low-confidence extractions.
C. Change fields that may not exist in source documents from required to optional, allowing the model to omit them.
D. Add explicit prompt instructions stating "only extract information explicitly stated in the document; use placeholder text for missing values."

Respuesta correcta: C

Explicación
Por qué es correcta: si un dato puede no existir, obligarlo como required presiona al modelo a completar el campo; hacerlo opcional permite representar honestamente la ausencia.
Por qué A es la trampa principal: la validación semántica puede detectar alucinaciones después de generarlas, pero no elimina la presión estructural que las provoca.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 88
The system needs to extract candidate information (name, contact details, skills, work experience, education) from uploaded resumes. The extracted data must strictly conform to a predefined JSON schema, because missing required fields or incorrect data types cause downstream validation failures. What is the most reliable approach to ensure Claude's output consistently matches the schema?
A. Parse Claude's text response with regex patterns to extract JSON objects, using retry logic for malformed responses.
B. Make two separate API calls—first extracting information as text, then asking Claude to format that text as JSON.
C. Use structured outputs: define the JSON schema in output_config.format so responses are guaranteed to match it.
D. Include detailed JSON-formatting instructions and a template example in the system prompt, asking Claude to output only valid JSON.

Respuesta correcta: C

Explicación
Por qué es correcta: Structured Outputs fuerza la forma y los tipos definidos por el JSON schema, reduciendo fallos de validación downstream.
Por qué D es la trampa principal: un prompt con plantilla ayuda mucho, pero sigue dependiendo del cumplimiento probabilístico del modelo y no ofrece la misma garantía estructural.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 89
Your system extracts event metadata such as date, location, organizer, and attendee_count from news articles using a JSON schema with all nullable fields. During evaluation, the model frequently generates plausible but incorrect values for fields not mentioned in the article—for example, outputting 500 for attendee_count when the source contains no attendance information. What is the most effective way to reduce these false extractions?
A. Add a post-processing step using a second LLM call to verify each extracted value exists in the source document.
B. Make all schema fields required (non-nullable) with strict validation rules to ensure the model only outputs verifiable data.
C. Add prompt instructions to return null for any field where information is not directly stated in the source.
D. Upgrade to a more capable model tier with improved instruction-following to reduce hallucination tendencies.

Respuesta correcta: C

Explicación
Por qué es correcta: el schema ya permite null: la instrucción adecuada es representar como null cualquier dato no explícito, en vez de inventar un valor plausible.
Por qué A es la trampa principal: una segunda llamada de verificación puede funcionar, pero duplica coste y complejidad para un comportamiento que primero debe especificarse correctamente en la extracción.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 90
Your extraction pipeline processes invoices and extracts line items, subtotals, tax amounts, and grand totals. During evaluation, you discover that in 18% of extractions, the sum of extracted line-item amounts does not match the extracted grand total—sometimes due to OCR errors, sometimes due to model mistakes. Downstream accounting systems reject records with mismatched totals. What is the most effective approach to improve extraction reliability?
A. Extract line items and totals independently, then use a separate validation model to reconcile discrepancies by determining which extracted values are most likely correct.
B. Add a calculated_total field where the model sums extracted line items alongside a stated_total field. Flag records for human review when values differ.
C. Implement post-processing that automatically adjusts line-item amounts proportionally when their sum does not match the stated total.
D. Add few-shot examples demonstrating invoices where extracted line items sum correctly to the stated total, encouraging the model to produce mathematically consistent extractions.

Respuesta correcta: B

Explicación
Por qué es correcta: separar stated_total de calculated_total conserva lo que dice la factura y añade una comprobación matemática; la discrepancia puede enviarse a revisión sin inventar cuál valor es correcto.
Por qué A es la trampa principal: un segundo modelo puede intentar reconciliar el conflicto, pero también puede equivocarse y convertir una inconsistencia detectable en una corrección no verificable.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 91
Your schema includes a skills string[] field. Production monitoring reveals three consistency issues: compound phrases such as "Python and SQL" are sometimes kept as one entry and sometimes split; implied but unstated skills occasionally appear in extractions; and similar documents produce wildly different array lengths. Your prompt currently says only "Extract all skills mentioned." What is the most effective improvement?
A. Enrich the schema to an array of objects containing skill, confidence, and source_quote to capture extraction metadata.
B. Add constraints such as "Extract 10-20 skills maximum, one skill per entry, only explicitly named skills."
C. Add few-shot examples demonstrating compound-phrase handling, explicit-mention criteria, and appropriate entry granularity.
D. Add post-extraction normalization that maps skills to a canonical taxonomy and deduplicates similar entries.

Respuesta correcta: C

Explicación
Por qué es correcta: los few-shot examples pueden enseñar simultáneamente cómo separar frases compuestas, evitar skills implícitas y mantener una granularidad consistente.
Por qué B es la trampa principal: limitar a 10-20 entradas parece estabilizar el tamaño, pero puede forzar omisiones o relleno artificial cuando el documento legítimamente contiene más o menos skills.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 92
Your extraction pipeline processes contracts that frequently include amendments. When a contract contains both original terms and later amendments—for example, original payment terms of 30 days and Amendment 1 changing this to 45 days—the model inconsistently extracts one value or the other with no indication of which applies. What is the most effective approach to improve extraction accuracy for documents with amendments?
A. Redesign the schema so amended fields capture multiple values, each with source location and effective date.
B. Preprocess documents with a classifier that identifies and removes superseded sections before the main extraction step.
C. Implement post-extraction validation using pattern matching to detect amendments and flag those extractions for manual review.
D. Add prompt instructions to always extract the most recent amendment value and ignore superseded original terms.

Respuesta correcta: A

Explicación
Por qué es correcta: conservar cada valor junto con su fuente y fecha efectiva modela explícitamente la temporalidad de los amendments y mantiene trazabilidad.
Por qué D es la trampa principal: 'usar siempre el último amendment' simplifica demasiado: determinar cuál es efectivo puede depender de fechas, alcance y cláusulas, y además se pierde el historial.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 93
Your extraction pipeline processes restaurant menus and must output structured JSON with fields for item names, descriptions, prices, and dietary tags. Some menus use inconsistent formatting—prices as "$12" versus "12.00", dietary information as icons versus text. What is the most reliable approach?
A. Use separate extraction calls for each field to ensure consistent handling of each type.
B. Extract data as-is and normalize formats in post-processing code after Claude returns.
C. Request multiple extraction attempts per document and select the most common format.
D. Define a strict output schema and include format-normalization rules in your prompt.

Respuesta correcta: D

Explicación
Por qué es correcta: un schema estricto fija la estructura mientras las reglas de normalización especifican cómo convertir variaciones como '$12' y '12.00' o iconos dietarios a una representación común.
Por qué B es la trampa principal: normalizar en post-procesamiento puede ser válido, pero deja al extractor producir representaciones heterogéneas y traslada más lógica a una segunda capa.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 94
During a billing-dispute resolution, your agent successfully retrieves customer info via get_customer and order details via lookup_order, but process_refund returns a timeout error. The agent has enough information to explain the charges and verify refund eligibility, but cannot actually process the refund due to the backend failure. What approach best balances first-contact resolution with appropriate error handling?
A. Explain the billing, confirm refund eligibility, acknowledge the system issue preventing immediate processing, and offer escalation or retry later.
B. Implement automatic retries with exponential backoff for process_refund, keeping the conversation open until the refund is successfully processed.
C. Escalate immediately to a human agent since the refund action cannot be completed.
D. Confirm the refund will be processed and close the conversation, since the system has all necessary information to complete it automatically.

Respuesta correcta: A

Explicación
Por qué es correcta: el agente todavía puede resolver la parte informativa en el primer contacto y debe ser transparente sobre la acción que el backend no pudo ejecutar, ofreciendo un siguiente paso seguro.
Por qué C es la trampa principal: escalar inmediatamente evita riesgo, pero desperdicia toda la resolución que el agente sí puede proporcionar antes del handoff.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 95
Anthropic's tool-use documentation recommends writing instructive error messages: instead of generic errors like "failed," include what went wrong and what Claude should try next. A billing-dispute agent uses lookup_order, which currently catches all exceptions and returns a tool_result with is_error: true and only "Tool execution failed." Monitoring shows two failure modes: the agent retries the identical call until hitting the turn limit, or immediately calls escalate_to_human without trying alternatives. Which change follows the documented recommendation and gives Claude the information it needs to select the correct recovery action for each error type?
A. Implement retry logic with exponential backoff inside each tool implementation so transient errors are resolved transparently before any failure result is surfaced to Claude.
B. Remove is_error: true and return error details as normal tool content so Claude reasons about the response as data rather than treating it as a flagged failure condition.
C. Return error-type-specific messages with is_error: true, such as "Order not found—try get_customer to search by phone" for data errors and "Database timeout (transient)—retry should succeed" for infrastructure errors.
D. Add an error-classification step in the agentic loop that intercepts tool errors before Claude sees them, tags each as retry, try_alternative, or escalate, and appends that recommendation to the tool result.

Respuesta correcta: C

Explicación
Por qué es correcta: el error debe decir qué ocurrió y qué acción tiene sentido; así Claude puede distinguir datos inexistentes de fallos transitorios y escoger retry, alternativa o escalación.
Por qué D es la trampa principal: una capa de clasificación externa podría funcionar, pero añade lógica separada cuando la recomendación es hacer el propio tool_result informativo para el modelo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 96
Production logs show that when the agent handles complex billing disputes requiring 6+ tool calls, it sometimes exhausts its max_turns limit after gathering data but before completing resolution or escalating. The team's goal is to guarantee that every customer interaction ends with either a completed resolution or a human handoff, regardless of how the agent loop terminates. Which approach achieves this guarantee?
A. Add system-prompt instructions telling the agent to call escalate_to_human with a summary whenever it determines it cannot complete resolution within its remaining actions.
B. Implement a pre-tool-use hook that counts tool invocations and terminates the loop with automatic escalation once the agent reaches 80% of its max_turns limit.
C. Split the workflow into two sequential agent invocations: a first agent gathers information, then a second agent handles process_refund or escalate_to_human, each with separate turn budgets.
D. Add orchestration-layer code that checks the agent's outcome after each loop termination; if the loop ended without a completed resolution or escalation, programmatically call escalate_to_human with the accumulated conversation context and tool results.

Respuesta correcta: D

Explicación
Por qué es correcta: solo una comprobación externa al terminar el loop puede garantizar el resultado incluso si el agente termina por max_turns, error u otra causa inesperada.
Por qué A es la trampa principal: pedir al modelo que recuerde escalar mejora el comportamiento, pero no garantiza nada cuando precisamente el loop puede finalizar antes de que ejecute esa instrucción.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 97
A customer returns four hours after their initial session about the same billing dispute. The previous 32-turn session contains lookup_order results showing "Status: PENDING. Expected resolution: 24-48 hours." In testing, when resuming sessions with stale tool results, the agent often references outdated data even after subsequent fresh tool calls return different information. What approach most reliably handles returning customers?
A. Start a new session, inject a structured summary of the previous interaction (issue type, actions taken, resolution status), then make fresh tool calls before engaging.
B. Resume with full history but filter out previous tool_result messages before resuming, keeping only human/assistant turns so the agent must re-fetch needed data.
C. Resume with full history and add a system-prompt instruction telling the agent to always prefer the most recent tool results when multiple calls to the same tool exist in context.
D. Resume with full history and configure the agent to automatically re-call all previously used tools at session start to ensure data freshness.

Respuesta correcta: A

Explicación
Por qué es correcta: crea un contexto limpio con la información histórica útil resumida y obliga a consultar de nuevo el estado dinámico antes de responder.
Por qué B es la trampa principal: eliminar tool_results antiguos ayuda, pero las respuestas previas del asistente todavía pueden contener y reforzar estados ya obsoletos.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 98
The agent verifies customer identity through a multi-step process before resetting passwords. During testing, you notice that after the customer answers the third verification question, the agent asks them to provide their name again, as if the earlier exchange never happened. What is the most likely cause of this behavior?
A. The verification tool is clearing the agent's internal state after each successful validation step.
B. The prompt lacks instructions telling Claude to remember information across multiple exchanges.
C. The conversation history is not being passed in subsequent API requests.
D. Claude's memory retention is limited to two conversational turns by default, requiring explicit configuration to extend it.

Respuesta correcta: C

Explicación
Por qué es correcta: las llamadas independientes a la API no comparten memoria automáticamente: si no se reenvía el historial, Claude no puede conocer el nombre proporcionado en turnos anteriores.
Por qué B es la trampa principal: parece un problema de prompt, pero Claude no puede 'recordar mejor' información que literalmente no está presente en la solicitud actual.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 99
The process_refund tool returns two types of errors: transient technical errors such as 503 Service Unavailable or connection timeout (about 5% of calls), and permanent business errors such as "Order exceeds 30-day return window" or "Item already refunded" (about 12%). Monitoring shows the agent wastes 3-4 turns retrying business errors that can never succeed. Currently, both error types return only a plain-text message to Claude. What is the most effective way to reduce wasted retries while improving customer-facing response quality?
A. Add few-shot examples showing how to distinguish retriable from non-retriable errors by parsing error-message text.
B. Return structured error responses with retriable: false for business errors and a customer-friendly explanation for Claude to use.
C. Add a check_refund_eligibility tool that must be called before process_refund to prevent business-rule violations.
D. Implement automatic retry logic at the tool level for technical errors only, passing business errors to Claude without retries.

Respuesta correcta: B

Explicación
Por qué es correcta: un campo retriable explícito evita retries imposibles y una explicación amigable permite a Claude comunicar correctamente el motivo al cliente.
Por qué D es la trampa principal: reintentar automáticamente solo errores técnicos es útil, pero si los errores de negocio siguen siendo texto plano Claude recibe menos estructura para decidir y explicar el resultado.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 100
Your agent is handling a billing dispute. After calling get_customer and lookup_order, it identifies that the dispute involves a promotional pricing error requiring manager approval, beyond the agent's authorization level. How should the workflow handle this mid-process escalation?
A. Attempt the refund with process_refund anyway, escalating only if the system rejects the transaction.
B. Persist the complete conversation and tool-response history to a database, then call escalate_to_human with a reference ID.
C. Compile a structured handoff with customer details, order info, and the identified issue before calling escalate_to_human.
D. Call escalate_to_human passing only the customer's original message.

Respuesta correcta: C

Explicación
Por qué es correcta: el humano necesita un handoff accionable con cliente, orden, hallazgos y motivo de escalación, no volver a reconstruir todo desde cero.
Por qué B es la trampa principal: persistir todo el historial conserva información, pero enviar un reference ID sin un resumen estructurado obliga al humano a revisar mucho contexto bruto.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 101
After expanding the agent's MCP tools with delivery-specific capabilities such as check_delivery_status, contact_driver, issue_credit, apply_promo_code, update_delivery_address, and reschedule_delivery, the total tool count has grown from 4 to 10. Evaluation shows tool-selection accuracy dropped from 88% to 71%. Most errors involve semantically overlapping tools—for example, issue_credit is called when process_refund was correct, or check_delivery_status is called when lookup_order already returns the needed data. Which approach structurally eliminates the semantic overlap identified in the logs as the error source?
A. Consolidate semantically overlapping tools—merge issue_credit and process_refund into a single resolve_compensation tool with an action parameter, and fold check_delivery_status into lookup_order with an optional include_tracking flag.
B. Add few-shot examples to the system prompt demonstrating correct selection for each ambiguous tool pair.
C. Enable the tool-search tool with defer_loading on the six new tools, keeping the original four always loaded so the agent dynamically discovers specialized tools only when needed.
D. Split the tools across two subagents—a financial-resolution agent and a delivery-operations agent—with a coordinator routing between them.

Respuesta correcta: A

Explicación
Por qué es correcta: fusionar capacidades que compiten semánticamente elimina la decisión ambigua en el origen; el modelo ya no tiene dos tools casi equivalentes entre las que equivocarse.
Por qué D es la trampa principal: separar dominios reduce parte del espacio de herramientas, pero dentro del subagente financiero seguirían coexistiendo process_refund e issue_credit y la ambigüedad no desaparece.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 102
You are implementing escalation logic for when the agent should call escalate_to_human. Your team proposes four different approaches for triggering escalation. Which approach will most reliably identify cases that genuinely require human intervention?
A. Build a rules engine that maps specific issue types, customer segments, and product categories to escalation decisions, removing the need for model judgment calls.
B. Instruct the agent to escalate when the customer requests a human, when the issue requires policy exceptions, or when the agent cannot make meaningful progress.
C. Implement sentiment analysis that monitors frustration indicators and triggers escalation when a configured threshold is exceeded.
D. Configure the agent to escalate after three consecutive tool calls that fail to resolve the customer's stated issue.

Respuesta correcta: B

Explicación
Por qué es correcta: combina tres señales directamente relacionadas con la necesidad real de intervención humana: petición explícita, autoridad/política fuera del agente y falta de progreso útil.
Por qué A es la trampa principal: un rules engine es determinista, pero una taxonomía fija de tipos y segmentos puede no capturar casos nuevos o contextuales que también requieren un humano.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 103
Compliance requires that refunds exceeding $500 automatically escalate to a human agent; this rule cannot be left to model discretion. Despite clear system-prompt instructions, production logs show the agent occasionally processes high-value refunds directly (3% failure rate). How should you achieve guaranteed compliance?
A. Add few-shot examples to the prompt showing correct escalation behavior at various refund amounts such as $400, $500, and $600.
B. Modify the refund tool to return an error saying "Amount exceeds policy limit—please escalate" when the threshold is exceeded.
C. Implement a hook to intercept tool calls; when the refund-process amount exceeds $500, block it and invoke human escalation.
D. Strengthen the system prompt with emphatic language such as "CRITICAL POLICY: Refunds over $500 MUST trigger human escalation. NEVER process these directly."

Respuesta correcta: C

Explicación
Por qué es correcta: la regla de compliance debe aplicarse fuera del juicio probabilístico del modelo: el hook puede bloquear determinísticamente la tool call y forzar la escalación.
Por qué B es la trampa principal: impedir que la tool procese el importe protege la transacción, pero todavía depende de que el agente interprete el error y ejecute correctamente la escalación requerida.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 104
When the agent calls lookup_order and receives order details showing the item was purchased 45 days ago, how does the agentic loop determine whether to call process_refund or escalate_to_human next?
A. The agent follows a pre-configured decision tree mapping order attributes to specific tool calls.
B. The order details are added to the conversation and the model reasons about which action to take.
C. The orchestration layer automatically routes to the next tool based on the order's status field.
D. The agent executes the remaining steps in a tool sequence planned at the start of the request.

Respuesta correcta: B

Explicación
Por qué es correcta: en un agentic loop el tool_result se añade al contexto y el modelo usa esa nueva evidencia, junto con instrucciones y políticas, para decidir la siguiente acción.
Por qué A es la trampa principal: muchos sistemas tradicionales usan decision trees, pero el comportamiento descrito de un agent loop no requiere una ruta preconfigurada para cada atributo.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 105
A customer contacts the agent about a warranty claim on a power drill. Resolving this requires multiple sequential tool calls: get_customer to look up the account, lookup_order to find purchase details, and then either process_refund or escalate_to_human depending on warranty eligibility. You are implementing the agentic loop using the Claude API. What is the primary mechanism your application uses to determine whether to continue the loop or stop?
A. Track the number of tool calls made and exit the loop once a preconfigured maximum is reached.
B. Check the stop_reason field in each API response—the loop continues while it equals tool_use and exits when it changes to end_turn or another terminal value.
C. Manually set the tool_choice parameter to none after the final expected tool call to force Claude to stop requesting tools.
D. Check whether Claude's response contains a text content block; if text is present, the agent has produced its final answer and the loop should exit.

Respuesta correcta: B

Explicación
Por qué es correcta: stop_reason es la señal explícita de la API: tool_use indica que el loop debe ejecutar una tool y continuar; end_turn u otro estado terminal indica que debe finalizar o manejar ese cierre.
Por qué D es la trampa principal: una respuesta puede contener texto y al mismo tiempo solicitar tools; la mera presencia de un bloque de texto no es una condición fiable de terminación.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 106
A customer raises three separate issues during one session: a refund inquiry (turns 1-15), a subscription question (turns 16-30), and a payment-method update (turns 31-45). At turn 48, the customer asks "What happened with my refund?" The conversation is approaching context limits. What strategy best maintains the agent's ability to address all issues throughout the session?
A. Implement sliding-window context that retains the most recent 30 turns.
B. Extract and persist structured issue data such as order IDs, amounts, and statuses into a separate context layer.
C. Rely on MCP tools to re-fetch relevant information on demand when the customer references earlier issues.
D. Summarize earlier turns into a narrative description, preserving full message history only for the active issue.

Respuesta correcta: B

Explicación
Por qué es correcta: una capa de estado estructurado conserva datos esenciales de cada issue aunque sus turnos originales salgan de la ventana de contexto.
Por qué D es la trampa principal: un resumen narrativo ahorra contexto, pero puede perder campos exactos, estados y referencias entre varios asuntos independientes.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 107
Production logs reveal inconsistent error handling: when lookup_order fails, the agent sometimes retries 5+ times even when the order ID does not exist, sometimes escalates immediately for temporary network issues, and sometimes asks users for clarification when the issue is a backend permission error. Investigation shows the MCP tool returns a uniform response such as {isError: true, content: [{type: text, text: "Operation failed"}]}. The agent cannot distinguish between error types. What is the most effective improvement?
A. Enhance error responses with structured metadata: include errorCategory (transient/validation/permission), an isRetryable boolean, and a description of what caused the failure.
B. Implement retry logic with exponential backoff in the MCP server for all errors, returning to the agent only after retries are exhausted.
C. Create an analyze_error MCP tool the agent calls after any failure to determine the error category and recommended action.
D. Add few-shot examples to the system prompt demonstrating how to interpret error-message patterns and select appropriate responses for each.

Respuesta correcta: A

Explicación
Por qué es correcta: el problema raíz es que todos los fallos se ven iguales; categoría, reintento permitido y causa proporcionan las señales necesarias para una política de recuperación consistente.
Por qué C es la trampa principal: una tool analyze_error podría clasificar el fallo, pero añade otra llamada y complejidad para información que debería venir directamente de la tool que conoce la causa.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)

Pregunta 108
During testing, you find that when a customer says "I need a refund for my recent purchase," the agent calls process_refund immediately but populates the required order_id parameter with a plausible-looking fabricated value instead of first calling lookup_order to retrieve the actual order ID. The refund call fails because the fabricated ID does not exist. Which change directly addresses the root cause of the agent fabricating the order_id value?
A. Update the process_refund tool description to explicitly state that order_id must be obtained from a prior lookup_order call and must never be assumed or invented.
B. Pre-parse incoming customer messages to extract any order IDs mentioned, and inject them into conversation context before passing to Claude.
C. Add server-side validation that checks whether order_id exists in your database before executing the refund, returning an error to the agent if not found.
D. Switch tool_choice from auto to any to force the agent to make a tool call on every turn.

Respuesta correcta: A

Explicación
Por qué es correcta: la descripción de process_refund debe expresar la procedencia obligatoria de order_id y prohibir explícitamente inventarlo, guiando al modelo a llamar primero lookup_order.
Por qué C es la trampa principal: la validación server-side es una buena defensa adicional, pero solo detecta el ID inventado después de que el agente ya cometió el error de razonamiento y selección de tools.

Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)
