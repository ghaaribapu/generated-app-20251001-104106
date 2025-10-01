# EternaCare Pro

A comprehensive, high-performance clinic and pharmacy management system for seamless patient queuing, consultation, billing, and inventory management.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ghaaribapu/generated-app-20251001-104106)

EternaCare Pro is a modern, high-performance clinic and pharmacy management system designed for seamless patient queuing, consultation, billing, and inventory management. Built on a serverless architecture using Cloudflare Workers and React, it provides a fast, single-page application experience. The system features distinct, role-based workflows for front desk staff and doctors. The Front Desk Console manages patient registration, a dynamic live queue, pharmacy dispensing, and billing with real-time inventory checks. The Doctor's Console offers a streamlined interface for managing consultations, accessing patient history, and prescribing medication.

## Key Features

-   **Role-Based Dashboards**: Separate, optimized consoles for Front Desk staff and Doctors.
-   **Live Patient Queue**: Real-time queue management with status tracking (Waiting, In Consultation, Completed).
-   **Smart Token Generation**: Create patient tokens with names, MRN, and estimated wait times.
-   **Integrated Patient Management**: Seamlessly search for existing patients or register new ones.
-   **Pharmacy & Billing Workflow**: Convert prescriptions to bills with a single click, manage a dynamic cart, and check inventory in real-time.
-   **Appointment Scheduling**: A dedicated calendar view to book and manage future appointments.
-   **Inventory Management**: Track pharmacy stock, add new items, and receive low-stock alerts.
-   **Reporting Dashboard**: Visualize key clinic metrics like patient volume, revenue, and popular medications.
-   **Modern UI/UX**: A clean, professional, and responsive interface built with the latest web technologies.

## Technology Stack

-   **Frontend**: React, Vite, React Router, Zustand (State Management)
-   **Backend**: Hono on Cloudflare Workers
-   **Database/Persistence**: Cloudflare Durable Objects
-   **UI**: Tailwind CSS, shadcn/ui, Framer Motion (Animations)
-   **Tooling**: TypeScript, Bun, Vite

## Getting Started

Follow these instructions to get a local copy of the project up and running for development and testing purposes.

### Prerequisites

-   [Bun](https://bun.sh/) installed on your machine.
-   A [Cloudflare account](https://dash.cloudflare.com/sign-up).
-   [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed and authenticated.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd eternacare_pro
    ```

2.  **Install dependencies:**
    The project uses `bun` for package management.
    ```bash
    bun install
    ```

3.  **Run the development server:**
    This command starts the Vite frontend development server and the Wrangler dev server for the backend worker simultaneously.
    ```bash
    bun run dev
    ```

The application should now be running locally. The frontend will be accessible at `http://localhost:3000` (or another port if 3000 is in use), and the backend API will be served by the local Wrangler instance.

## Development

The project is organized into three main directories:

-   `src/`: Contains the React frontend application code.
    -   `pages/`: Main views/pages of the application.
    -   `components/`: Reusable React components.
    -   `store/`: Zustand state management stores.
-   `worker/`: Contains the Hono backend application code running on Cloudflare Workers.
    -   `user-routes.ts`: Define your API endpoints here.
    -   `entities.ts`: Define data models and logic for Durable Objects.
-   `shared/`: Contains TypeScript types and interfaces shared between the frontend and backend.

When developing, any changes made in `src/` or `worker/` will trigger automatic reloading of the respective development server.

## Deployment

This project is designed for easy deployment to Cloudflare.

### One-Click Deploy

You can deploy this application to your Cloudflare account with a single click.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ghaaribapu/generated-app-20251001-104106)

### Manual Deployment via CLI

1.  **Build the project:**
    This command bundles the frontend and backend assets for production.
    ```bash
    bun run build
    ```

2.  **Deploy to Cloudflare:**
    This command deploys your application to the Cloudflare network.
    ```bash
    bun run deploy
    ```

After deployment, Wrangler will provide you with the URL to your live application.