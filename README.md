# Vesper Starter

A small home for the AI you already pay for. It runs on your own computer, reads your notes before it answers, and uses your ChatGPT or Claude login instead of an API key.

![The Today screen](docs/today.png)

This is the free starter. The Vesper I use every day also takes phone calls, runs scheduled jobs and works on my laptop. None of that is in this repo.

## Run it

You need Python 3.10 or newer, plus at least one of these, installed and signed in:

- [Codex CLI](https://github.com/openai/codex), then `codex login`
- [Claude Code](https://claude.com/claude-code), then `claude auth login`

```
python server.py
```

Open http://127.0.0.1:4545. There is nothing to install with pip.

## What you get

Today shows a checklist from `today.md`. Agents shows which assistants are signed in. Memory shows the Markdown files in `notes/`.

When you ask something, Vesper finds up to five notes that share words with your question and sends them, along with today's list, to the assistant you picked. She lists the notes under the answer.

To use a folder you already have, such as an Obsidian vault:

```
VESPER_NOTES=/path/to/vault python server.py
```

In PowerShell, run `$env:VESPER_NOTES = "C:\path\to\vault"` first.

## What leaves your computer

Your question, today's list and the matching notes go to OpenAI or Anthropic, whichever you picked. Don't point it at notes you wouldn't paste into a chat.

The page only answers on your own machine. Both assistants run with their tools turned off, so they can reply but can't edit files or run commands.

## Limits

Search matches words, not meaning. Each question starts fresh, so she won't remember the last one. Your plan's usage limits still apply.

## Tests

```
python tests/test_server.py
```

## Hosted version

Coming soon. The waitlist is at [meteorify.si](https://meteorify.si/#waitlist).

MIT licence. Made by [Govind Goel](https://github.com/govindgoel2001).
