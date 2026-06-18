// --- Global State & Constants ---
const CO2_PER_TREE_YR = 22; // 1 average tree absorbs ~22kg of CO2 per year
let pieChartInstance = null;
let barChartInstance = null;

// Tab switching
function switchTab(tabName) {
    // Hide all contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected content
    if (tabName === 'calculator') {
        document.getElementById('calculator-section').classList.add('active');
        document.getElementById('tab-calc').classList.add('active');
    } else if (tabName === 'tracker') {
        document.getElementById('tracker-section').classList.add('active');
        document.getElementById('tab-reduce').classList.add('active');
    }
}

// Live range slider values
const carDistanceInput = document.getElementById('car-distance');
const carDistanceVal = document.getElementById('car-distance-val');
carDistanceInput.addEventListener('input', () => {
    carDistanceVal.textContent = carDistanceInput.value;
});

const publicTransitInput = document.getElementById('public-transit');
const publicTransitVal = document.getElementById('public-transit-val');
publicTransitInput.addEventListener('input', () => {
    publicTransitVal.textContent = publicTransitInput.value;
});

// Show/Hide Heating Bill Group based on select option
const heatingSourceSelect = document.getElementById('heating-source');
const heatingBillGroup = document.getElementById('heating-bill-group');
heatingSourceSelect.addEventListener('change', () => {
    if (heatingSourceSelect.value === 'none') {
        heatingBillGroup.style.display = 'none';
        document.getElementById('heating-bill').value = 0;
    } else {
        heatingBillGroup.style.display = 'block';
        if (parseInt(document.getElementById('heating-bill').value) === 0) {
            document.getElementById('heating-bill').value = 50;
        }
    }
    calculateFootprint();
});

// --- Carbon Footprint Calculation Logic ---
function calculateFootprint() {
    // 1. ENERGY SECTION
    const electricityBill = parseFloat(document.getElementById('electricity').value) || 0;
    const heatingSource = heatingSourceSelect.value;
    const heatingBill = parseFloat(document.getElementById('heating-bill').value) || 0;

    // Grid intensity average ~0.4 kg CO2e per kWh, electricity cost ~$0.16/kWh
    const electricityCO2 = (electricityBill / 0.16) * 12 * 0.40;

    // Heating factors
    let heatingCO2 = 0;
    if (heatingSource === 'natural-gas') {
        // Natural gas cost ~$1.20/therm. 1 therm ~5.3 kg CO2
        heatingCO2 = (heatingBill / 1.20) * 12 * 5.3;
    } else if (heatingSource === 'electricity') {
        // Heat pump/electric heating
        heatingCO2 = (heatingBill / 0.16) * 12 * 0.40;
    } else if (heatingSource === 'heating-oil') {
        // Heating oil cost ~$3.50/gallon. 1 gallon ~10.2 kg CO2
        heatingCO2 = (heatingBill / 3.50) * 12 * 10.2;
    }

    const totalEnergyCO2 = (electricityCO2 + heatingCO2) / 1000; // in tons

    // 2. TRANSPORTATION SECTION
    const carDistance = parseFloat(carDistanceInput.value) || 0;
    const fuelType = document.getElementById('fuel-type').value;
    const flightsShort = parseFloat(document.getElementById('flights-short').value) || 0;
    const flightsLong = parseFloat(document.getElementById('flights-long').value) || 0;
    const publicTransit = parseFloat(publicTransitInput.value) || 0;

    // Car factors per mile: gasoline ~0.40 kg, hybrid ~0.22 kg, EV ~0.10 kg
    let carFactor = 0.40;
    if (fuelType === 'hybrid') carFactor = 0.22;
    if (fuelType === 'ev') carFactor = 0.10;
    const carCO2 = carDistance * 52 * carFactor;

    // Flights (Short-haul: 300kg CO2 per RT, Long-haul: 1600kg CO2 per RT)
    const flightsCO2 = (flightsShort * 300) + (flightsLong * 1600);

    // Public transit (~0.15 kg CO2 per hour)
    const transitCO2 = publicTransit * 52 * 0.15;

    const totalTransportCO2 = (carCO2 + flightsCO2 + transitCO2) / 1000; // in tons

    // 3. DIET & LIFESTYLE SECTION
    const dietType = document.getElementById('diet-type').value;
    const recycling = document.getElementById('recycling').value;

    let dietCO2 = 2.0; // Average diet: 2.0 tons/yr
    if (dietType === 'meat-heavy') dietCO2 = 2.9;
    if (dietType === 'vegetarian') dietCO2 = 1.3;
    if (dietType === 'vegan') dietCO2 = 0.9;

    let recyclingCO2 = 0.05; // Some recycling: 0.05 tons/yr
    if (recycling === 'none') recyclingCO2 = 0.20;
    if (recycling === 'active') recyclingCO2 = -0.15;

    const totalLifestyleCO2 = dietCO2 + recyclingCO2;

    // --- GRAND TOTAL ---
    const grandTotal = totalEnergyCO2 + totalTransportCO2 + totalLifestyleCO2;
    const finalScore = Math.max(0, grandTotal).toFixed(1);

    // Update Live Result UI
    document.getElementById('live-co2').textContent = finalScore;

    // Status bar & status label
    const statusBar = document.getElementById('status-bar');
    const statusLabel = document.getElementById('emission-status');
    
    // Calculate percentage for visualization (max 30 tons scale)
    const pct = Math.min(100, (grandTotal / 30) * 100);
    statusBar.style.width = `${pct}%`;

    if (grandTotal < 5) {
        statusLabel.textContent = 'Low (Eco-Friendly)';
        statusBar.style.backgroundColor = '#2e7d32'; // Green
    } else if (grandTotal >= 5 && grandTotal <= 15) {
        statusLabel.textContent = 'Moderate';
        statusBar.style.backgroundColor = '#f57c00'; // Orange
    } else {
        statusLabel.textContent = 'High Impact';
        statusBar.style.backgroundColor = '#d32f2f'; // Red
    }

    // Category progress bars
    // Normalize against reasonable maximums (15 tons for energy/transport/lifestyle)
    const energyPct = Math.min(100, (totalEnergyCO2 / 10) * 100);
    const transportPct = Math.min(100, (totalTransportCO2 / 10) * 100);
    const lifestylePct = Math.min(100, (totalLifestyleCO2 / 5) * 100);

    document.getElementById('breakdown-energy-val').textContent = `${totalEnergyCO2.toFixed(1)} tons`;
    document.getElementById('breakdown-energy-bar').style.width = `${energyPct}%`;

    document.getElementById('breakdown-transport-val').textContent = `${totalTransportCO2.toFixed(1)} tons`;
    document.getElementById('breakdown-transport-bar').style.width = `${transportPct}%`;

    document.getElementById('breakdown-lifestyle-val').textContent = `${totalLifestyleCO2.toFixed(1)} tons`;
    document.getElementById('breakdown-lifestyle-bar').style.width = `${lifestylePct}%`;

    // Update Personalized Insights text content
    updatePersonalizedInsights(totalEnergyCO2, totalTransportCO2, totalLifestyleCO2);

    // Update dynamic visualizations
    updateCharts(totalEnergyCO2, totalTransportCO2, totalLifestyleCO2, grandTotal);

    // Save inputs to LocalStorage
    saveFormToStorage();
}

// --- Personalized Insights Tip Generator ---
function updatePersonalizedInsights(energy, transport, lifestyle) {
    const insightBox = document.getElementById('personalized-insight');
    const insightText = document.getElementById('insight-text-content');

    const maxVal = Math.max(energy, transport, lifestyle);
    
    if (maxVal === 0) {
        insightText.textContent = "Please fill in calculator values above to generate your customized reduction strategy.";
        return;
    }

    if (maxVal === energy) {
        insightText.textContent = "💡 Your highest carbon impact is Home Energy. Focus on: lowering your heating thermostat by 2°F in winter, switching to LED bulbs, washing laundry on cold wash cycles, and unplugging standby electronics.";
    } else if (maxVal === transport) {
        insightText.textContent = "🚗 Your highest carbon impact is Travel & Transport. Focus on: carpooling, substituting drive trips with public transit, using a hybrid or EV, and consolidating short flights. Biking for short trips saves massive emissions!";
    } else {
        insightText.textContent = "🥗 Your highest carbon impact is Diet & Lifestyle. Focus on: introducing meat-free days (Meatless Monday), reducing food waste, selecting foods with minimal packaging, and committing to active composting.";
    }
}

// --- Pledge Savings Calculations ---
function calculateSavings() {
    let totalSavedKg = 0;
    const checkboxes = document.querySelectorAll('.action-checkbox');
    
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            const saving = parseInt(checkbox.getAttribute('data-saving')) || 0;
            totalSavedKg += saving;
        }
    });

    document.getElementById('saved-co2').textContent = totalSavedKg;
    
    // 1 tree absorbs ~22kg of CO2 per year
    const treesEquivalent = Math.round(totalSavedKg / CO2_PER_TREE_YR);
    document.getElementById('trees-saved').textContent = treesEquivalent;

    // Save checked states to LocalStorage
    savePledgesToStorage();
}

// --- Local Storage Management ---
function saveFormToStorage() {
    const formData = {
        electricity: document.getElementById('electricity').value,
        heatingSource: heatingSourceSelect.value,
        heatingBill: document.getElementById('heating-bill').value,
        carDistance: carDistanceInput.value,
        fuelType: document.getElementById('fuel-type').value,
        flightsShort: document.getElementById('flights-short').value,
        flightsLong: document.getElementById('flights-long').value,
        publicTransit: publicTransitInput.value,
        dietType: document.getElementById('diet-type').value,
        recycling: document.getElementById('recycling').value
    };
    localStorage.setItem('ecoStep_formData', JSON.stringify(formData));
}

function savePledgesToStorage() {
    const checkedPledges = [];
    document.querySelectorAll('.action-checkbox').forEach(checkbox => {
        if (checkbox.checked) {
            checkedPledges.push(checkbox.id);
        }
    });
    localStorage.setItem('ecoStep_checkedPledges', JSON.stringify(checkedPledges));
}

function loadFromStorage() {
    // Load Form Values
    const savedForm = localStorage.getItem('ecoStep_formData');
    if (savedForm) {
        const data = JSON.parse(savedForm);
        
        document.getElementById('electricity').value = data.electricity || 75;
        heatingSourceSelect.value = data.heatingSource || 'natural-gas';
        document.getElementById('heating-bill').value = data.heatingBill || 50;
        
        carDistanceInput.value = data.carDistance || 120;
        carDistanceVal.textContent = data.carDistance || 120;
        
        document.getElementById('fuel-type').value = data.fuelType || 'gasoline';
        
        document.getElementById('flights-short').value = data.flightsShort || 2;
        document.getElementById('flights-long').value = data.flightsLong || 0;
        
        publicTransitInput.value = data.publicTransit || 2;
        publicTransitVal.textContent = data.publicTransit || 2;
        
        document.getElementById('diet-type').value = data.dietType || 'average';
        document.getElementById('recycling').value = data.recycling || 'some';

        // Adjust heating bill display
        if (data.heatingSource === 'none') {
            heatingBillGroup.style.display = 'none';
        }
    }

    // Load Pledges
    const savedPledges = localStorage.getItem('ecoStep_checkedPledges');
    if (savedPledges) {
        const checkedPledges = JSON.parse(savedPledges);
        checkedPledges.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.checked = true;
            }
        });
    }
    
    // Initial Calculations
    calculateFootprint();
    calculateSavings();
}

// --- Dynamic Visualizations (Chart.js) ---
function updateCharts(energy, transport, lifestyle, total) {
    if (typeof Chart === 'undefined') return;

    const pieData = [
        parseFloat(energy.toFixed(2)),
        parseFloat(transport.toFixed(2)),
        parseFloat(lifestyle.toFixed(2))
    ];

    const barData = [
        parseFloat(total.toFixed(2)),
        2.0,  // Target
        16.0  // US Average
    ];

    // 1. Pie Chart Configuration
    const ctxPie = document.getElementById('emissionsPieChart').getContext('2d');
    if (!pieChartInstance) {
        pieChartInstance = new Chart(ctxPie, {
            type: 'pie',
            data: {
                labels: ['Home Energy', 'Transport', 'Lifestyle'],
                datasets: [{
                    data: pieData,
                    backgroundColor: [
                        '#d4a373', // Energy (Orange-brown)
                        '#457b9d', // Transport (Blue)
                        '#588157'  // Lifestyle (Green)
                    ],
                    borderWidth: 1,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#121212',
                            font: { family: 'Inter', size: 11, weight: '600' },
                            boxWidth: 12
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return ` ${context.label}: ${context.raw} tons CO₂e`;
                            }
                        }
                    }
                }
            }
        });
    } else {
        pieChartInstance.data.datasets[0].data = pieData;
        pieChartInstance.update();
    }

    // 2. Bar Chart Configuration
    const ctxBar = document.getElementById('emissionsBarChart').getContext('2d');
    if (!barChartInstance) {
        barChartInstance = new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: ['You', 'Target', 'Avg (US)'],
                datasets: [{
                    label: 'Tons CO₂e / yr',
                    data: barData,
                    backgroundColor: [
                        '#2e7d32', // Forest Green
                        '#81c784', // Target Green
                        '#e53935'  // High Red
                    ],
                    borderRadius: 6,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#121212',
                            font: { family: 'Inter', size: 10 }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#121212',
                            font: { family: 'Inter', size: 10, weight: '600' }
                        },
                        grid: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return ` ${context.raw} tons CO₂e`;
                            }
                        }
                    }
                }
            }
        });
    } else {
        barChartInstance.data.datasets[0].data = barData;

        // Dynamic user bar coloring based on size
        let userColor = '#2e7d32'; // low
        if (total >= 5 && total <= 15) {
            userColor = '#f57c00'; // moderate
        } else if (total > 15) {
            userColor = '#d32f2f'; // high
        }
        barChartInstance.data.datasets[0].backgroundColor[0] = userColor;

        barChartInstance.update();
    }
}

// --- Data Exports (Download Actions) ---
function downloadReport() {
    const liveScore = document.getElementById('live-co2').textContent;
    const level = document.getElementById('emission-status').textContent;
    
    const energyVal = document.getElementById('breakdown-energy-val').textContent;
    const transportVal = document.getElementById('breakdown-transport-val').textContent;
    const lifestyleVal = document.getElementById('breakdown-lifestyle-val').textContent;
    
    // Gather checklist pledges
    const pledges = [];
    document.querySelectorAll('.action-checkbox').forEach(checkbox => {
        if (checkbox.checked) {
            const card = checkbox.closest('.action-card');
            const name = card.querySelector('.action-name').textContent;
            const saving = card.querySelector('.action-saving').textContent;
            pledges.push(`- ${name} (${saving})`);
        }
    });

    const savedCo2 = document.getElementById('saved-co2').textContent;
    const trees = document.getElementById('trees-saved').textContent;

    // Build report content
    let report = `==================================================\n`;
    report += `          ECOSTEP CARBON FOOTPRINT REPORT         \n`;
    report += `==================================================\n\n`;
    report += `Date: ${new Date().toLocaleDateString()}\n\n`;
    report += `1. ANNUAL CARBON FOOTPRINT SUMMARY\n`;
    report += `--------------------------------------------------\n`;
    report += `Estimated Footprint: ${liveScore} tons CO2e / year\n`;
    report += `Emissions Level:     ${level}\n\n`;
    report += `Category Breakdown:\n`;
    report += `- Home Energy:       ${energyVal}\n`;
    report += `- Travel/Transport:  ${transportVal}\n`;
    report += `- Diet & Lifestyle:  ${lifestyleVal}\n\n`;
    
    report += `2. PERSONALIZED INSIGHT\n`;
    report += `--------------------------------------------------\n`;
    report += document.getElementById('insight-text-content').textContent.trim() + `\n\n`;

    report += `3. ACTIVE REDUCTION PLEDGES\n`;
    report += `--------------------------------------------------\n`;
    if (pledges.length === 0) {
        report += `No active pledges selected yet. Visit the Action Tracker tab!\n`;
    } else {
        report += pledges.join('\n') + `\n`;
    }
    report += `\n`;
    report += `Total Projected Savings:  ${savedCo2} kg CO2e / year\n`;
    report += `Equivalent Trees Planted: ${trees} trees\n\n`;
    report += `==================================================\n`;
    report += `  Thank you for taking steps to heal our planet!  \n`;
    report += `==================================================\n`;

    // Download blob
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EcoStep_Carbon_Report_${new Date().toISOString().slice(0,10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function printReport() {
    // 1. Update print-only section content before printing
    const printPledgesList = document.getElementById('print-pledges-list');
    const printSavedCo2 = document.getElementById('print-saved-co2');
    const printTreesSaved = document.getElementById('print-trees-saved');

    // Clear previous
    printPledgesList.innerHTML = '';

    // Gather active pledges
    const checkedPledges = [];
    document.querySelectorAll('.action-checkbox').forEach(checkbox => {
        if (checkbox.checked) {
            const card = checkbox.closest('.action-card');
            const name = card.querySelector('.action-name').textContent;
            const saving = card.querySelector('.action-saving').textContent;
            checkedPledges.push({ name, saving });
        }
    });

    if (checkedPledges.length === 0) {
        printPledgesList.innerHTML = '<p class="no-pledges-print">No active pledges selected yet. Visit the Action Tracker to commit to carbon reductions!</p>';
    } else {
        const ul = document.createElement('ul');
        ul.className = 'print-pledges-ul';
        checkedPledges.forEach(pledge => {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${pledge.name}</strong> — saves ${pledge.saving}`;
            ul.appendChild(li);
        });
        printPledgesList.appendChild(ul);
    }

    // Update metrics
    printSavedCo2.textContent = document.getElementById('saved-co2').textContent;
    printTreesSaved.textContent = document.getElementById('trees-saved').textContent;

    // Add date to section-desc dataset for printing via CSS content attr
    const desc = document.querySelector('#calculator-section .section-desc');
    if (desc) {
        desc.setAttribute('data-date', new Date().toLocaleDateString());
    }

    // 2. Trigger Print Dialog
    window.print();
}

function downloadChart(canvasId, filename) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    // Create a temporary link
    const link = document.createElement('a');
    link.download = `${filename}_${new Date().toISOString().slice(0,10)}.png`;
    
    // Convert canvas to image data url
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// --- Page Init ---
window.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
});
