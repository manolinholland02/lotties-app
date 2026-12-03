# Lotties

[![CI](https://github.com/manolinholland02/lotties-app/actions/workflows/ci.yml/badge.svg)](https://github.com/manolinholland02/lotties-app/actions/workflows/ci.yml)

Lotties is a cycle-tracking app for Lotties (Underwear Innovations B.V.), built with Expo and React Native
for Inholland's ADD minor. The app's texts are in Dutch; the code and the documentation are in English.

The MVP is the consent-first onboarding, the Home screen with estimates, and withdrawing consent
([Decision 1](docs/development-process.md#decision-1-mvp-scope)). It is built one issue at a time: see the
[MVP milestone](https://github.com/manolinholland02/lotties-app/milestone/1).

The app calculates its estimates with the calendar method. They are not medical advice and not
contraception ([Decision 3](docs/development-process.md#decision-3-estimates)).

## Run it on your phone

You need [Node.js](https://nodejs.org) 24, and the [Expo Go](https://expo.dev/go) app on a phone that is on
the same Wi-Fi as your computer.

```bash
git clone https://github.com/manolinholland02/lotties-app.git
cd lotties-app
npm ci
npx expo start
```

Then scan the QR code that appears: with the Camera app on an iPhone, or in Expo Go on Android.

## Checks

```bash
npm run lint         # ESLint with the Expo config
npm run typecheck    # generates the route types, then runs TypeScript
npm test             # Jest and React Native Testing Library
```

[CI](.github/workflows/ci.yml) runs the same three checks on every pull request and every push to `main`.

## How a change reaches `main`

1. Every change starts from an issue with acceptance criteria.
2. A plan is posted on the issue, and the work starts once Manol approves it.
3. The work happens on a branch named `feature/<issue>-<short-name>` or `bugfix/<issue>-<short-name>`.
4. The pull request gets a title in the Conventional Commits format and the
   [pull request template](.github/pull_request_template.md)'s checklist.
5. CI must pass, and Manol reviews the change and tries app changes on a phone.
6. The pull request is squash-merged, which closes the issue.

The code is written with Claude Code, following [AGENTS.md](AGENTS.md); Manol reviews and merges every
pull request ([Decision 19](docs/development-process.md#decision-19-ai-agent)). The full process is in
[docs/development-process.md](docs/development-process.md#how-we-work).

## Documentation

- [docs/development-process.md](docs/development-process.md): how we work, the decisions behind the app, and
  the feedback received
- [docs/requirements.md](docs/requirements.md): what the client asked for
- [docs/api-contract.md](docs/api-contract.md): the data the app exchanges with its backend
- [AGENTS.md](AGENTS.md): the rules for the coding agent, including the folder layout
- [Figma design](https://www.figma.com/design/S4MGs55TP5ueydPZy7Aa4D/-LOCAL--Underwear-Innovations-B.V.)

## Credits

- Started from the course's CI/CD starter, [ahrnuld/cicd-starter](https://github.com/ahrnuld/cicd-starter).
- Fonts: [Roboto](https://fonts.google.com/specimen/Roboto) by Christian Robertson, ParaType and Font Bureau, and
  [Open Sans](https://fonts.google.com/specimen/Open+Sans) by Steve Matteson, both under the
  [SIL Open Font License 1.1](https://openfontlicense.org). The app loads them through
  [@expo-google-fonts](https://github.com/expo/google-fonts).
- Icons: [Tabler Icons](https://tabler.io/icons) by Paweł Kuna, under the
  [MIT License](https://github.com/tabler/tabler-icons/blob/main/LICENSE). The licence text is also at the
  top of `src/components/iconPaths.ts`, where the icons' paths are.
