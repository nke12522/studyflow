
# StudyFlow – Student Task & Study Management System

StudyFlow is a responsive web application designed to help university students organize their academic tasks, manage deadlines, track their progress, and improve their study routines.

## Features

- Add, edit, and delete tasks.
- Assign tasks to courses and categories.
- Set task deadlines and priority levels.
- Mark tasks as completed.
- Filter tasks by status and due date.
- Search tasks by title or course.
- Track completed and pending tasks.
- View weekly study progress.
- Store tasks persistently using browser LocalStorage.
- Responsive interface for desktop, tablet, and mobile devices.

## Technologies Used

- React
- JavaScript
- Vite
- HTML5
- CSS3
- Browser LocalStorage
- Git and GitHub
- ChatGPT (AI-assisted planning, development and debugging)

## Installation

Clone the repository:

```bash
git clone https://github.com/nke12522/studyflow.git
```

Navigate to the project directory:

```bash
cd studyflow
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local address provided by Vite in your browser.

## Production Build

To create an optimized production build:

```bash
npm run build
```

The generated production files are stored in the `dist` directory.

## Project Structure

```text
studyflow/
├── public/
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Data Storage

StudyFlow uses the browser's LocalStorage API to save task information. Tasks remain available after refreshing the page in the same browser.

## AI-Assisted Development

ChatGPT was used during the development process for:

- Project idea generation and planning.
- Interface and component structure.
- React component development.
- CSS styling and responsive design suggestions.
- Debugging and code explanations.
- Documentation preparation.

The generated code was integrated into the project and tested through local execution.

## Project Purpose

The purpose of StudyFlow is to provide university students with a simple and accessible tool for academic planning, task management, and study progress tracking.

## Author

Developed as part of the TNC Group / Software Persona Web Development Project.
## Live Demo

[Open StudyFlow](https://studyflow-3mnt.netlify.app)

## Screenshots

![StudyFlow Dashboard](screenshots/studyflow-desktop.png)

## Source Code

https://github.com/nke12522/studyflow