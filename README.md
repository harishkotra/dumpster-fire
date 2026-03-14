# The Dumpster Fire: Incident Response Simulator

**The Dumpster Fire** is a high-pressure, text-based simulation designed to test a software engineer's problem-solving, technical intuition, and communication skills during a production outage. 

In this scenario, you are the lead engineer at **FastCart**, an e-commerce platform facing a SEV-1 outage during its biggest flash sale of the year. With the CEO breathing down your neck and a panicked junior dev suggesting red herrings, can you find the root cause and fix the "Dumpster Fire" before time runs out?

<img src="https://i.ibb.co/1YkBdfFj/Screenshot-at-Mar-14-09-20-39.png" alt="Screenshot at Mar 14 09 20 39" border="0">
<img src="https://i.ibb.co/4RDzKdyK/Screenshot-at-Mar-14-09-23-34.png" alt="Screenshot at Mar 14 09 23 34" border="0">
<img src="https://i.ibb.co/zVQ45dgS/Screenshot-at-Mar-14-09-24-17.png" alt="Screenshot at Mar 14 09 24 17" border="0">

## Features

- **Interactive Terminal**: A custom-built terminal component that simulates `kubectl`, `psql`, and standard bash commands.
- **Slack-Style Messaging**: Real-time interaction with Sam (Junior Dev) and Alex (CEO) to simulate the social pressure of an incident.
- **Admin Dashboard**: A secure area for hiring managers to review candidate performance, including full command histories and diagnostic scores.
- **Progressive Clue System**: Hints that help candidates navigate the simulation if they get stuck.
- **Evaluation Metrics**: Automated scoring for Diagnostic Logic, Crisis Communication, and Technical Accuracy.

## 🛠️ Technologies Used

- **React 19**: For the core UI and state management.
- **Tailwind CSS**: For the brutalist, terminal-inspired aesthetic.
- **Motion (Framer Motion)**: For smooth UI transitions and "Slack" message animations.
- **Lucide React**: For crisp, consistent iconography.
- **Vite**: As the lightning-fast build tool.
- **LocalStorage**: For persisting candidate reports (can be upgraded to Firebase).

## Architecture

The application is built as a state-driven Single Page Application (SPA).

```mermaid
graph TD
    A[Auth Gate] --> B[Game Engine]
    B --> C[Terminal Component]
    B --> D[Slack Component]
    B --> E[Chaos Injector]
    B --> F[Evaluation Engine]
    F --> G[LocalStorage / DB]
    G --> H[Admin Dashboard]
```

### Key Logic: The Command Parser
The terminal doesn't just echo text; it simulates system state. For example:
```typescript
if (lowerCmd.includes('kubectl describe pod') && lowerCmd.includes('api-gateway')) {
  addLog(`Environment:
    DB_MAX_POOL_SIZE: 2  <-- [CRITICAL: This seems low]
    ...`);
}
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/harishkotra/dumpster-fire.git
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Copy `.env.example` to `.env` and set your access codes:
   ```env
   VITE_CANDIDATE_CODE="START123"
   VITE_ADMIN_CODE="ADMIN99"
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Contributing

We welcome contributions! Whether it's a new scenario, better terminal commands, or UI improvements.

### How to Contribute
1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

### New Feature Ideas
- **Multi-Scenario Support**: Add different outages (e.g., DNS issues, S3 bucket permission errors).
- **Multiplayer Mode**: Allow two engineers to collaborate in the same terminal via WebSockets.
- **Voice Integration**: Use the Gemini Live API to have the CEO actually "call" the candidate.
- **Firebase Integration**: Move reports from LocalStorage to a real-time Firestore database.
