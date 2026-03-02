# Connect Four

A Connect Four board game web application with two play modes: Human vs Human and Human vs Computer (random moves).

Built with vanilla HTML/CSS/JS, served via nginx:alpine.

## Run with Docker

```bash
docker build -t connect-four .
docker run -p 8080:80 connect-four
```

Open http://localhost:8080

## Run locally

Serve the project root with any static file server:

```bash
python3 -m http.server 8080
```

## Features

- Two play modes: Human vs Human, Human vs Computer
- Drop animations with bounce effect
- Win detection with pulsing highlight
- Responsive design for mobile, tablet, and desktop
- Hover preview on desktop
