# **App Name**: NetSpeed Insights

## Core Features:

- Speed Test: Measure download and upload speeds using the ndt7-js library via WebSockets.
- Network Info: Fetch and display detailed network information including IP address, ISP, and location from ipapi.co.
- Latency and Jitter: Calculate and display latency and jitter metrics extracted from the ndt7 data.
- Test History: Store the results of the tests and retrieve them for analysis.
- Speed Suggestions: Generate tips for speed improvement, tailored for the particular situation, using a generative AI tool.
- Results Dashboard: Display test results in an organized, card-based dashboard with a re-test option.
- User Accounts: User authentication management with Firestore integration, enabling personal configuration saving

## Style Guidelines:

- Primary color: Saturated blue (#2979FF) for a sense of reliability and speed.
- Background color: Light blue (#E3F2FD), providing a clean and unobtrusive backdrop.
- Accent color: Purple (#9C27B0) to highlight key interactive elements and metrics, analogous to the primary blue but shifted in hue.
- Body and headline font: 'Inter', a grotesque-style sans-serif suitable for headlines or body text.
- Use streamlined, modern icons to represent network metrics, ensuring clarity and easy recognition.
- Design a responsive, single-page layout that adapts seamlessly to different screen sizes, prioritizing mobile-first design principles.
- Implement smooth transitions and subtle animations during the speed test to visually represent progress without being distracting.