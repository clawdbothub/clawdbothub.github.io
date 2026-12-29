# Agent permission planner

Tick what a personal AI agent may access, and see what could go wrong before you connect it.

**Use it: https://clawdbothub.github.io**

- Covers files, shell, mail, browser, money and messaging
- Finds combinations that are dangerous together, such as private data, text from strangers and a way to send data out
- Shows how safeguards change each risk
- Writes a checklist for your choices, ready to copy

## How the rating works

The rules are in `core.js`. The overall rating is the highest single risk. A safeguard lowers a risk by one level at most and never removes it.

## Limits

This covers common risks with fixed rules written for this project. It is not a security audit, it does not follow a published scoring standard, and a low rating does not mean that a setup is safe.

Independent project, unaffiliated with any agent product.

## Develop

```sh
npm test        # needs Node 20 or later
npm start       # http://localhost:8000
```

There is no build step and there are no dependencies.

## License

MIT
