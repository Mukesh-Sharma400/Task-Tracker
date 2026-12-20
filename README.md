# Task Tracker

A task list that shows what is late, what is due today and what comes next.

![Tasks for today, with a line at the current time](./thumbnail.webp)

**Live site:** https://task-tracker-five-rouge.vercel.app

## Features

- Tasks of today are sorted by time, around a line that shows the current time
- Late, coming up and undated tasks have their own lists
- The next seven days at a glance, with one click to see a single day
- Reminders while Task Tracker is open in a tab
- Tasks can be edited, searched and ticked off, and deleting can be undone
- Light and dark mode that follow your device, on desktop and mobile

Tasks are saved in the browser, so there is no account or server. They are not
shared between devices, and clearing the browser's data deletes them.

## Built with

Angular 22 with signals, TypeScript, and Vitest for the tests.

## Run it locally

You need Node.js 26.

```sh
npm install
npm start
```

Task Tracker opens at http://localhost:4200.

| Command         | What it does                         |
| --------------- | ------------------------------------ |
| `npm test`      | Runs the tests                       |
| `npm run build` | Builds the site into the dist folder |

## Author

[Mukesh Sharma](https://mukesh-sharma.vercel.app/)
