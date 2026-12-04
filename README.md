# Corbu's Garden

A Windows 98 "Build-a-Bot Wizard". Corbu, a long brown tabby cat, walks into a garden and meets
Socrates (Plato, *Phaedrus*), Confucius (*The Analects*), the Creature (Shelley, *Frankenstein*) or the Wanderer.
You pick what they carry from the book, how they look things up, and what happens when they meet,
then go for a walk: replies play out in the garden as speech bubbles.

Spun off from the Build-a-Bot activity (Activity D) of ENG 298AI. It is now standalone: no Reset, no class submission.

![screenshot](shot.png)

## Run it

```sh
pnpm install
cp .env.example .env.local   # add OPENROUTER_API_KEY (or ANTHROPIC_API_KEY)
pnpm dev                     # http://localhost:3000
```

"Listens for your meaning" (semantic search) needs an OpenRouter key for embeddings.

## Where things are

- `app/_garden/`: the wizard (`BotPage.jsx`), the chat window (`CorbuChat.jsx`), the pixel garden and sprites (`Garden.jsx`), the Win98 styles
- `app/api/poetry-gem/chat/route.ts`: the chat route (context packs, BM25/semantic retrieval, agentic search tool)
- `lib/poetry-gem/`: pack loading, search, embeddings, Claude client
- `content/_poetry-gem/`: reading packs, poem prompts, precomputed vectors

The Analects pack is Annping Chin's translation (Penguin Classics, 2014), which is under copyright. Keep this repo private.
