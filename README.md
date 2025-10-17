# NetSpeed Insights

NetSpeed Insights is a modern, responsive web application built with Next.js and Tailwind CSS that allows users to test their internet speed, view detailed network performance insights, and track their test history. The app features a clean, intuitive user interface and leverages AI to provide personalized recommendations for improving network performance.

## Features

- **Real-time Speed Test:** Measure your download speed, upload speed, latency, and jitter with a single click.
- **Interactive UI:** A dynamic gauge visualizes your network speed during the test, and results are displayed in real-time.
- **Detailed Results Dashboard:** View a comprehensive summary of your network performance after each test.
- **AI-Powered Suggestions:** Get personalized, actionable tips from a Genkit AI flow to improve your internet speed based on your test results.
- **Test History:** Your last 10 speed test results are saved locally for easy comparison.
- **AI-Powered History Analysis:** Analyze your test history to identify trends, recurring issues, and patterns in your network performance.
- **Responsive Design:** The application is fully responsive and works seamlessly on desktops, tablets, and mobile devices.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (React)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) with [shadcn/ui](https://ui.shadcn.com/) components
- **Generative AI:** [Genkit](https://firebase.google.com/docs/genkit)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Charts:** [Recharts](https://recharts.org/)

## Getting Started

To get this project up and running on your local machine, follow these steps.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/netspeed-insights.git
    cd netspeed-insights
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env.local` file in the root of your project and add your Firebase and Genkit API keys.

    ```
    NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
    # ... and other Firebase config values
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

The application will be available at `http://localhost:3000`.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
