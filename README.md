# Ilytica · interactive demo

A click-through prototype of Ilytica's at-home blood testing service for serial biomarker monitoring in neuro clinical trials. There's no backend and no sign-up: everything runs in the browser, and all patients, clinicians and values are synthetic.

## What's inside

Use the switcher at the top to move between three apps. They share one live state:

- **Patient (Margaret):** setup, Face ID / passcode sign-in, a simple or detailed view, reminders and an escalation phone call, and an overdue "live instruction" mode. The guided test has 5 steps (live camera with overlays, hold-to-fill, keyed cartridge). Ilytica Assist does camera-guided troubleshooting. Errors are specific, an offline save is shown, and results are physician-reviewed.
- **Caretaker (Sarah):** an involvement quiz, push/text/call toggles for each type of alert, a dashboard, an overdue escalation timeline, assisted testing with a coaching script, appointments, and results with more detail.
- **Doctor (Dr. Chen):** a review queue and adherence view, and biomarker charts compared against the patient's own baseline. In the AI summary, every statement (and every chart point) opens a small evidence popup with the source data and charts behind it, and the doctor can mark each one verified. There's also the physician's decision, an editable message, and sign-and-release. There are also escalation thresholds and manual reminders, including a call the patient can answer.

**Scenarios** jumps to any moment in the story: first-time setup, test day, overdue, reason required, quality-check failure, doctor review, and result released. It can also switch failures on: not enough blood, cartridge upside down, no internet, and a failed quality check.

**Story** shows the steps of the flow, a "try next" hint, and a log of activity across all three apps.

Demo state is saved in the browser's localStorage. Use **Restart** to reset the current scenario.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

Import this repo in Vercel. It detects Vite automatically: the build command is `npm run build` and the output folder is `dist`. The camera needs HTTPS, which Vercel provides.

## Notes

- Face ID, camera detection, AI guidance, phone calls and device behaviour are simulated. The camera feed is real if the viewer allows it, but what the app "detects" from it is faked.
- The AI review panel never diagnoses, recommends medication or releases a result. The physician decides and signs.
