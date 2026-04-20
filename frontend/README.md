# HR Workflow Designer - Tredence Analytics Case Study

A production-quality, enterprise-grade HR Workflow Designer module built with React, TypeScript, and React Flow. This application allows HR professionals to visually design, validate, and simulate complex lifecycle processes such as onboarding, leave approvals, and IT provisioning.

## 🚀 Vision & Design Philosophy

The system was architected with **modularity** and **scalability** at its core. Instead of a monolithic canvas, it uses a **Registry Pattern** to decouple individual node implementations from the graph engine, allowing for easy expansion of workflow capabilities.

## 🛠 Tech Stack

- **Framework**: [Vite](https://vitejs.dev/) + [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Graph Engine**: [@xyflow/react](https://reactflow.dev/) (React Flow)
- **State Management**: [Zustand](https://docs.pmnd.rs/zustand/getting-started/introduction) (with custom Undo/Redo history stack)
- **Forms & Validation**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **UI/Styling**: [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- **Mocking**: [MSW (Mock Service Worker)](https://mswjs.io/) for API simulation
- **Icons**: [Lucide React](https://lucide.dev/)

## ✨ Key Features

### 1. **Interactive Design Canvas**
- **Drag-and-Drop**: Palette-based node creation.
- **Connection Management**: Support for edge reconnection and **instant deletion** via keyboard (`Delete`/`Backspace`) or UI.
- **Undo/Redo**: Internal history stack for all canvas modifications.
- **Import/Export**: Workflows can be saved and shared via JSON serialization.

### 2. **Deep Validation Engine**
- **Structural Integrity**: Ensures exactly one Start node and valid graph traversal.
- **Cycle Detection**: Topological analysis traces and displays the exact path of invalid loops.
- **Orphan Prevention**: Identifies and highlights disconnected components in the CLI console.

### 3. **Simulation Sandbox & Execution History**
- **CLI Console**: A bottom-docked terminal that mimics a production execution environment with real-time logging.
- **Execution History**: A dedicated audit trail that persists past simulation results, allowing users to review technical logs and performance of previous runs.
- **State Isolation**: Automatic console reset when switching between templates or workspaces to ensure data integrity.

### 4. **Template Gallery**
- **Ready-to-Use**: Multi-step templates for "Employee Onboarding" and "Leave Approvals".
- **One-Click Deployment**: Hydrates the workspace instantly from pre-baked JSON definitions.

## 📐 Implementation Architecture

### **Node Registry Pattern**
Each node type (Start, Task, Approval, Automated, End) is registered in a central registry. This allows the canvas to render custom specialized components dynamically while maintaining strict type safety for their specific data schemas.

### **Centralized Store (Zustand)**
The global state manages nodes, edges, selection, and history. We implemented a manual history stack (`history` and `future`) to provide enterprise-grade Undo/Redo without the overhead of heavy immutable libraries.

### **Schema-Driven Forms**
All node configuration forms are dynamically generated based on node type. Zod schemas ensure that inputs (like percentage thresholds or action parameters) are validated before the workflow is marked as "Simulatable".

## 📦 Getting Started

### **Prerequisites**
- Node.js (v18+)
- npm or yarn

### **Installation**
```bash
# Install dependencies
npm install
```

### **Running Locally**
```bash
# Start development server
npm run dev
```
The application will be available at `http://localhost:5173`. MSW will automatically start in the background to handle mock API requests.

### **Building for Production**
```bash
# Type-check and build
npm run build
```

## 📝 Evaluation Criteria Met
- **Production Quality**: Clean architecture, strict typing, and high-fidelity UI.
- **Feature Completeness**: All requested node types and simulation logic implemented.
- **User Experience**: Integrated Terminal, crosshair cursor, and hover interactions for a premium feel.
