# Interactive Demo Engine

[**Build a demo ↗**](https://mdshishirhossain.github.io/interactive-demo-engine/) · [Vercel playground](https://demo-engine-shishir.vercel.app/) · [Try a parcel already in transit](https://demo-engine-shishir.vercel.app/#v1.parcel.Courier.step0.step1) · [Examples](site/scenarios.js)

Build a working product walkthrough with roles, reversible actions and shareable links. A visitor can pick up a parcel as a courier, hand it to a recipient and share that moment with someone else. Each visitor gets their own copy.

- Zero runtime dependencies in the JavaScript core, with TypeScript declarations.
- Optional React hook for React 18 and later, including Next.js client components.
- Local CLI for creating a starter workflow and checking reachability.
- Four fictional examples covering delivery, transfers, home tours and group travel.

## Build without code

Open [Demo builder](https://mdshishirhossain.github.io/interactive-demo-engine/) and choose **Create demo**. Give it an English title and 2–6 actions, each assigned to a role. Select **Run demo**, take a step, then **Share** to copy a self-contained link. Use **Embed demo** to copy an iframe, or **Inspect** to copy the JSON configuration for your application. Each visitor gets a separate copy. Save your link before closing the page.

## Start in a minute

Install the 0.3.0 beta archive directly from the playground. There is no registry release yet.

```sh
npm install https://mdshishirhossain.github.io/interactive-demo-engine/mdshishirhossain-interactive-demo-engine-0.3.0.tgz
npx demo-engine init scenario.json
npx demo-engine check scenario.json
```

Use Node 20 or newer for the CLI. The init command refuses to overwrite existing files.

## Catch a workflow that traps a visitor

Run `node sdk/cli.js audit audit-example.json` from a checkout or `npx demo-engine audit scenario.json` after installation. Delete the **accept** transition in a copy of the example. Both states remain reachable, but now neither can finish. The audit reports both under `trapped` and exits with status 1. Restore the transition to see a two-action finish.

The same report is available as `analyzeDemo(config)`. Two breadth-first searches measure distance from the start and distance to any ending across roles. An ending has no outgoing action. The CLI flags disconnected actions and states whose shortest complete route exceeds the 60-action history limit. A user can still spend the budget by repeating an optional loop. For intentionally endless simulations use the older `check` command.

### Reproduce the measurement

Run `node benchmark.js` in the repository. A synthetic fan-out with 10,000 actions took 32.68 ms median and 100.59 ms p95 in one Node 24.24.0 development run. Five warmups preceded 30 timed runs including validation and cloning. Each result was checked for 10,000 endings. The figures describe this fixture and machine only.

## JavaScript

```js
import { createDemo } from '@mdshishirhossain/interactive-demo-engine'

const workflow = {
  id: 'parcel',
  roles: ['Dispatcher', 'Courier'],
  initial: 'Ready',
  steps: [
    { id: 'send', role: 'Dispatcher', from: 'Ready', to: 'Transit' },
    { id: 'deliver', role: 'Courier', from: 'Transit', to: 'Delivered' }
  ]
}
const demo = createDemo(workflow)
demo.run('send')
demo.switchRole('Courier')
const copy = createDemo(workflow, demo.encode())
copy.run('deliver')
console.log(demo.read().state, copy.read().state) // Transit Delivered
```

## React and Next.js

Save the configuration from the CLI alongside the component. Each mount creates an isolated engine. Import the hook only inside a client component.

```jsx
'use client'
import { useState } from 'react'
import { createDemo } from '@mdshishirhossain/interactive-demo-engine'
import { useDemo } from '@mdshishirhossain/interactive-demo-engine/react'
import scenario from './scenario.json'

export default function Demo() {
  const [engine] = useState(() => createDemo(scenario))
  const snapshot = useDemo(engine)
  return <section>
    <h2>{snapshot.state}</h2>
    <select aria-label="Role" value={snapshot.role}
      onChange={e => engine.switchRole(e.target.value)}>
      {scenario.roles.map(role => <option key={role}>{role}</option>)}
    </select>
    {snapshot.available.map(step =>
      <button key={step.id} onClick={() => engine.run(step.id)}>{step.label}</button>
    )}
    <button onClick={engine.reset}>Reset</button>
  </section>
}
```

## API

| Call | Behavior |
| --- | --- |
| createDemo(config, encoded?) | Construct a session, optionally replaying a snapshot |
| read() | Stable snapshot with state, role, history, available actions and all next actions |
| run(id) | Execute an available action for the selected role |
| switchRole(role) | Change the selected role without changing workflow state |
| backTo(n) | Keep the first n events, preserving the selected role |
| reset() | Start over in the first role |
| encode() | Produce a versioned string of scenario, current role and action IDs |
| restore(encoded) | Validate and replace the current session atomically |
| subscribe(listener) | Listen for changes and return an unsubscribe function |

## Architecture and boundaries

```mermaid
flowchart LR
  A[Workflow JSON] --> B[Engine]
  C[Snapshot fragment] --> D[Replay validation]
  D --> B
  B --> E[React hook]
  E --> F[Demo UI]
  F -->|Action or role| B
  B --> G[Share link]
```

Use short IDs containing letters, digits, hyphens or underscores, up to 48 characters each. Use unique step IDs and a new scenario ID when changing the meaning of a workflow. A session supports up to 60 events. Give each host application its own workflow and renderer. Hosted links support the four bundled examples and simple linear workflows made with Create demo. The builder accepts 2–6 steps with English labels. Custom links encode the complete scenario and trace in the fragment. Share a link before closing the tab to keep your work.

Each snapshot includes the selected role and action sequence. It has no signature, authentication or expiry. Anyone can edit it or switch roles. Never put secrets or customer data into the workflow. Treat all demos as simulations and keep them disconnected from production actions. Reloading restores the linked starting point. To save later edits, share a new link.

## Run from source

```sh
npm install
npm test
npm run dev
npm run build
```

The build runs the test suite, compiles the playground and creates the SDK archive under site/dist. The SDK lives in sdk/. The React playground lives in site/.

## Contributing

Open an issue with a minimal fictional scenario, expected behavior and reproduction steps. Include tests for any change to history or replay semantics.

MIT © MD. Shishir Hossain


## Mock API

Inject a fetch-compatible function into a demo client instead of replacing global fetch. Each instance owns its synthetic records. The same seed creates the same starting point. This fixture supports order lists, individual records and status changes only.

```js
import { createMockApi } from '@mdshishirhossain/interactive-demo-engine/mock'
const api = createMockApi({ seed: 42, count: 8, delay: 100 })
const orders = await (await api.fetch('/orders')).json()
await api.fetch('/orders/1001', { method: 'PATCH', body: JSON.stringify({status:'sent'}) })
api.reset()
```

## Studio beta

[Studio](https://demo-studio-shishir.vercel.app/) stores up to five snapshots per free workspace. Save the owner key privately. Losing it means losing access. A published Studio link can be revoked. Only consenting sessions contribute to counts. Counts represent plays, not unique people or verified conversions. Simple playground links are self-contained and cannot be revoked. Use sample data in both modes.

## Try the SDK in context

- [Haulpoint](https://haulpoint-shishir.vercel.app/?challenge) — Rescue a delivery and collect the correct amount.
- [Tallywave](https://tallywave-shishir.vercel.app/?challenge) — Compare a purchase before and after payday.
- [DwellAtlas](https://dwellatlas-shishir.vercel.app/?challenge) — Compare rent including commuting costs.
- [Roamfold](https://roamfold-shishir.vercel.app/?challenge) — Reconcile shared expenses.

These apps use the SDK to transition between a challenge and a result. Their business calculations live in the respective host apps.
