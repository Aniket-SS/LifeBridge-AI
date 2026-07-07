# LifeBridge AI - Emergency Response & Disaster Assistant

> **Track**: Agents for Good  
> **Region**: India (Mumbai & Delhi NCR focus)

LifeBridge AI is a premium, high-fidelity emergency coordination dashboard designed to assist citizens and rescue operators during major disasters (floods, earthquakes, cyclones, or accidents). It offers real-time safety routing, shelter tracking, resource coordination, first-aid assistance, and localized safety check-ins.

![LifeBridge AI Banner](assets/lifebridge_banner.png)

---

## 🧭 Live Disaster Workflow

```mermaid
graph TD
    A[Disaster Incident Occurs] --> B[Active Scenario Selection]
    B --> C[BMC / NDRF Relief Database Loaded]
    C --> D[Live Map Coordinates Shift]
    C --> E[Alert Tickers & Hotlines Updated]
    
    F[Citizen User Actions] --> G[1. Safety Registry Check-In]
    F --> H[2. Post / Coordinate Supply Requests]
    F --> I[3. AI Assistant Conversational Guidance]
    F --> J[4. Action SOS Emergency Panic Siren]
    
    G --> K[Local Storage Sync]
    H --> L[Crowd-Sourced Relief Delivery]
    I --> M[First Aid / Evacuation Assistance]
    J --> N[NDRF & BMC Distress Feeds]
```

---

## 🌟 Core Features

1. **SOS Emergency Siren (Web Audio API)**: A flashing emergency overlay that plays a synthesized siren alert (generated client-side, no audio downloads needed) and transmits mock coordinates to disaster response cells.
2. **Interactive Live Map Navigation Matrix (Leaflet.js)**: Utilizes a custom CartoDB Dark Matter base layer to map safe shelter points, road blocks, epicenters, and toxic plumes. Double-click/tap the map to drop a citizen report.
3. **AI Chatbot Console (Sentinel AI)**: Pre-programmed keyword assistant answering safety checklist, shelter path, and emergency first aid questions.
4. **Safety Check-in / Family Locator Registry**: Local database (persisted via `localStorage`) allowing citizens to declare their status and search for family members.
5. **Crowdsourced Supply Coordination Board**: A peer-to-peer matching hub where shelters post urgent requirements (meds, clean water, blankets) and volunteers match routes.
6. **Disaster Preparedness Training (Quiz)**: Interactive scenario-specific trivia to test survival skills and reward users with a certificate badge.
7. **First Aid & Survival Handbook**: Collapsible guide tabs showing step-by-step instructions for CPR, severe bleeding, thermal burns, and fractures with animated vectors.

---

## 🇮🇳 Localized Integrations (India Version)

- **Regional Center Focus**: Centers map grids dynamically on **Mumbai** (Flood deluges, Cyclone Nisarga) and **Delhi NCR** (Seismic fault lines).
- **Relief Authority Sync**: Emphasizes bulletins and instructions from the **BMC** (Brihanmumbai Municipal Corporation) and the **NDRF** (National Disaster Response Force).
- **Emergency Hotlines**:
  - **112**: National Emergency Line
  - **1078**: NDRF Helpline
  - **1916**: BMC Disaster Management Room
  - **108**: Emergency Medical Ambulance
- **Multi-lingual Support**: Supports live runtime localization in **English**, **Español**, **日本語 (Japanese)**, and **हिन्दी (Hindi)**.

---

## 🛠️ Local Setup Instructions

LifeBridge AI is built as a highly optimized Single-Page Application (SPA) using HTML5, Vanilla CSS3, and ES6 Javascript. It is designed to run offline and load instantaneously without massive dependencies.

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Aniket-SS/LifeBridge-AI.git
   cd LifeBridge-AI
   ```

2. **Start a Static Web Server**:
   You can serve the project using any local HTTP server (such as Python, Node, or VS Code Live Server).
   
   *Using Node (`http-server`)*:
   ```bash
   npm install -g http-server
   http-server -p 8080
   ```
   
   *Using Python*:
   ```bash
   python -m http.server 8080
   ```

3. **Launch the Console**:
   Open your browser and navigate to `http://localhost:8080`.
