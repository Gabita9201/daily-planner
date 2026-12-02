# Daylight — daily planner

A calm, responsive daily activity planner. Open `index.html` in a modern browser; no installation, account, or build process is required.

## Features

- Weekly date navigation and a shortcut to today
- Create, edit, complete, and delete activities
- Start times, durations, categories, priorities, and details
- Daily completion tracking and filters
- A personal note for each day
- Automatic local saving and JSON backup export/restore
- Responsive layout and keyboard-accessible controls

## Data and privacy

Plans are stored in browser localStorage on the current device. They do not sync between browsers or devices. Clearing browser data removes saved plans. Export backups regularly. Moving from a local file to a hosted site requires exporting and restoring a backup because each location has separate storage.

## GitHub Pages

Upload these files to a repository. In its Settings → Pages, choose deployment from the `main` branch and `/ (root)` folder. The app uses relative asset paths and works under a repository URL.

## Development

Plain HTML, CSS, and JavaScript with no external dependencies or analytics. Edit the three source files and refresh the browser.
