---
slug: sketchroom
title: Sketchroom
summary: A live planning canvas where teams sketch systems as typed blocks, keep AI suggestions dashed until accepted, and compile the committed plan into a Markdown spec for coding agents.
status: Live
live: https://sketchroom-eight.vercel.app
repo: https://github.com/frontenddevmichael/Sketchroom
metric: TODO
images:
  - src: /work/sketchroom/d.webp
    alt: Sketchroom landing page: 'Draw the plan, before you build it.' above a live Excalidraw canvas with Checkout screen, API Gateway, Orders Ledger and a dashed Idempotency Queue proposal.
  - src: /work/sketchroom/m.webp
    alt: The Sketchroom landing page on a phone, with the headline 'Draw the plan, before you build it.' above the live canvas showing Checkout screen and API Gateway blocks.
---

## The problem

Planning sessions end as a photo of a whiteboard. Remote teams lose the thinking behind the shapes, and AI diagram tools usually start from an empty canvas instead of the plan already on screen. Teams need one shared board where the drawing keeps its meaning, the model's suggestions never silently become part of the plan, and what the team commits can be handed to a coding agent.

## The product

- A live canvas built on Excalidraw, with rooms, roles, invites and presence.
- Typed blocks (service, database, screen, api, queue, external) joined by typed connectors (calls, reads, writes, emits, depends).
- Proposed items stay dashed and are explicitly marked as proposals; accepting turns them solid, dismissing removes them, and neither touches the committed plan until a person decides.
- A deterministic spec compiler that reads only committed blocks and connectors and produces a Markdown pack: agent instructions, the spec, a task list and one file per component. No AI is involved in the export.
- A credit ledger for collaborator actions, with credit packs and a Paystack checkout screen; drawing, presence and spec export do not consume credits.

## My role

Product architect, UI/UX designer and build orchestrator. I defined what Sketchroom is and how the pieces fit, wrote the PRD, architecture, canvas spec and spec-format schema, decomposed the work into phases and directed AI coding agents through them, then reviewed and gated what came back before it shipped.

## Key decisions

**Excalidraw instead of a bespoke engine.** The canvas is Excalidraw 0.18 with our own typed data stored on each element under `customData.sr`. That bought real drawing, selection, undo and binding behaviour on day one, while the room contract stayed ours: a strict Zod schema for block type, relationship, proposal status and presentation, with the compiler deliberately ignoring paint and style so a colour change can never change what an agent is told to build.

**Dashed means proposed.** The AI collaborator is a proposal layer over a canvas that works fully without it. Proposal items carry the id of the run that created them; the compiler filters them out, so a dismissed suggestion leaves no trace in the spec and only an explicit accept moves it into the committed count.

**Compile the plan, do not chat about it.** `packages/spec` is a pure function from canvas elements to a spec, tested with fixture rooms and snapshot output. It resolves connector endpoints through Excalidraw bindings, warns on unnamed blocks, duplicate names and dangling connectors, and orders build tasks data-first so coding agents get a deterministic document instead of a prompt transcript.

**Convex for the backend.** Reactive queries match a shared canvas. Memberships and roles resolve on the server from `rooms` and `roomMembers`, every mutation validates its arguments, element sync is last-writer-wins with tombstones, and the credit ledger is append-only with idempotency keys and a non-negative balance.

## How it was built

A pnpm workspace: an Astro landing site with Lenis smooth scroll and scroll-linked scenes, a React 19 and Vite app for rooms and the dashboard, shared packages for the spec compiler, UI and design tokens, and a Convex backend with Convex Auth. The landing page embeds the real canvas component, seeded with a `checkout-v2` fixture, rather than a video, and drives the scripted Idempotency Queue proposal through `postMessage`; accept and dismiss update the canvas and report their real state back to the page. The backend is covered by Vitest tests against `convex-test` in memory, covering the role matrix, invites, credit idempotency, deletion cascades and element sync, with separate unit tests for the sync core, proposal state machine and spec compiler.

## Outcome

Live at sketchroom-eight.vercel.app. The landing page and its embedded canvas demo are deployed, and the landing was redesigned around the monochrome "draw the plan" system with a hand-drawn workflow road, scroll-linked letter reveals and a footer scene. The room app's server-side roles, invite tokens, element sync, presence and spec panel are in place; the AI service behind real proposals, Paystack checkout and snapshot history are not connected yet, so the landing's proposal is a scripted fixture, the Paystack button is disabled, and undo is still per session. Metric: TODO.

## Links

Live: https://sketchroom-eight.vercel.app
Repo: https://github.com/frontenddevmichael/Sketchroom
