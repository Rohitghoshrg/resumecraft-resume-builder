# ResumeCraft — Interactive Resume Builder

A resume builder I built with plain HTML, CSS and JavaScript.
You pick a template, type your details on the left, and the CV
updates live on the right. When it looks good, one click
downloads it as a PDF.

Live demo: https://cvforge-resume-builder.vercel.app/

## What it does

- Front page with a template gallery — pick from 6 templates
  (Modern, Classic, Minimal, Executive, Creative, Compact ATS)
- Real-time live preview: every keystroke updates the A4 resume
- Photo upload with instant preview (FileReader API)
- Skills manager — add/remove skills, drag the level slider,
  watch the skill bars animate
- Dynamic sections for experience, education and projects
- Accent colour picker, font picker and text-size control
- Dark / light editor toggle
- Completeness meter that fills up as you add details
- Auto-save in the browser with localStorage, so a refresh
  does not lose your work
- Download PDF button (print stylesheet outputs only the resume)
- Fully responsive — editor and preview stack on mobile

## Project structure

```
index.html   page structure: front page, template gallery, editor
style.css    all the styling, templates and print rules
script.js    all the interactivity and DOM updates
assets/      illustration images used on the front page
```

Each file is separate and self-contained — no build step,
no frameworks, no dependencies. Just open `index.html`
in a browser and it runs.

## Built with

- HTML5
- CSS3 (custom properties, grid, flexbox, print styles)
- Vanilla JavaScript (DOM manipulation, events, FileReader, localStorage)

## About

DecodeLabs Frontend Development Internship — Project 3:
Interactive Web Elements (buttons and toggles, basic user
interaction, dynamic content updates).

Built by Rohit Ghosh — Web Developer & Digital Marketer, Dhaka, Bangladesh.
