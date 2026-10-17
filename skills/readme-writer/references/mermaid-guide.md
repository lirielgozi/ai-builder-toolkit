# Mermaid guide for READMEs

GitHub renders ` ```mermaid ` blocks as diagrams, in the reader's light or dark theme. The
diagram stays as text in the repo, so it is reviewed in pull requests and kept current like code.
This guide covers the lessons that make diagrams readable on GitHub, a palette that works in both
themes, three example diagrams, and how to turn real infrastructure and workflow files into a
diagram.

## Contents

1. [Lessons, with bad and good examples](#lessons-with-bad-and-good-examples)
2. [A palette for both themes](#a-palette-for-both-themes)
3. [Example: build flow](#example-build-flow)
4. [Example: architecture](#example-architecture)
5. [Example: CI/CD pipeline](#example-cicd-pipeline)
6. [Reading the code into a diagram](#reading-the-code-into-a-diagram)
7. [Checklist](#checklist)

## Lessons, with bad and good examples

### 1. Keep the natural width near the column width

GitHub draws the diagram at its natural size and scales it down to fit the column: about 830 px
on a repository's home page, about 1000 px when the README file is opened on its own. Text
shrinks by the same factor. A 2200 px wide diagram in an 830 px column has 6 px text: present,
but unreadable. `render_check.py` reports each diagram's natural width and effective text size,
and fails below 11 px.

Bad: a long left-to-right chain.

```mermaid
flowchart LR
    a["Merge to main"] --> b["Install"] --> c["Lint"] --> d["Unit tests"] --> e["Build"] --> f["Upload"] --> g["Invalidate cache"] --> h["Smoke test"]
```

Good: top-to-bottom, or short rows of about four nodes, or stages grouped into subgraphs (see
[the pipeline example](#example-cicd-pipeline)).

```mermaid
flowchart TB
    a["Merge to main"] --> b["Install · lint · unit tests"]
    b --> c["Build"] --> d["Upload · invalidate cache"]
    d --> e["Smoke test"]
```

Merging steps that always run together ("Install · lint · unit tests") is often the best fix: the
reader wants the shape, not every step.

### 2. A subgraph's direction is ignored when its nodes link outside it

Mermaid's rule: if any node inside a subgraph has a link to a node outside it, the subgraph's
`direction` is dropped and it inherits the parent's direction. The fix is to link the subgraphs
themselves.

Bad: `direction TB` is ignored because `t1` and `build` link across the boundary.

```mermaid
flowchart LR
    subgraph test["Test"]
        direction TB
        t1["Unit"] --> t2["E2E"]
    end
    subgraph ship["Ship"]
        direction TB
        build["Build"] --> up["Upload"]
    end
    t2 --> build
```

Good: link subgraph to subgraph; each keeps its own direction.

```mermaid
flowchart LR
    subgraph test["1 · Test"]
        direction TB
        t1["Unit"] --> t2["E2E"]
    end
    subgraph ship["2 · Ship"]
        direction TB
        build["Build"] --> up["Upload"]
    end
    test --> ship
```

### 3. Keep subgraph titles short, and keep edges off them

The title sits in the subgraph's top band and does not wrap well. A long title spills over the
first row of nodes. Two to four words: "AWS · eu-west-1", "1 · Test the build". Put the detail
in the prose or the table.

Edges are the other hazard. In a `TB` diagram, an edge from a node above a subgraph to a node
inside it enters through the top band, often straight through the title.

Bad: the visitor and the pipeline sit above the subgraph, and three edges cross its title.

```mermaid
flowchart TB
    user(["Visitor's browser"])
    subgraph cloud["Cloud · one region"]
        dns["DNS zone"]
        cdn["CDN<br/>TLS · firewall"]
        bucket[("Bucket<br/>dist/ · private")]
    end
    pay["Payment provider<br/>checkout · accounts"]
    ci["CI pipeline<br/>deploy role · no stored keys"]

    user -- "1 · DNS" --> dns
    user -- "2 · pages" --> cdn
    user -- "3 · pay" --> pay
    cdn -- "reads" --> bucket
    ci -- "upload dist/" --> bucket
    ci -- "clear cache" --> cdn
```

Good: `LR` with the outside actors on the left, so edges enter through the side of the
subgraph. Declaring the pipeline and its edges first puts it above the visitor, so their edges
do not run through each other.

```mermaid
flowchart LR
    ci["CI pipeline<br/>deploy role · no stored keys"]
    user(["Visitor's browser"])
    subgraph cloud["Cloud · one region"]
        dns["DNS zone"]
        cdn["CDN<br/>TLS · firewall"]
        bucket[("Bucket<br/>dist/ · private")]
    end
    pay["Payment provider<br/>checkout · accounts"]

    ci -- "upload dist/" --> bucket
    ci -- "clear cache" --> cdn
    user -- "1 · DNS" --> dns
    user -- "2 · pages" --> cdn
    user -- "3 · pay" --> pay
    cdn -- "reads" --> bucket
```

Another fix that keeps `TB`: keep the entry node outside and link it to the subgraph itself
(`lb --> private`). The arrow then stops at the border above the title; the
[architecture example](#example-architecture) does this.

Mermaid follows the declaration order only roughly, so look at the diagram crop after each
change. Giving the title more margin through Mermaid's config does not help: the edges still
cross the band. If nothing else works, split the diagram.

### 4. Colour with classDef: pale fill, mid-tone stroke, dark text

GitHub uses Mermaid's `default` theme in light mode and `dark` in dark mode. The dark theme
makes node text light. A pale custom fill with light text is unreadable, so every classDef sets
the text colour explicitly:

```text
classDef store fill:#D9FBF5,stroke:#14B8A6,color:#1B1530
```

Pale fill, a mid-tone stroke of the same hue, near-black text: readable on white and on
GitHub's dark background. Leave subgraphs unstyled; the theme's own cluster colours read well in
both modes.

The trade-off: in dark mode the pale nodes are brighter than everything around them. They stay
readable, which is why this is the default, but open the dark crop of every diagram
(`readme-dark-diagram-N.png`) and adjust what looks out of place. Colour only the nodes whose
colour means something and leave the rest on the theme's defaults, drop a class that glares,
and check that no stroke or edge label has vanished against the dark background.

### 5. Quote labels, and break lines with `<br/>`

Parentheses, colons, slashes, `#`, `&` and quotes inside an unquoted label break the parser.
Quote every label; it costs nothing.

```text
Bad:   cdn[CloudFront (HTTPS): edge cache]
Good:  cdn["CloudFront<br/>HTTPS · edge cache"]
```

Inside a quoted label, write a double quote as `#quot;`. Use `<br/>` for a second line; keep
the first line a short title and the second a few details separated by " · ".

### 6. Words and letters that trip the parser

- A node id of `end` (lowercase) ends a subgraph early. Use `done`, `finish` or `End`.
- A node id that starts with `o` or `x` straight after a link is read as a circle or cross
  edge: `dev---ops` links `dev` to a node called `ps`. Put a space before it (`dev--- ops`) or
  capitalise it (`dev---Ops`).
- Keep ids plain: letters, digits, underscores.

### 7. No click handlers, no icon fonts

GitHub renders Mermaid in a locked-down frame: `click` callbacks and links do nothing, and
`fa:fa-...` icons need a font GitHub does not load, so they show as text. Use words.

### 8. Shapes and edge labels carry meaning; use them consistently

| Shape | Syntax | Use it for |
|---|---|---|
| Rectangle | `id["..."]` | Services, steps, components |
| Stadium | `id(["..."])` | People and start/end points: "Visitor", "Merge to main" |
| Cylinder | `id[("...")]` | Storage: databases, buckets, volumes, build output |
| Hexagon | `id{{"..."}}` | A tool or process that transforms: a build script, a compiler |
| Diamond | `id{"..."}` | A real decision (use sparingly) |

Number the edge labels when the order matters: `visitor -- "1 · DNS" --> dns`. Label failure
paths plainly: `tests -- fail --> stop`.

### 9. The headline diagram shows every real path, and marks what is planned

The first diagram is the one a 30-second reader believes. If it simplifies away a real
difference, a correction in a collapsed block further down never reaches them. When environments
are deployed differently (one by a pipeline, the other by a script run by hand; one over SSH,
the other through a remote-command agent), draw both paths:

```mermaid
flowchart LR
    image[("Registry<br/>an image per merge")]

    subgraph stage["Staging"]
        s_deploy["CI job<br/>playbook over SSH"] --> s_host["Staging server"]
    end
    subgraph prod["Production"]
        p_deploy["release.sh<br/>by hand · remote command"] --> p_host["Production server"]
    end

    image -- "every merge" --> s_deploy
    image -- "chosen tag" --> p_deploy

    classDef data fill:#D9FBF5,stroke:#14B8A6,color:#1B1530
    classDef ext fill:#EDE7FF,stroke:#7C4DFF,color:#1B1530
    classDef run fill:#E0F0FF,stroke:#2F80ED,color:#1B1530
    class image data
    class s_deploy,p_deploy ext
    class s_host,p_host run
```

Read the deploy scripts and runbooks as well as the infrastructure code: the path a team really
uses is often a script, not the pipeline the docs describe. When two documents disagree about
the path, the README says so (a Known gaps item, or an alert).

Parts that are planned or not built yet look different and say so: the grey `later` class with
a dashed border (see [the palette](#a-palette-for-both-themes)), dashed edges (`-.->`), and
"planned" in the label or the subgraph title. When a diagram mixes built and planned parts, add
a one-line legend under it.

### 10. One diagram per question

A single diagram of the source, the build, the tests, the deploy and the runtime is tall and
hard to follow. Split it by the question each part answers: how it is built, where it runs, how
a change goes live. Each stays small enough to read without scrolling. About 12 to 15 nodes is a
sensible ceiling, and `render_check.py` warns when a diagram is taller than 1400 px.

## A palette for both themes

One palette across all the README's diagrams, so colours mean the same thing everywhere. These
fills were checked in GitHub's light and dark themes. If the project has brand colours, keep this
pattern (pale fill, mid-tone stroke of the same hue, `color:#1B1530`) and swap the hues, then
look at the dark crops again.

| Class | Hue | Use it for |
|---|---|---|
| `entry` | pink | Entry points, the edge, failure paths |
| `data` | teal | Storage, outputs, tests |
| `src` | yellow | Sources, monitoring |
| `ext` | purple | External services, pipeline steps |
| `run` | blue | Compute |
| `later` | grey, dashed | Planned, optional, or not built yet |

```text
classDef entry fill:#FFE0EC,stroke:#FF4F8B,color:#1B1530
classDef data fill:#D9FBF5,stroke:#14B8A6,color:#1B1530
classDef src fill:#FFF4CC,stroke:#C9A400,color:#1B1530
classDef ext fill:#EDE7FF,stroke:#7C4DFF,color:#1B1530
classDef run fill:#E0F0FF,stroke:#2F80ED,color:#1B1530
classDef later fill:#EEF0F3,stroke:#8A94A6,color:#1B1530,stroke-dasharray:5 4
```

Apply with `class id1,id2 data`. Three or four classes per diagram is plenty. Mermaid comments
(`%% ...`) go on their own line; a comment at the end of a statement can break the parse.

## Example: build flow

Sources on the left, the tool in the middle, the output on the right. Taken from the build
script's inputs and output folder.

```mermaid
flowchart LR
    data["data/site.json<br/>products · prices · settings"]
    tpl["templates/<br/>page shell · partials"]
    pages["pages/<br/>home · docs · legal"]
    assets["assets/<br/>css · js · images"]
    build{{"build.py"}}
    dist[("dist/<br/>what gets hosted")]

    data --> build
    tpl --> build
    pages --> build
    assets --> build
    build --> dist

    classDef src fill:#FFF4CC,stroke:#C9A400,color:#1B1530
    classDef tool fill:#FFE0EC,stroke:#FF4F8B,color:#1B1530
    classDef out fill:#D9FBF5,stroke:#14B8A6,color:#1B1530
    class data,tpl,pages,assets src
    class build tool
    class dist out
```

Four sources stacked vertically in an `LR` diagram keep it narrow: the width is three columns.

## Example: architecture

Top to bottom: the reader at the top, then the public entry points and external services, then
a subgraph for the private network. The load balancer links to the subgraph itself, so its
arrow stops at the border instead of crossing the title (lesson 3), and the subgraph keeps its
own layout (lesson 2). Every node is a resource or service found in the code. This one is a
generic container app; yours names the real pieces.

```mermaid
flowchart TB
    user(["User's browser"])
    pay["Payment provider<br/>checkout · webhooks"]
    cdn["CDN<br/>HTTPS · static assets"]
    lb["Load balancer"]

    subgraph private["Private network"]
        app["App containers<br/>2 to 6 tasks"]
        worker["Worker<br/>emails · exports"]
        db[("Postgres<br/>primary + replica")]
        queue[("Queue")]
        cache[("Cache<br/>planned")]
    end

    user -- "1 · page" --> cdn
    user -- "2 · API" --> lb
    lb --> private
    app --> db
    app --> queue --> worker
    worker --> db
    app -.-> cache
    user -- "3 · pay" --> pay
    pay -- "webhook" --> lb

    classDef entry fill:#FFE0EC,stroke:#FF4F8B,color:#1B1530
    classDef run fill:#E0F0FF,stroke:#2F80ED,color:#1B1530
    classDef data fill:#D9FBF5,stroke:#14B8A6,color:#1B1530
    classDef ext fill:#EDE7FF,stroke:#7C4DFF,color:#1B1530
    classDef later fill:#EEF0F3,stroke:#8A94A6,color:#1B1530,stroke-dasharray:5 4
    class cdn,lb entry
    class app,worker run
    class db,queue data
    class user,pay ext
    class cache later
```

Under it, a "Piece | What it does" table lists every piece, including the ones not drawn
(certificates, secrets store, alarms, backups), and a one-line legend when planned parts are
drawn: "Grey, dashed: planned, not built yet."

## Example: CI/CD pipeline

Stages as numbered subgraphs, each `direction TB`, joined subgraph to subgraph so the directions
hold (lesson 2). Read from the workflow file: triggers, jobs, `needs:` and gates.

```mermaid
flowchart LR
    subgraph check["1 · Check"]
        direction TB
        push(["Push or pull request"]) --> lint["Lint · type check"]
        lint --> unit["Unit tests"]
    end
    subgraph ship["2 · Ship (main only)"]
        direction TB
        build["Build image"] --> login["Sign in to the cloud<br/>OIDC · no stored keys"]
        login --> deploy["Deploy"]
    end
    subgraph verify["3 · Verify"]
        direction TB
        smoke["Smoke tests<br/>on the live site"]
    end
    check -- "all green" --> ship --> verify

    classDef step fill:#EDE7FF,stroke:#7C4DFF,color:#1B1530
    classDef test fill:#D9FBF5,stroke:#14B8A6,color:#1B1530
    class lint,build,login,deploy step
    class unit,smoke test
```

## Reading the code into a diagram

Draw what the code creates and how requests or data move between the pieces. Leave out the
plumbing (IAM policies, security groups, log groups) unless it is the point; mention it in the
table instead. Never run `apply`, `deploy` or anything that changes real infrastructure to learn
the shape; reading the files is enough.

### Terraform and OpenTofu

- List what exists: `grep -rhoE '^(resource|module|data) "[^"]+"( "[^"]+")?' --include='*.tf' .`
  Group by file or module; a module is often one subgraph.
- `resource` blocks are the nodes. `data` blocks are things that already exist elsewhere: draw
  them as external, or leave them out.
- Edges come from references: `origin { domain_name = aws_s3_bucket.site.bucket_regional_domain_name }`
  means the CDN reads from the bucket.
- `count` or `for_each` on a feature flag (`var.enable_x ? 1 : 0`) means optional: draw it with
  the grey `later` class or note it in the table.
- `lifecycle { ignore_changes = [...] }` means later edits to those attributes are not applied.
  Not a diagram matter, but a classic gotcha: put it in the README's Known gaps.
- `provider` blocks and their `region` or `alias` give the regions; a second region is its own
  subgraph.
- `backend` blocks say where state lives; describe it in prose, without bucket names or account
  IDs in a public repo.
- `outputs.tf` shows what other systems consume (CI variables, DNS records to set elsewhere).

### CDK, Pulumi, serverless and SAM

- CDK and Pulumi: constructs created in code (`new s3.Bucket(`, `new aws.s3.Bucket(`,
  `new Function(`); each stack is a subgraph; grants (`bucket.grantRead(fn)`) are edges.
- `serverless.yml` and SAM templates: functions are nodes; their `events` (http, schedule,
  queue, bucket) are the incoming edges; resources at the bottom are the stores.

### Docker Compose

- Each service is a node; `image` or `build` says what it is.
- `ports` on a service: an edge from the user ("localhost:8080").
- `depends_on`, and connection strings in `environment` (`DATABASE_URL=postgres://db:5432/app`):
  edges between services.
- Named `volumes`: cylinders. `profiles`: optional services (grey).

### Kubernetes and Helm

- Ingress → Service → Deployment or StatefulSet → PersistentVolumeClaim is the usual spine.
- CronJobs and Jobs are their own nodes. ConfigMaps and Secrets belong in the table, not the
  diagram.
- Group by namespace when there is more than one.
- For Helm charts, read `values.yaml` for what is enabled by default and `templates/` for what
  each value creates.

### CI/CD workflow files

- GitHub Actions: `on:` gives the trigger (the first stadium node). Each job is a node or a
  subgraph of its steps; `needs:` gives the edges; `if:` conditions become edge labels ("main
  only"); `environment:` with required reviewers is an approval gate; a `matrix` is one node with
  "× 3" in its label.
- `permissions: id-token: write` with a cloud login action means OIDC: the pipeline gets
  short-lived credentials and stores no cloud keys. Worth stating in the README.
- Reusable workflows (`uses: ./.github/workflows/x.yml`) are a subgraph or a single node linking
  to that file.
- Jenkinsfile: `stage(...)` blocks in order; `when` conditions are edge labels.
- GitLab CI: `stages:` give the columns; `needs:` overrides the order; `rules:` are conditions.

## Checklist

- Every node is something real in the repo, named the way the code names it.
- The headline diagram shows every real path; planned parts are grey, dashed and labelled.
- One diagram per question; no edge runs through a subgraph title.
- `render_check.py` reports text at 11 px or more for every diagram (13 px or more is
  comfortable).
- Labels quoted, `<br/>` for line breaks, no `end` ids, no click handlers or icons.
- Each classDef sets `color:#1B1530`; the same colours mean the same thing in every diagram.
- You have opened the light and the dark crop of every diagram, and nothing looks out of place.
