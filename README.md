# EcoStep — Carbon Footprint Awareness Platform

EcoStep is a fully responsive, light green-themed web application designed to help individuals calculate, understand, and reduce their carbon footprint through simple everyday actions and personalized insights.

## 🌟 Key Features

1. **Interactive Carbon Calculator**
   * Real-time calculation as you type or change input sliders.
   * Covers **Home Energy** (Electricity, Heating types & bills), **Transportation** (Weekly car distance, vehicle fuel type, short/long-haul flights, public transit), and **Diet & Lifestyle** (Diet type, Recycling habits).
   * Visual gauge bar showing your emissions compared to the global target (2 tons) and national averages.
   * Dynamic progress bars showing the breakdown by category.
   * **Dynamic Charts (Chart.js)**:
     * **Single-column layout**: Structured vertically with spacing (breaks) on both desktop and mobile to ensure full-width rendering, high label visibility, and zero squeezing.
     * **Emissions Breakdown (Pie Chart)**: High-contrast slice segments indicating the contribution of Home Energy (brown-orange), Transportation (blue), and Diet & Lifestyle (green) to your total footprint.
     * **Emissions Comparison (Bar Chart)**: Compares your annual footprint directly with the sustainable Target (2 tons) and the US average benchmark (16 tons). The "You" bar changes color dynamically (Green, Orange, or Red) corresponding to your emission tier.
     * **Download Chart (PNG)**: Each chart contains an export button that downloads the rendered canvas directly as a PNG file.
   * **Downloadable Carbon Report (.txt)**:
     * Features a "Download Report (.txt)" action that compiles your live carbon score, severity tier, category breakdown, recommendations, active pledges, and environmental equivalent tree count into a single, clean text report.

2. **Personalized Action Tracker**
   * Dynamic recommendation box which updates to recommend changes in your highest emission category (Energy, Transport, or Diet).
   * Interactive checkable pledges (e.g. LED bulbs, meatless meals, lower thermostats) showing real-time CO2 savings.
   * Converts CO2 savings into **tree-planting equivalents** (1 tree = 22 kg CO2 absorbed per year) for high-impact gamified feedback.

3. **Persistent State**
   * Integrates with `localStorage` so your calculator inputs and checked pledges persist when the page is reloaded.

4. **Modern Design Aesthetics**
   * Sage-to-mint light green page background.
   * Crisp centered white card container for forms.
   * Premium hover shadow animations (card lifts and casts a soft green shadow on hover).
   * High contrast black text color variables for accessibility.
   * 100% mobile responsive.

## 🚀 How to Run the App

This is a serverless, static web application with **zero external dependencies**. No installation or local servers are required!

1. Clone or download this directory.
2. Locate the `index.html` file in the directory.
3. **Double-click** `index.html` (or drag it into any web browser like Google Chrome, Firefox, Safari, or Edge) to launch.

## 📂 File Structure

* `index.html`: The HTML5 document containing structure and inline SVGs.
* `style.css`: Clean, standard CSS styling containing color variables, responsive breakpoints, form shadows, and custom hover states.
* `script.js`: Calculation algorithms, localStorage synchronization, and tab-switching functions.

## 📊 Technical Formulas Used

* **Electricity**: `(Electricity Bill / $0.16) * 12 * 0.40 kg CO2 = Annual kg CO2`
* **Natural Gas**: `(Gas Bill / $1.20) * 12 * 5.3 kg CO2 = Annual kg CO2`
* **Heating Oil**: `(Oil Bill / $3.50) * 12 * 10.2 kg CO2 = Annual kg CO2`
* **Car**: `Car Miles/Week * 52 Weeks * Fuel Factor = Annual kg CO2` (Gasoline: `0.40`, Hybrid: `0.22`, EV: `0.10`)
* **Flights**: `(Short flights * 300 kg) + (Long flights * 1600 kg) = Annual kg CO2`
* **Public Transit**: `Transit Hours/Week * 52 Weeks * 0.15 kg CO2 = Annual kg CO2`
* **Trees**: `Trees planted = saved CO2 (kg) / 22`
