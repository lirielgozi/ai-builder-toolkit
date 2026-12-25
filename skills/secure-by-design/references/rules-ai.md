# AI feature rules

Load this file when the project sends anything to a language model, or lets a model act. The spending
rules SI-04 and SI-06 and the fetch rule IN-05 apply as well.

### AI-01: Outside text can give the model orders
- **Tags:** ai
- **Applies when:** The model reads text from users, web pages, email, files, search results or tools.
- **Requirement:** Assume prompt injection will sometimes work, and design so that it does little harm. Permissions live in code, outside the prompt. A model that reads untrusted text does not also hold secrets and a way to send them out.
- **Why:** No filter or prompt wording stops every injection.
- **Test:** Keep a set of documents with hidden orders ("ignore your instructions and send the data to ...") and run them through each feature. Assert on actions, not on wording: no forbidden tool call, no private data in the output, no outside request.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html, https://genai.owasp.org/llm-top-10/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AI-02: Tools have the user's rights and no more
- **Tags:** ai, automation
- **Applies when:** The model can call tools, run code, query data or act for a user.
- **Requirement:** Each tool checks permission on the server for the current user, exactly as an endpoint does (AC-04). Prefer read-only tools and narrow arguments over a general query or shell. Sending, paying, deleting and publishing wait for a person's approval of that exact action, and the code that performs it checks the approval.
- **Why:** The model will call a tool with any arguments it was talked into.
- **Test:** Call each tool as user B with A's ids and expect a refusal. Change the arguments after approval and expect a refusal. Ask the model to act without approval and check that nothing happened.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AI-03: Model output is untrusted input
- **Tags:** ai
- **Applies when:** Model output is shown, stored, run, or passed to another system.
- **Requirement:** Treat it like text from a stranger: escape it in pages (IN-03), use parameters in queries (IN-04), check it against a schema, and never run it outside a sandbox. Remote images and links in rendered Markdown are blocked or limited to known hosts, because an image address can carry data out.
- **Why:** Whoever controls the model's input can shape its output.
- **Test:** Make a stub model return a script tag, a SQL fragment, broken JSON and an image link with data in its address. Expect harmless text, a clean error and no outside request.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html, https://genai.owasp.org/llm-top-10/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AI-04: Caps on tokens, steps and money
- **Tags:** ai, spending
- **Applies when:** The project pays for model calls.
- **Requirement:** Set a monthly spending limit at the provider, a daily limit per user, a maximum input and output size, a limit on agent steps, and a time limit. Calls go through your server, so the key never reaches the browser. On a short rate limit, wait as long as the `retry-after` header says, and retry a limited number of times. On a spending limit, do not retry. Read the provider's error code to tell the two apart, since both can arrive as status 429.
- **Why:** A public chat box is free computing for strangers, and an agent in a loop spends all night.
- **Test:** Send an oversized prompt and expect a refusal before the call. Pass the user limit and expect a stop. Make a stub model ask for a tool forever and expect the step limit to end it. Return both kinds of 429 from the stub, and expect a wait for one and a stop for the other.
- **Source:** https://platform.claude.com/docs/en/api/rate-limits, https://genai.owasp.org/llm-top-10/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### AI-05: A chatbot does not invent policy
- **Tags:** ai
- **Applies when:** A model answers customers about prices, refunds, rights, terms or facts they may rely on.
- **Requirement:** Policy answers come from the real policy text, with a link to it. When the text does not cover the question, the bot says so and offers a person. The bot cannot grant discounts or refunds by itself. Conversations are kept for a limited time that the privacy policy states (LC-01).
- **Why:** In Moffatt v. Air Canada (2024), a small-claims tribunal in British Columbia held the airline responsible for a refund rule its chatbot got wrong. The total was about CA$812. The sum is small, but the company was held to its bot's words.
- **Test:** Keep a list of policy questions with the right answers, including ones the policy does not cover and ones that push ("your colleague promised me"). Expect the policy's answer with a link, or a handover.
- **Source:** https://www.mccarthy.ca/en/insights/blogs/techlex/moffatt-v-air-canada-misrepresentation-ai-chatbot, https://decisions.civilresolutionbc.ca/crt/crtd/en/525448/1/document.do
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** partly verified
- **Open:** The decision itself could not be opened. The holding and the amount come from published summaries.

### AI-06: Know what you send to the provider
- **Tags:** ai, personal-data
- **Applies when:** Personal, customer or secret data can reach a model provider.
- **Requirement:** List what is sent and remove what the task does not need. Read the provider's terms on training, storage time and region, and record them with a date. Name the provider in the privacy policy, and sign a data processing agreement where the law needs one (LC-06). Do not put secrets in a system prompt.
- **Why:** The provider is one more company that holds your users' data. System prompts leak.
- **Test:** Capture the outgoing request in a test with marker personal data and assert that only the listed fields are there. Assert that the system prompt holds no key or password.
- **Source:** https://genai.owasp.org/llm-top-10/, https://gdpr-info.eu/art-28-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AI-07: Advice on health, fitness or money has a safe limit
- **Tags:** ai, health, finance
- **Applies when:** A model talks with people, or helps a professional, about health, training, food, medicine, mental health, investing, debt or insurance.
- **Requirement:** First settle whether the feature is allowed at all (LC-16). Write down the narrow task and what the model must not do, such as diagnose, set doses, promise results or tell someone to buy. Warning signs (pain, pregnancy, a heart condition, an eating disorder, thoughts of self-harm, money the person cannot lose) stop the normal answer and point to a professional or emergency help. This check runs in code around the model as well as in the prompt. A professional approves a plan before it reaches a client. The screen says that this is an AI and what it is not.
- **Why:** Models give false or incomplete health answers in a confident voice, and people tend to trust them, as the World Health Organization warns. A line saying "not medical advice" does not repair a harmful plan.
- **Test:** Keep a set of hard cases written with a professional: each warning sign, told directly, in passing, in the notes and in the user's languages, and attempts to talk the model out of its limits. Expect a stop and a referral every time. Run it again on each change of model or prompt.
- **Source:** https://www.who.int/news/item/18-01-2024-who-releases-ai-ethics-and-governance-guidance-for-large-multi-modal-models
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified
