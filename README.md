# NARMADA NETRA

**A Smart Digital Platform for Narmada River Conservation**  
*Tagline: Every Report Matters. Every Drop Counts.*

A practical, fully functional **Class 12 Computer Science Project** built with clean **HTML, CSS, and JavaScript**—without requiring expensive IoT hardware, complex ML models, or paid servers.

---

## Core Features

1. **Report River Pollution (`#report`)**
   - Upload a photograph (or pick a 1-click demo evidence photo)
   - Select a Narmada Ghat/location (or enter custom coordinates)
   - Choose a pollution category & severity level
   - Generates a unique Report ID (`NR-2026-XXXX`) and saves to local storage
2. **Water Quality Information (`#quality`)**
   - Interactive graphs (Chart.js) for **pH**, **Dissolved Oxygen (DO)**, **BOD**, and **Turbidity**
   - Compare all 5 monitoring stations (*Amarkantak, Jabalpur, Narmadapuram, Omkareshwar, Bharuch*) or inspect 6-month trends per station
   - Clear, student-friendly explanations of each parameter
3. **Pollution Hotspot Map (`#map`)**
   - Interactive **Leaflet + OpenStreetMap** map showing the Narmada River course
   - Colour-coded markers (`Red` = Pending, `Amber` = Under Review, `Green` = Resolved)
   - High-report area highlights and Category/Status filters
4. **Narmada AI Assistant (`#assistant`)**
   - Works out-of-the-box with a built-in bilingual (English + Hindi) environmental Q&A engine
   - Optional **Google Gemini API** integration via the in-app Settings modal
5. **Administrator Complaint Dashboard (`#admin`)**
   - Demo PIN: `admin123`
   - Inspect uploaded photographs, add remarks, and update complaint status (`Pending` → `Under Review` → `Resolved`)
6. **Standout Features**
   - **Citizen Pollution Awareness Score** (+25 pts per report, +50 pts when resolved, +10 pts per quiz answer)
   - **English & Hindi Language Toggle**
   - **Complaint Status Tracker** by Report ID
   - **Interactive 5-Question River Conservation Quiz**

---

## How to Run Locally

You can open `index.html` directly in any modern browser, or run a lightweight local server from the project folder:

```powershell
# Using Python (recommended)
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## 5-Minute Judge Demonstration Guide

| Time | What to Demonstrate |
| --- | --- |
| **1 min** | Introduce **Narmada Netra** on the Home page, show live basin stats, Hindi toggle, and Conservation Quiz. |
| **1 min** | Go to **Report**, select *Gwarighat, Jabalpur*, attach a photo, submit, and copy the generated Report ID. |
| **1 min** | Open **Pollution Map** to show the new red marker live on the Narmada basin map. |
| **1 min** | Open **Water Quality** to explain pH, DO, BOD, and Turbidity graphs across Narmada stations. |
| **1 min** | Ask the **AI Assistant** a question, then unlock **Admin** (`admin123`), mark the new report **Resolved**, and track the updated status & score! |
