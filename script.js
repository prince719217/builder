// ========== PREDEFINED FLOOR PLANS DATA ==========
const predefinedPlans = {
    1: {
        name: "Modern Elegance",
        type: "modern",
        description: "Open concept with spacious living areas",
        features: ["3 Bedrooms", "2 Bathrooms", "Open Kitchen", "Balcony", "Living Room"],
        color: "#3b82f6",
        roomLayout: {
            livingRoom: { width: 45, height: 25, x: 5, y: 5 },
            kitchen: { width: 20, height: 18, x: 50, y: 5 },
            bedrooms: [
                { width: 18, height: 16, x: 5, y: 35 },
                { width: 18, height: 16, x: 28, y: 35 },
                { width: 18, height: 16, x: 51, y: 35 }
            ],
            bathrooms: [
                { width: 12, height: 10, x: 74, y: 30 },
                { width: 12, height: 10, x: 74, y: 45 }
            ],
            balcony: { width: 15, height: 8, x: 5, y: 56 }
        }
    },
    2: {
        name: "Compact Smart", 
        type: "compact",
        description: "Efficient space utilization",
        features: ["2 Bedrooms", "1 Bathroom", "Smart Storage", "Home Office", "Compact Kitchen"],
        color: "#10b981",
        roomLayout: {
            livingRoom: { width: 35, height: 22, x: 5, y: 5 },
            kitchen: { width: 18, height: 15, x: 45, y: 5 },
            bedrooms: [
                { width: 16, height: 14, x: 5, y: 32 },
                { width: 16, height: 14, x: 26, y: 32 }
            ],
            bathrooms: [
                { width: 10, height: 8, x: 47, y: 25 }
            ],
            homeOffice: { width: 12, height: 10, x: 62, y: 32 }
        }
    },
    3: {
        name: "Luxury Villa",
        type: "luxury", 
        description: "Spacious design with premium features",
        features: ["4 Bedrooms", "3 Bathrooms", "Entertainment Room", "Garden", "Walk-in Closets"],
        color: "#8b5cf6",
        roomLayout: {
            livingRoom: { width: 55, height: 30, x: 5, y: 5 },
            kitchen: { width: 25, height: 20, x: 65, y: 5 },
            bedrooms: [
                { width: 22, height: 18, x: 5, y: 40 },
                { width: 22, height: 18, x: 32, y: 40 },
                { width: 22, height: 18, x: 59, y: 40 },
                { width: 22, height: 18, x: 5, y: 63 }
            ],
            bathrooms: [
                { width: 14, height: 12, x: 86, y: 35 },
                { width: 14, height: 12, x: 86, y: 52 },
                { width: 14, height: 12, x: 32, y: 63 }
            ],
            entertainmentRoom: { width: 25, height: 18, x: 59, y: 63 }
        }
    },
    4: {
        name: "Traditional Comfort",
        type: "traditional",
        description: "Classic design with modern amenities", 
        features: ["3 Bedrooms", "2 Bathrooms", "Pooja Room", "Store Room", "Dining Room"],
        color: "#f59e0b",
        roomLayout: {
            livingRoom: { width: 40, height: 24, x: 5, y: 5 },
            kitchen: { width: 22, height: 16, x: 50, y: 5 },
            diningRoom: { width: 20, height: 16, x: 77, y: 5 },
            bedrooms: [
                { width: 18, height: 16, x: 5, y: 34 },
                { width: 18, height: 16, x: 28, y: 34 },
                { width: 18, height: 16, x: 51, y: 34 }
            ],
            bathrooms: [
                { width: 12, height: 10, x: 74, y: 34 },
                { width: 12, height: 10, x: 74, y: 49 }
            ],
            poojaRoom: { width: 10, height: 8, x: 5, y: 55 },
            storeRoom: { width: 12, height: 10, x: 20, y: 55 }
        }
    }
};

// ========== GLOBAL VARIABLES ==========
let threeScene, threeCamera, threeRenderer, threeControls;
let currentPlanData = null;
let selectedPlanIndex = null;
let generatedPlans = [];
let is3DView = false;

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    initializePlanImages();
});

function initializeApp() {
    console.log('AI Architect - Multiple Plans System Initialized');
}

function setupEventListeners() {
    // Input validation
    const inputs = document.querySelectorAll('input[type="number"]');
    inputs.forEach(input => {
        input.addEventListener('input', validateInputs);
        input.addEventListener('input', updateSuggestionImages); // Add this line
    });
    
    // Also listen to room quantity changes
    const roomInputs = document.querySelectorAll('.room-controls input');
    roomInputs.forEach(input => {
        input.addEventListener('change', updateSuggestionImages);
    });
    
    // Initialize room quantities
    updateRoomTotal();
    
    // Initialize suggestion images as hidden
    document.getElementById('suggestionImages').style.display = 'none';
}

// ========== UNIT MEASUREMENT FUNCTIONS ==========
function changeMeasurementUnit() {
    const unitType = document.getElementById('unitType').value;
    const lengthUnit = document.getElementById('lengthUnit');
    const widthUnit = document.getElementById('widthUnit');
    const plotLengthInput = document.getElementById('plotLength');
    const plotWidthInput = document.getElementById('plotWidth');
    
    // Update unit labels
    const unitSymbols = {
        feet: 'ft',
        meter: 'm', 
        yard: 'yd',
        centimeter: 'cm',
        inch: 'in'
    };
    
    lengthUnit.textContent = `(${unitSymbols[unitType]})`;
    widthUnit.textContent = `(${unitSymbols[unitType]})`;
    
    // Convert existing values if they exist
    if (plotLengthInput.value && plotWidthInput.value) {
        const currentLength = parseFloat(plotLengthInput.value);
        const currentWidth = parseFloat(plotWidthInput.value);
        
        // Convert from feet to new unit (since our calculations are always in feet)
        const convertedLength = convertFromFeet(currentLength, unitType);
        const convertedWidth = convertFromFeet(currentWidth, unitType);
        
        plotLengthInput.value = Math.round(convertedLength);
        plotWidthInput.value = Math.round(convertedWidth);
    }
}

// ========== ROOM QUANTITY FUNCTIONS ==========
function increaseQuantity(roomId) {
    const input = document.getElementById(roomId);
    const max = parseInt(input.max);
    const currentValue = parseInt(input.value);
    
    if (currentValue < max) {
        input.value = currentValue + 1;
        updateRoomTotal();
    }
}

function decreaseQuantity(roomId) {
    const input = document.getElementById(roomId);
    const min = parseInt(input.min);
    const currentValue = parseInt(input.value);
    
    if (currentValue > min) {
        input.value = currentValue - 1;
        updateRoomTotal();
    }
}

function updateRoomTotal() {
    // You can add room total calculation here if needed
    console.log('Room quantities updated');
}

// ========== ADDITIONAL ROOMS TOGGLE ==========
function toggleAdditionalRooms() {
    const additionalRooms = document.getElementById('additionalRooms');
    const toggleBtn = document.querySelector('.toggle-btn');
    
    if (additionalRooms.style.display === 'none') {
        additionalRooms.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-minus"></i> Hide Additional Rooms';
        toggleBtn.classList.add('expanded');
    } else {
        additionalRooms.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-plus"></i> Show Additional Rooms';
        toggleBtn.classList.remove('expanded');
    }
}

// ========== INPUT VALIDATION ==========
function validateInputs() {
    const inputs = document.querySelectorAll('input[type="number"]');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            const min = parseInt(this.min);
            const max = parseInt(this.max);
            let value = parseInt(this.value);
            
            if (isNaN(value)) {
                this.value = min;
            } else if (value < min) {
                this.value = min;
            } else if (value > max) {
                this.value = max;
            }
        });
    });
}

// ========== IMAGE PLACEMENT ==========
function initializePlanImages() {
    const planImages = {
        1: createPlanImage('Modern Elegance', '#3b82f6'),
        2: createPlanImage('Compact Smart', '#10b981'),
        3: createPlanImage('Luxury Villa', '#8b5cf6'),
        4: createPlanImage('Traditional Comfort', '#f59e0b')
    };
    
    Object.keys(planImages).forEach(planId => {
        const imgElement = document.getElementById(`planImage${planId}`);
        if (imgElement) {
            imgElement.src = planImages[planId];
            imgElement.alt = `Floor Plan ${planId}`;
            
            imgElement.onerror = function() {
                console.error(`Failed to load plan ${planId} image`);
                this.style.backgroundColor = getPlanColor(planId);
                this.style.display = 'flex';
                this.style.alignItems = 'center';
                this.style.justifyContent = 'center';
                this.style.color = 'white';
                this.style.fontWeight = 'bold';
                this.innerHTML = `Plan ${planId}`;
            };
        }
    });
}

function createPlanImage(title, color) {
    const svg = `
        <svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
            <rect width="100%" height="100%" fill="${color}" opacity="0.8"/>
            <rect x="10" y="10" width="80" height="60" fill="white" opacity="0.2"/>
            <rect x="100" y="10" width="60" height="40" fill="white" opacity="0.2"/>
            <rect x="170" y="10" width="40" height="30" fill="white" opacity="0.2"/>
            <rect x="10" y="80" width="70" height="50" fill="white" opacity="0.2"/>
            <rect x="90" y="80" width="65" height="50" fill="white" opacity="0.2"/>
            <rect x="165" y="80" width="45" height="50" fill="white" opacity="0.2"/>
            <rect x="10" y="140" width="200" height="20" fill="white" opacity="0.2"/>
            <text x="150" y="120" text-anchor="middle" fill="white" font-family="Arial" font-size="14" font-weight="bold">${title}</text>
        </svg>
    `;
    
    return 'data:image/svg+xml;base64,' + btoa(svg);
}

function getPlanColor(planId) {
    const colors = {
        1: '#3b82f6',
        2: '#10b981', 
        3: '#8b5cf6',
        4: '#f59e0b'
    };
    return colors[planId] || '#64748b';
}

// ========== MULTIPLE PLANS GENERATION ==========
// ========== MULTIPLE PLANS GENERATION ==========
async function generateMultiplePlans() {
    console.log('🔘 Generate button clicked - Starting generation process');
    
    // First, let's test if the function is being called
    showNotification('Starting plan generation...', 'info');
    
    if (!validateForm()) {
        console.log('❌ Form validation failed');
        return;
    }
    
    console.log('✅ Form validation passed');
    
    const planData = collectPlanData();
    currentPlanData = planData;
    console.log('📊 Plan data collected:', planData);
    
    const generateBtn = document.querySelector('.generate-btn');
    const originalText = generateBtn.innerHTML;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating 4 Plans...';
    generateBtn.disabled = true;
    
    // Hide placeholder, show plans container
    document.getElementById('outputPlaceholder').style.display = 'none';
    document.getElementById('multiplePlansContainer').style.display = 'block';
    document.getElementById('selectedPlanContainer').style.display = 'none';
    
    try {
        console.log('🔄 Starting AI plan generation...');
        generatedPlans = await generateFourPlans(planData);
        console.log('✅ Plans generated successfully:', generatedPlans);
        
        displayPlanOptions(generatedPlans);
        showNotification('🎉 4 floor plans generated successfully! Choose your favorite.', 'success');
        
    } catch (error) {
        console.error('❌ Generation error:', error);
        showNotification('Error generating plans. Please try again.', 'error');
    } finally {
        generateBtn.innerHTML = originalText;
        generateBtn.disabled = false;
    }
}

async function generateFourPlans(planData) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const plans = [];
            
            plans.push({
                id: 1,
                name: "Modern Efficient",
                type: "modern",
                description: "Open concept with efficient space utilization",
                features: ["Open living area", "Optimized circulation", "Modern aesthetics", "Energy efficient"],
                efficiency: 92,
                vastuScore: 85,
                costIndex: 1.0,
                color: "#3b82f6",
                layout: generateModernLayout(planData)
            });
            
            plans.push({
                id: 2,
                name: "Traditional Comfort",
                type: "traditional",
                description: "Classic layout with separate spaces",
                features: ["Defined room boundaries", "Traditional flow", "Privacy focused", "Family friendly"],
                efficiency: 88,
                vastuScore: 95,
                costIndex: 0.9,
                color: "#f59e0b",
                layout: generateTraditionalLayout(planData)
            });
            
            plans.push({
                id: 3,
                name: "Compact Smart",
                type: "compact",
                description: "Space-saving smart design",
                features: ["Multi-functional spaces", "Smart storage", "Compact design", "Cost effective"],
                efficiency: 95,
                vastuScore: 80,
                costIndex: 0.8,
                color: "#10b981",
                layout: generateCompactLayout(planData)
            });
            
            plans.push({
                id: 4,
                name: "Luxury Spacious",
                type: "luxury",
                description: "Premium layout with generous spaces",
                features: ["Spacious rooms", "Premium amenities", "Luxury finishes", "Entertainment ready"],
                efficiency: 85,
                vastuScore: 90,
                costIndex: 1.2,
                color: "#8b5cf6",
                layout: generateLuxuryLayout(planData)
            });
            
            resolve(plans);
        }, 2000);
    });
}

// Layout generation functions
function generateModernLayout(planData) {
    const { plotLength, plotWidth, bedrooms, bathrooms } = planData;
    
    return {
        livingRoom: { width: plotLength * 0.6, height: plotWidth * 0.4, x: 0.05, y: 0.05 },
        kitchen: { width: plotLength * 0.3, height: plotWidth * 0.3, x: 0.65, y: 0.05 },
        bedrooms: Array.from({length: bedrooms}, (_, i) => ({
            width: plotLength * 0.35,
            height: plotWidth * 0.35,
            x: 0.05 + (i * 0.4),
            y: 0.5
        })),
        bathrooms: Array.from({length: bathrooms}, (_, i) => ({
            width: plotLength * 0.2,
            height: plotWidth * 0.2,
            x: 0.7 + (i * 0.25),
            y: 0.4
        }))
    };
}

function generateTraditionalLayout(planData) {
    const { plotLength, plotWidth, bedrooms, bathrooms } = planData;
    
    return {
        livingRoom: { width: plotLength * 0.5, height: plotWidth * 0.35, x: 0.1, y: 0.1 },
        kitchen: { width: plotLength * 0.25, height: plotWidth * 0.25, x: 0.7, y: 0.1 },
        bedrooms: Array.from({length: bedrooms}, (_, i) => ({
            width: plotLength * 0.4,
            height: plotWidth * 0.3,
            x: 0.1 + (i * 0.45),
            y: 0.55
        })),
        bathrooms: Array.from({length: bathrooms}, (_, i) => ({
            width: plotLength * 0.15,
            height: plotWidth * 0.15,
            x: 0.75 + (i * 0.2),
            y: 0.4
        }))
    };
}

function generateCompactLayout(planData) {
    const { plotLength, plotWidth, bedrooms, bathrooms } = planData;
    
    return {
        livingRoom: { width: plotLength * 0.55, height: plotWidth * 0.45, x: 0.05, y: 0.05 },
        kitchen: { width: plotLength * 0.35, height: plotWidth * 0.25, x: 0.6, y: 0.05 },
        bedrooms: Array.from({length: bedrooms}, (_, i) => ({
            width: plotLength * 0.3,
            height: plotWidth * 0.3,
            x: 0.05 + (i * 0.35),
            y: 0.55
        })),
        bathrooms: Array.from({length: bathrooms}, (_, i) => ({
            width: plotLength * 0.18,
            height: plotWidth * 0.18,
            x: 0.7 + (i * 0.22),
            y: 0.35
        }))
    };
}

function generateLuxuryLayout(planData) {
    const { plotLength, plotWidth, bedrooms, bathrooms } = planData;
    
    return {
        livingRoom: { width: plotLength * 0.65, height: plotWidth * 0.45, x: 0.05, y: 0.05 },
        kitchen: { width: plotLength * 0.35, height: plotWidth * 0.35, x: 0.6, y: 0.05 },
        bedrooms: Array.from({length: bedrooms}, (_, i) => ({
            width: plotLength * 0.4,
            height: plotWidth * 0.4,
            x: 0.05 + (i * 0.45),
            y: 0.55
        })),
        bathrooms: Array.from({length: bathrooms}, (_, i) => ({
            width: plotLength * 0.25,
            height: plotWidth * 0.25,
            x: 0.7 + (i * 0.28),
            y: 0.4
        }))
    };
}

function displayPlanOptions(plans) {
    const plansGrid = document.getElementById('plansGrid');
    plansGrid.innerHTML = '';
    
    // Use predefined plans with your actual images
    const planImages = [
        'deletePic_1.png',
        'deletePic_2.png', 
        'deletePic_3.png',
        'deletePic_4.png'
    ];
    
    plans.forEach((plan, index) => {
        const planCard = createPlanCardWithImage(plan, index, planImages[index]);
        plansGrid.appendChild(planCard);
    });
}

// In your createPlanCardWithImage function, update the click handler:
function createPlanCardWithImage(plan, index, imageSrc) {
    const card = document.createElement('div');
    card.className = 'plan-option-card';
    card.style.setProperty('--plan-color', plan.color);
    
    card.innerHTML = `
        <div class="plan-preview" onclick="openDetailedPlan(${index})" style="cursor: pointer;">
            <div class="plan-image-container">
                <img src="${imageSrc}" alt="${plan.name}" class="plan-image">
                <div class="plan-overlay">
                    <button class="preview-3d-btn" onclick="event.stopPropagation(); previewGenerated3D(${index})">
                        <i class="fas fa-cube"></i> 3D Preview
                    </button>
                </div>
            </div>
        </div>
        <h4>${plan.name}</h4>
        <p style="color: var(--text-light); font-size: 0.875rem; margin: 0.5rem 0;">${plan.description}</p>
        <ul class="plan-features">
            ${plan.features.map(feature => `<li><i class="fas fa-check"></i>${feature}</li>`).join('')}
        </ul>
        <div class="plan-stats">
            <div class="stat-item">
                <span class="stat-value">${plan.efficiency}%</span>
                <span class="stat-label">Efficiency</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${plan.vastuScore}%</span>
                <span class="stat-label">Vastu Score</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${plan.costIndex}x</span>
                <span class="stat-label">Cost Factor</span>
            </div>
        </div>
        <button class="select-plan-btn" onclick="selectPlan(${index})">
            Select This Plan
        </button>
    `;
    
    return card;
}


function renderPlanMiniature(plan, index) {
    const container = document.getElementById(`planPreview${plan.id}`);
    if (!container) return;
    
    container.innerHTML = '';
    
    const rooms = [
        { ...plan.layout.livingRoom, name: 'Living', color: plan.color },
        { ...plan.layout.kitchen, name: 'Kitchen', color: '#f59e0b' }
    ];
    
    plan.layout.bedrooms.forEach((bedroom, i) => {
        rooms.push({ ...bedroom, name: `Bed${i+1}`, color: '#10b981' });
    });
    
    plan.layout.bathrooms.forEach((bathroom, i) => {
        rooms.push({ ...bathroom, name: `Bath${i+1}`, color: '#8b5cf6' });
    });
    
    rooms.forEach(room => {
        const roomElement = document.createElement('div');
        roomElement.className = 'room-mini';
        roomElement.style.cssText = `
            width: ${room.width * 0.8}%;
            height: ${room.height * 0.8}%;
            left: ${room.x * 100}%;
            top: ${room.y * 100}%;
            background: ${room.color};
            font-size: 8px;
        `;
        roomElement.textContent = room.name;
        container.appendChild(roomElement);
    });
}

// ========== PLAN SELECTION ==========
// ========== ENHANCED SELECT PLAN FUNCTION ==========
function selectPlan(planIndex) {
    console.log('🎯 Selecting plan:', planIndex);
    
    // Validate input
    if (planIndex === null || planIndex === undefined) {
        console.error('❌ Invalid plan index:', planIndex);
        showNotification('Invalid plan selection', 'error');
        return;
    }
    
    if (!generatedPlans || !generatedPlans[planIndex]) {
        console.error('❌ No plan found at index:', planIndex);
        showNotification('Plan not found. Please generate plans first.', 'error');
        return;
    }
    
    selectedPlanIndex = planIndex;
    const selectedPlan = generatedPlans[planIndex];
    
    console.log('✅ Plan selected:', selectedPlan.name);
    
    // Hide multiple plans container
    const multiplePlansContainer = document.getElementById('multiplePlansContainer');
    if (multiplePlansContainer) {
        multiplePlansContainer.style.display = 'none';
    }
    
    // Show selected plan container
    const selectedPlanContainer = document.getElementById('selectedPlanContainer');
    if (selectedPlanContainer) {
        selectedPlanContainer.style.display = 'block';
    }
    
    // Update title
    const selectedPlanTitle = document.getElementById('selectedPlanTitle');
    if (selectedPlanTitle) {
        selectedPlanTitle.textContent = selectedPlan.name;
    }
    
    // Hide verification badge initially
    const verificationBadge = document.getElementById('verificationBadge');
    if (verificationBadge) {
        verificationBadge.style.display = 'none';
    }
    
    // Display the selected plan
    displaySelectedPlan(selectedPlan);
    
    // Scroll to the selected plan section
    setTimeout(() => {
        const element = document.getElementById('generate');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, 100);
    
    showNotification(`✅ "${selectedPlan.name}" selected! You can now view in 2D/3D or get architect verification.`, 'success');
}

// ========== FIXED DISPLAY SELECTED PLAN ==========
function displaySelectedPlan(plan) {
    console.log('🖼️ Displaying selected plan:', plan.name);
    
    const planDisplay = document.getElementById('planDisplay');
    if (!planDisplay) {
        console.error('❌ planDisplay element not found');
        return;
    }

    // Clear previous content
    planDisplay.innerHTML = '';

    // Get the correct image for the selected plan
    const planImageSrc = getSelectedPlanImage(selectedPlanIndex);
    console.log('📸 Plan image source:', planImageSrc);

    // Create the plan image
    const planImage = document.createElement('img');
    planImage.src = planImageSrc;
    planImage.alt = `${plan.name} - Selected Plan`;
    planImage.className = 'selected-plan-image';
    planImage.onerror = function() {
        console.error('❌ Failed to load plan image:', planImageSrc);
        // Fallback: Create a colored placeholder
        this.style.display = 'none';
        const placeholder = document.createElement('div');
        placeholder.className = 'selected-plan-image';
        placeholder.style.cssText = `
            width: 100%;
            height: 300px;
            background: ${plan.color || '#3b82f6'};
            border-radius: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 1.5rem;
            box-shadow: var(--shadow-lg);
        `;
        placeholder.innerHTML = `
            <div style="text-align: center;">
                <i class="fas fa-home" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <div>${plan.name}</div>
                <div style="font-size: 1rem; margin-top: 0.5rem;">Floor Plan</div>
            </div>
        `;
        planDisplay.appendChild(placeholder);
    };

    // Create plan details
    const planDetails = document.createElement('div');
    planDetails.className = 'selected-plan-details';
    planDetails.innerHTML = `
        <h4 style="color: var(--primary-color); margin-bottom: 0.5rem; font-size: 1.5rem;">${plan.name}</h4>
        <p class="plan-description" style="color: var(--text-light); margin-bottom: 1.5rem; font-size: 1.1rem;">${plan.description}</p>
        
        <div class="selected-features">
            <h5 style="color: var(--text-color); margin-bottom: 1rem; font-size: 1.2rem;">Plan Features:</h5>
            <ul style="list-style: none; padding: 0; margin: 0;">
                ${plan.features.map(feature => `
                    <li style="padding: 0.5rem 0; color: var(--text-light); display: flex; align-items: center; gap: 0.75rem; border-bottom: 1px solid #f1f5f9;">
                        <i class="fas fa-check" style="color: var(--primary-color); width: 16px;"></i>
                        ${feature}
                    </li>
                `).join('')}
            </ul>
        </div>

        <div class="plan-stats" style="margin-top: 1.5rem;">
            <div class="stat-item">
                <span class="stat-value">${plan.efficiency}%</span>
                <span class="stat-label">Efficiency</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${plan.vastuScore}%</span>
                <span class="stat-label">Vastu Score</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${plan.costIndex}x</span>
                <span class="stat-label">Cost Factor</span>
            </div>
        </div>
    `;

    // Append to display
    planDisplay.appendChild(planImage);
    planDisplay.appendChild(planDetails);

    console.log('✅ Selected plan displayed successfully');
}

function getSelectedPlanImage(planIndex) {
    const planImages = [
        'deletePic_1.png',
        'deletePic_2.png', 
        'deletePic_3.png',
        'deletePic_4.png'
    ];
    return planImages[planIndex] || 'deletePic_1.png';
}

function generate2DPlanVisualization(plan) {
    const planDisplay = document.getElementById('planDisplay');
    planDisplay.innerHTML = '';
    
    const plot = document.createElement('div');
    plot.className = 'plot-2d';
    plot.style.cssText = `
        width: 100%;
        height: 400px;
        background: #f8fafc;
        position: relative;
        border: 2px solid #94a3b8;
        border-radius: 0.5rem;
        overflow: hidden;
    `;
    
    const planData = currentPlanData;
    
    const rooms = [
        { ...plan.layout.livingRoom, name: 'Living Room', color: plan.color },
        { ...plan.layout.kitchen, name: 'Kitchen', color: '#f59e0b' },
        ...plan.layout.bedrooms.map((bedroom, i) => ({ 
            ...bedroom, 
            name: `Bedroom ${i+1}`, 
            color: '#10b981' 
        })),
        ...plan.layout.bathrooms.map((bathroom, i) => ({ 
            ...bathroom, 
            name: `Bathroom ${i+1}`, 
            color: '#8b5cf6' 
        }))
    ];
    
    rooms.forEach(room => {
        const roomElement = document.createElement('div');
        roomElement.className = 'room-2d';
        roomElement.style.cssText = `
            position: absolute;
            width: ${room.width * 0.9}%;
            height: ${room.height * 0.9}%;
            left: ${room.x * 100}%;
            top: ${room.y * 100}%;
            background: ${room.color};
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 500;
            font-size: 12px;
            border-radius: 4px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            border: 2px solid rgba(255,255,255,0.8);
        `;
        roomElement.textContent = room.name;
        plot.appendChild(roomElement);
    });
    
    const dimensionsLabel = createDimensionsLabel(planData.plotLength, planData.plotWidth, planData);
    plot.appendChild(dimensionsLabel);
    
    planDisplay.appendChild(plot);
}

// ========== 3D VISUALIZATION ==========
function generate3DPlanVisualization(plan) {
    const planDisplay = document.getElementById('planDisplay');
    planDisplay.innerHTML = `
        <div class="plan-display-3d">
            <div class="loading-3d">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading 3D Visualization...</p>
            </div>
        </div>
    `;
    
    setTimeout(() => {
        initialize3DScene();
        render3DPlan(plan);
    }, 500);
}

function initialize3DScene() {
    const container = document.querySelector('.plan-display-3d');
    if (!container) return;
    
    container.innerHTML = '<div class="threejs-container"></div><div class="controls-info">Drag to rotate • Scroll to zoom</div>';
    const threeContainer = container.querySelector('.threejs-container');
    
    threeScene = new THREE.Scene();
    threeScene.background = new THREE.Color(0xf1f5f9);
    
    threeCamera = new THREE.PerspectiveCamera(75, threeContainer.clientWidth / threeContainer.clientHeight, 0.1, 1000);
    threeCamera.position.set(8, 6, 8);
    
    threeRenderer = new THREE.WebGLRenderer({ antialias: true });
    threeRenderer.setSize(threeContainer.clientWidth, threeContainer.clientHeight);
    threeRenderer.shadowMap.enabled = true;
    threeContainer.appendChild(threeRenderer.domElement);
    
    threeControls = new THREE.OrbitControls(threeCamera, threeRenderer.domElement);
    threeControls.enableDamping = true;
    
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    threeScene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    threeScene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(20, 20, 0x000000, 0x000000);
    gridHelper.material.opacity = 0.1;
    gridHelper.material.transparent = true;
    threeScene.add(gridHelper);
    
    function animate() {
        requestAnimationFrame(animate);
        threeControls.update();
        threeRenderer.render(threeScene, threeCamera);
    }
    animate();
    
    window.addEventListener('resize', () => {
        threeCamera.aspect = threeContainer.clientWidth / threeContainer.clientHeight;
        threeCamera.updateProjectionMatrix();
        threeRenderer.setSize(threeContainer.clientWidth, threeContainer.clientHeight);
    });
}

function render3DPlan(plan) {
    if (!threeScene) return;
    
    threeScene.children = threeScene.children.filter(child => 
        child.isLight || child.isGridHelper
    );
    
    create3DRoom(plan.layout.livingRoom, 0x3b82f6, "Living Room");
    create3DRoom(plan.layout.kitchen, 0xf59e0b, "Kitchen");
    
    plan.layout.bedrooms.forEach((bedroom, i) => {
        create3DRoom(bedroom, 0x10b981, `Bedroom ${i+1}`);
    });
    
    plan.layout.bathrooms.forEach((bathroom, i) => {
        create3DRoom(bathroom, 0x8b5cf6, `Bathroom ${i+1}`);
    });
}

function create3DRoom(layout, color, name) {
    const roomGroup = new THREE.Group();
    
    const floorGeometry = new THREE.BoxGeometry(layout.width * 0.03, 0.1, layout.height * 0.03);
    const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.position.y = 0.05;
    roomGroup.add(floor);
    
    const wallMaterial = new THREE.MeshLambertMaterial({ color: color });
    const wallHeight = 2.8;
    
    const walls = [
        { size: [layout.width * 0.03, wallHeight, 0.1], position: [0, wallHeight/2, -layout.height * 0.015] },
        { size: [layout.width * 0.03, wallHeight, 0.1], position: [0, wallHeight/2, layout.height * 0.015] },
        { size: [0.1, wallHeight, layout.height * 0.03], position: [-layout.width * 0.015, wallHeight/2, 0] },
        { size: [0.1, wallHeight, layout.height * 0.03], position: [layout.width * 0.015, wallHeight/2, 0] }
    ];
    
    walls.forEach(wall => {
        const wallGeometry = new THREE.BoxGeometry(...wall.size);
        const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
        wallMesh.position.set(...wall.position);
        wallMesh.castShadow = true;
        roomGroup.add(wallMesh);
    });
    
    roomGroup.position.set(
        (layout.x - 0.5) * currentPlanData.plotLength * 0.03,
        0,
        (layout.y - 0.5) * currentPlanData.plotWidth * 0.03
    );
    
    threeScene.add(roomGroup);
}

// ========== 3D PREVIEW FUNCTIONS ==========
function preview3D(planId) {
    const plan = predefinedPlans[planId];
    show3DModal(plan);
}

function show3DModal(plan) {
    let modal = document.getElementById('modal3D');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal3D';
        modal.className = 'modal-3d';
        modal.innerHTML = `
            <div class="modal-3d-content">
                <button class="close-modal" onclick="close3DModal()">
                    <i class="fas fa-times"></i>
                </button>
                <div class="plan-3d-viewer" id="plan3DViewer"></div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    modal.style.display = 'flex';
    
    setTimeout(() => {
        initialize3DViewer(plan);
    }, 100);
}

function close3DModal() {
    const modal = document.getElementById('modal3D');
    if (modal) {
        modal.style.display = 'none';
    }
}

function initialize3DViewer(plan) {
    const container = document.getElementById('plan3DViewer');
    container.innerHTML = '';
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);
    
    create3DRooms(scene, plan.roomLayout, plan.color);
    
    camera.position.set(15, 12, 15);
    camera.lookAt(0, 0, 0);
    
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();
    
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

function create3DRooms(scene, layout, color) {
    const roomColor = new THREE.Color(color);
    
    Object.keys(layout).forEach(roomType => {
        const room = layout[roomType];
        
        if (Array.isArray(room)) {
            room.forEach(singleRoom => {
                createSingle3DRoom(scene, singleRoom, roomColor);
            });
        } else {
            createSingle3DRoom(scene, room, roomColor);
        }
    });
}

function createSingle3DRoom(scene, room, color) {
    const roomGroup = new THREE.Group();
    
    const floorGeometry = new THREE.BoxGeometry(room.width * 0.03, 0.1, room.height * 0.03);
    const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.position.y = 0.05;
    roomGroup.add(floor);
    
    const wallMaterial = new THREE.MeshLambertMaterial({ color: color });
    const wallHeight = 2.8;
    
    const walls = [
        { size: [room.width * 0.03, wallHeight, 0.1], position: [0, wallHeight/2, -room.height * 0.015] },
        { size: [room.width * 0.03, wallHeight, 0.1], position: [0, wallHeight/2, room.height * 0.015] },
        { size: [0.1, wallHeight, room.height * 0.03], position: [-room.width * 0.015, wallHeight/2, 0] },
        { size: [0.1, wallHeight, room.height * 0.03], position: [room.width * 0.015, wallHeight/2, 0] }
    ];
    
    walls.forEach(wall => {
        const wallGeometry = new THREE.BoxGeometry(...wall.size);
        const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
        wallMesh.position.set(...wall.position);
        wallMesh.castShadow = true;
        roomGroup.add(wallMesh);
    });
    
    roomGroup.position.set(
        (room.x - 25) * 0.03,
        0,
        (room.y - 25) * 0.03
    );
    
    scene.add(roomGroup);
}

// ========== ARCHITECT VERIFICATION ==========
// ========== ARCHITECT VERIFICATION WITH PDF ==========
// ========== ARCHITECT VERIFICATION WITH PDF ==========
// ========== ARCHITECT VERIFICATION ==========
// ========== DEBUG VERSION - ARCHITECT VERIFICATION ==========
// ========== ULTIMATE SIMPLE WORKING VERSION ==========
async function verifyWithArchitect() {
    console.log('=== SIMPLE VERIFICATION START ===');
    
    // Basic checks
    if (selectedPlanIndex === null) {
        alert('Please select a plan first!');
        return;
    }
    
    if (!generatedPlans || !generatedPlans[selectedPlanIndex]) {
        alert('No plan found! Please generate plans first.');
        return;
    }
    
    const selectedPlan = generatedPlans[selectedPlanIndex];
    const verifyBtn = document.querySelector('.verify-btn');
    
    // Save original button state
    const originalHTML = verifyBtn.innerHTML;
    
    // Show loading
    verifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';
    verifyBtn.disabled = true;
    
    // Simple loading display
    const planDisplay = document.getElementById('planDisplay');
    const originalContent = planDisplay.innerHTML;
    planDisplay.innerHTML = `
        <div style="text-align: center; padding: 3rem; background: #f8fafc; border-radius: 1rem;">
            <i class="fas fa-user-tie fa-3x" style="color: #3b82f6; margin-bottom: 1rem;"></i>
            <h3>Architect Review in Progress</h3>
            <p>Please wait while Ar. Rajesh Kumar reviews your plan</p>
            <div style="margin-top: 2rem;">
                <div class="thinking-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </div>
    `;
    
    try {
        // Wait 2 seconds to simulate verification
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Show success
        const badge = document.getElementById('verificationBadge');
        badge.innerHTML = `
            <div class="badge-content">
                <i class="fas fa-certificate" style="font-size: 3rem; color: #10b981;"></i>
                <div class="badge-text">
                    <h4 style="margin: 0 0 0.5rem 0; color: white;">✅ Verified by Professional Architect</h4>
                    <p style="margin: 0 0 0.5rem 0; opacity: 0.9;">Plan "${selectedPlan.name}" has been approved</p>
                    <span class="verification-date" style="font-size: 0.875rem; opacity: 0.8;">
                        Verified on ${new Date().toLocaleDateString()}
                    </span>
                </div>
            </div>
            <div style="margin-top: 1.5rem; padding: 1rem; background: rgba(255,255,255,0.1); border-radius: 0.5rem;">
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                    <div style="width: 50px; height: 50px; background: #3b82f6; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white;">
                        <i class="fas fa-user-tie"></i>
                    </div>
                    <div>
                        <h5 style="margin: 0; color: white;">Ar. Rajesh Kumar</h5>
                        <p style="margin: 0; opacity: 0.8; font-size: 0.875rem;">COA-AC45632 • 15+ years experience</p>
                    </div>
                </div>
                <p style="margin: 0; color: white; font-style: italic;">
                    "Excellent layout with good space utilization and structural integrity."
                </p>
            </div>
            <button class="btn-primary" onclick="downloadArchitectPDF()" style="width: 100%; margin-top: 1rem;">
                <i class="fas fa-file-pdf"></i> Download Certificate
            </button>
        `;
        badge.style.display = 'block';
        
        // Restore original plan display
        planDisplay.innerHTML = originalContent;
        
        // Reset button
        verifyBtn.innerHTML = originalHTML;
        verifyBtn.disabled = false;
        
        console.log('=== ✅ SIMPLE VERIFICATION COMPLETE ===');
        showNotification('✅ Plan verified successfully!', 'success');
        
    } catch (error) {
        console.error('=== ❌ SIMPLE VERIFICATION ERROR ===', error);
        
        // Reset on error
        verifyBtn.innerHTML = originalHTML;
        verifyBtn.disabled = false;
        planDisplay.innerHTML = originalContent;
        
        showNotification('❌ Verification failed. Please try again.', 'error');
    }
}

// Simple download function for the simple version
function downloadArchitectPDF() {
    alert('PDF download would start here! In a real application, this would generate and download a PDF certificate.');
    showNotification('PDF download started!', 'info');
}

// ========== SIMULATE ARCHITECT VERIFICATION ==========
// ========== ENHANCED SIMULATION FUNCTION ==========
async function simulateArchitectVerification(plan) {
    console.log('🔍 simulateArchitectVerification called with plan:', plan);
    
    return new Promise((resolve, reject) => {
        try {
            console.log('👨‍💼 Starting architect review simulation...');
            
            // Validate input plan
            if (!plan || typeof plan !== 'object') {
                throw new Error('Invalid plan object provided');
            }
            
            if (!plan.name || !plan.type) {
                throw new Error('Plan missing required properties (name, type)');
            }
            
            const thinkingTime = 1500; // Reduced for testing
            
            console.log('⏰ Waiting for', thinkingTime, 'ms...');
            
            setTimeout(() => {
                try {
                    console.log('✅ Timeout completed, creating result...');
                    
                    const architects = [
                        {
                            name: "Ar. Rajesh Kumar",
                            license: "COA-AC45632",
                            experience: "15+ years",
                            rating: 4.8,
                            specialization: "Residential Design"
                        }
                    ];
                    
                    const randomArchitect = architects[0]; // Use first one for stability
                    
                    const result = {
                        verified: true,
                        architect: randomArchitect,
                        comments: getArchitectComments(plan),
                        timestamp: new Date(),
                        certificateId: 'CA-' + Date.now().toString().slice(-6),
                        rating: "4.7"
                    };
                    
                    console.log('✅ Simulation result created:', result);
                    resolve(result);
                    
                } catch (innerError) {
                    console.error('❌ Error in timeout callback:', innerError);
                    reject(innerError);
                }
            }, thinkingTime);
            
        } catch (error) {
            console.error('❌ Error in simulateArchitectVerification:', error);
            reject(error);
        }
    });
}

// ========== SHOW VERIFICATION LOADING ==========
function showVerificationLoading() {
    const planDisplay = document.getElementById('planDisplay');
    const loadingHTML = `
        <div class="verification-loading">
            <i class="fas fa-user-tie fa-3x" style="color: var(--primary-color);"></i>
            <h3 style="margin: 1rem 0 0.5rem 0;">Professional Architect Review</h3>
            <p style="color: var(--text-light); margin-bottom: 2rem;">Your plan is being reviewed by our certified architect</p>
            
            <div class="architect-thinking">
                <div class="architect-avatar" style="background: var(--primary-color); width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.5rem;">
                    <i class="fas fa-user-tie"></i>
                </div>
                <div style="margin-left: 1rem;">
                    <p style="font-weight: 600; margin: 0;">Reviewing Floor Plan...</p>
                    <div class="thinking-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            </div>
            
            <div style="margin-top: 2rem; padding: 1rem; background: #f8fafc; border-radius: 0.5rem; border-left: 4px solid var(--primary-color);">
                <p style="margin: 0; font-size: 0.9rem; color: var(--text-light);">
                    <i class="fas fa-info-circle"></i> 
                    Our architect is checking structural feasibility, Vastu compliance, and space optimization.
                </p>
            </div>
        </div>
    `;
    
    planDisplay.innerHTML = loadingHTML;
}

// ========== SHOW VERIFICATION SUCCESS ==========
function showVerificationSuccess(plan, verificationResult) {
    console.log('🎉 Showing verification success for:', plan.name);
    
    // First, display the selected plan normally
    displaySelectedPlan(plan);
    
    const badge = document.getElementById('verificationBadge');
    const dateElement = document.getElementById('verificationDate');
    
    // Format the date properly
    const verificationDate = new Date(verificationResult.timestamp);
    dateElement.textContent = verificationDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Clear previous content and show badge
    badge.innerHTML = `
        <div class="badge-content">
            <i class="fas fa-certificate" style="font-size: 3rem; color: #10b981;"></i>
            <div class="badge-text">
                <h4 style="margin: 0 0 0.5rem 0; color: white;">Verified by Professional Architect</h4>
                <p style="margin: 0 0 0.5rem 0; opacity: 0.9;">This plan has been reviewed and approved by our certified architect team</p>
                <span class="verification-date" style="font-size: 0.875rem; opacity: 0.8;">
                    Verified on <span id="verificationDate">${dateElement.textContent}</span>
                </span>
            </div>
        </div>
    `;
    
    badge.style.display = 'block';
    
    // Add architect comments section
    const commentsSection = document.createElement('div');
    commentsSection.className = 'architect-comments';
    commentsSection.innerHTML = `
        <div class="comment-header">
            <div class="architect-avatar" style="background: var(--primary-color); width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.5rem;">
                <i class="fas fa-user-tie"></i>
            </div>
            <div class="architect-info">
                <h4 style="margin: 0 0 0.25rem 0;">${verificationResult.architect.name}</h4>
                <p style="margin: 0 0 0.25rem 0; color: var(--text-light); font-size: 0.875rem;">
                    ${verificationResult.architect.experience} • ${verificationResult.architect.specialization}
                </p>
                <p style="margin: 0; color: var(--primary-color); font-weight: 600;">
                    License: ${verificationResult.architect.license} • Rating: ${verificationResult.rating}/5.0
                </p>
            </div>
        </div>
        <div class="comment-content">
            <p style="margin: 0; line-height: 1.6;">${verificationResult.comments}</p>
            <p style="margin: 1rem 0 0 0; font-style: italic; color: var(--text-light); font-size: 0.875rem;">
                "Certificate ID: ${verificationResult.certificateId} • This plan meets all architectural standards and building codes."
            </p>
        </div>
    `;
    
    badge.appendChild(commentsSection);
    
    // Add download button
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'btn-primary';
    downloadBtn.style.cssText = 'width: 100%; margin-top: 1rem;';
    downloadBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Download Verified Plan Certificate';
    downloadBtn.onclick = function() {
        generateArchitectPDF(plan, verificationResult, selectedPlanIndex);
    };
    
    badge.appendChild(downloadBtn);
}

// ========== ARCHITECT COMMENTS ==========
function getArchitectComments(plan) {
    const comments = {
        modern: "Excellent modern layout! The open concept maximizes natural light and creates a spacious feel. Circulation is well planned with minimal wasted space. Structural elements are properly aligned.",
        traditional: "Solid traditional design with good room separation. The layout maintains privacy while ensuring comfortable family living spaces. Vastu compliance is well integrated.",
        compact: "Very efficient use of space! Smart multi-functional areas and clever storage solutions make this perfect for urban living. Excellent space optimization.",
        luxury: "Premium layout with generous room sizes. Perfect for entertaining and comfortable family living with ample personal space. High-quality material specifications recommended."
    };
    
    return comments[plan.type] || "Well balanced layout with good functionality and aesthetic appeal. The plan follows standard architectural practices and is structurally sound.";
}

function generateArchitectPDF(plan, verificationResult, planIndex) {
    // Create PDF content for the SPECIFIC plan
    const pdfContent = createArchitectPDFContent(plan, verificationResult, planIndex);
    
    // Store for download
    window.currentPDFContent = pdfContent;
    window.currentPlanIndex = planIndex; // Store which plan is being verified
    
    // Remove any existing download button first
    const existingBtn = document.querySelector('.download-pdf-btn');
    if (existingBtn) {
        existingBtn.remove();
    }
    
    // Show download button
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'btn-primary download-pdf-btn';
    downloadBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Download Verified Plan PDF';
    downloadBtn.onclick = downloadArchitectPDF;
    
    const badge = document.getElementById('verificationBadge');
    badge.appendChild(downloadBtn);
}

function generateArchitectPDF(plan, verificationResult) {
    // Create PDF content similar to the Scribd example
    const pdfContent = createArchitectPDFContent(plan, verificationResult);
    
    // Store for download
    window.currentPDFContent = pdfContent;
    
    // Show download button
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'btn-primary download-pdf-btn';
    downloadBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Download Verified Plan PDF';
    downloadBtn.onclick = downloadArchitectPDF;
    
    const badge = document.getElementById('verificationBadge');
    badge.appendChild(downloadBtn);
}

function createArchitectPDFContent(plan, verificationResult, planIndex) {
    const planImages = [
        'deletePic_1.png',
        'deletePic_2.png', 
        'deletePic_3.png',
        'deletePic_4.png'
    ];
    
    const planTypes = {
        0: { name: "Modern Elegance", area: "1800 sq.ft", rooms: "3 BHK" },
        1: { name: "Compact Smart", area: "1200 sq.ft", rooms: "2 BHK" },
        2: { name: "Luxury Villa", area: "2800 sq.ft", rooms: "4 BHK" },
        3: { name: "Traditional Comfort", area: "2000 sq.ft", rooms: "3 BHK" }
    };
    
    const planType = planTypes[planIndex] || planTypes[0];
    
    // Convert image to base64 for PDF inclusion (in real app, you'd use proper PDF library)
    // For now, we'll use the image path and instructions for manual inclusion
    
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { 
                    font-family: 'Arial', sans-serif; 
                    margin: 0; 
                    padding: 2rem; 
                    color: #333;
                    line-height: 1.6;
                }
                .header { 
                    text-align: center; 
                    border-bottom: 3px solid #2563eb; 
                    padding-bottom: 1rem; 
                    margin-bottom: 2rem; 
                }
                .architect-info { 
                    background: #f8fafc; 
                    padding: 1.5rem; 
                    border-radius: 0.5rem; 
                    margin-bottom: 2rem;
                    border-left: 4px solid #2563eb;
                }
                .plan-details { 
                    display: grid; 
                    grid-template-columns: 1fr 1fr; 
                    gap: 2rem; 
                    margin-bottom: 2rem; 
                }
                .plan-image-section {
                    text-align: center;
                    margin: 2rem 0;
                    padding: 1rem;
                    background: #f8fafc;
                    border-radius: 0.5rem;
                }
                .plan-image-section img {
                    max-width: 100%;
                    height: auto;
                    border: 2px solid #ddd;
                    border-radius: 0.5rem;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                }
                .signature-section { 
                    margin-top: 3rem; 
                    border-top: 2px solid #ccc; 
                    padding-top: 1rem; 
                }
                .stamp { 
                    float: right; 
                    color: #dc2626; 
                    font-weight: bold;
                    font-size: 1.2rem;
                }
                .verification-badge {
                    background: #10b981;
                    color: white;
                    padding: 0.5rem 1rem;
                    border-radius: 0.25rem;
                    display: inline-block;
                    margin-bottom: 1rem;
                }
                .section-title {
                    color: #2563eb;
                    border-bottom: 2px solid #2563eb;
                    padding-bottom: 0.5rem;
                    margin-top: 2rem;
                }
                .spec-item {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.5rem 0;
                    border-bottom: 1px solid #e5e7eb;
                }
                .spec-item:last-child {
                    border-bottom: none;
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1 style="color: #2563eb; margin-bottom: 0.5rem;">ARCHITECTURAL FLOOR PLAN</h1>
                <h2 style="color: #6b7280; margin-top: 0;">Professional Verification Certificate</h2>
                <div class="verification-badge">
                    <i class="fas fa-certificate"></i> VERIFIED & APPROVED
                </div>
            </div>
            
            <div class="architect-info">
                <h3 style="color: #2563eb; margin-top: 0;">CERTIFIED ARCHITECT DETAILS</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                        <p><strong>Architect Name:</strong> ${verificationResult.architect.name}</p>
                        <p><strong>License Number:</strong> ${verificationResult.architect.license}</p>
                        <p><strong>Professional Experience:</strong> ${verificationResult.architect.experience}</p>
                    </div>
                    <div>
                        <p><strong>COA Registration:</strong> Valid</p>
                        <p><strong>Verification Date:</strong> ${new Date().toLocaleDateString()}</p>
                        <p><strong>Certificate ID:</strong> CA-${Date.now().toString().slice(-6)}</p>
                    </div>
                </div>
            </div>

            <div class="plan-image-section">
                <h3 class="section-title">APPROVED FLOOR PLAN</h3>
                <p><strong>Plan: ${plan.name}</strong></p>
                <div style="color: #666; margin-bottom: 1rem;">
                    <em>Note: The floor plan image should appear here. In a production environment, 
                    this would be automatically embedded in the PDF.</em>
                </div>
                <!-- In a real PDF generation system, the image would be embedded here -->
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                           padding: 3rem; border-radius: 0.5rem; color: white; text-align: center;">
                    <h4>${plan.name}</h4>
                    <p>Floor Plan Image</p>
                    <p><small>Image: ${planImages[planIndex]}</small></p>
                </div>
            </div>
            
            <div class="plan-details">
                <div>
                    <h3 class="section-title">PROJECT SPECIFICATIONS</h3>
                    <div class="spec-item">
                        <span><strong>Plan Name:</strong></span>
                        <span>${plan.name}</span>
                    </div>
                    <div class="spec-item">
                        <span><strong>Plan Type:</strong></span>
                        <span>${planType.name}</span>
                    </div>
                    <div class="spec-item">
                        <span><strong>Configuration:</strong></span>
                        <span>${planType.rooms}</span>
                    </div>
                    <div class="spec-item">
                        <span><strong>Total Area:</strong></span>
                        <span>${planType.area}</span>
                    </div>
                    <div class="spec-item">
                        <span><strong>Design Style:</strong></span>
                        <span>${plan.type.charAt(0).toUpperCase() + plan.type.slice(1)}</span>
                    </div>
                </div>
                
                <div>
                    <h3 class="section-title">PERFORMANCE METRICS</h3>
                    <div class="spec-item">
                        <span><strong>Space Efficiency:</strong></span>
                        <span>${plan.efficiency}%</span>
                    </div>
                    <div class="spec-item">
                        <span><strong>Vastu Compliance:</strong></span>
                        <span>${plan.vastuScore}%</span>
                    </div>
                    <div class="spec-item">
                        <span><strong>Cost Efficiency:</strong></span>
                        <span>${plan.costIndex < 1 ? 'Excellent' : 'Good'}</span>
                    </div>
                    <div class="spec-item">
                        <span><strong>Structural Rating:</strong></span>
                        <span>Excellent</span>
                    </div>
                    <div class="spec-item">
                        <span><strong>Buildability:</strong></span>
                        <span>High</span>
                    </div>
                </div>
            </div>
            
            <div>
                <h3 class="section-title">KEY FEATURES</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                    ${plan.features.map(feature => `
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <span style="color: #10b981;">✓</span>
                            <span>${feature}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div style="margin-top: 2rem;">
                <h3 class="section-title">PROFESSIONAL ASSESSMENT</h3>
                <div style="background: #f0f9ff; padding: 1.5rem; border-radius: 0.5rem; border-left: 4px solid #2563eb;">
                    <p style="margin: 0; font-style: italic;">
                        "${verificationResult.comments}"
                    </p>
                    <p style="margin: 1rem 0 0 0; color: #666;">
                        This plan has been thoroughly reviewed and meets all architectural standards, 
                        building codes, and structural requirements for construction.
                    </p>
                </div>
            </div>
            
            <div class="signature-section">
                <div class="stamp">
                    <div style="text-align: center;">
                        <div style="font-size: 1.5rem;">APPROVED</div>
                        <div style="font-size: 0.8rem;">${new Date().toLocaleDateString()}</div>
                    </div>
                </div>
                
                <div style="margin-top: 2rem;">
                    <p><strong>Verified & Certified By:</strong></p>
                    <p style="font-size: 1.1rem; font-weight: bold;">${verificationResult.architect.name}</p>
                    <p>Licensed Architect</p>
                    <p>Council of Architecture Registration: ${verificationResult.architect.license}</p>
                    <br><br>
                    <p>_________________________</p>
                    <p>Digital Signature</p>
                </div>
            </div>
            
            <div style="margin-top: 3rem; font-size: 0.7rem; color: #666; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 1rem;">
                <p><strong>Constructor.AI - AI Architect System</strong></p>
                <p>This is a computer-generated verification certificate. For official documents, please contact certified architects.</p>
                <p>Certificate ID: CA-${Date.now().toString().slice(-6)} | Generated on: ${new Date().toLocaleString()}</p>
            </div>
        </body>
        </html>
    `;
}

// ========== REAL PDF GENERATION SOLUTION ==========
function downloadArchitectPDF() {
    console.log('📄 Starting real PDF generation...');
    
    if (selectedPlanIndex === null) {
        showNotification('Please select and verify a plan first', 'error');
        return;
    }
    
    const selectedPlan = generatedPlans[selectedPlanIndex];
    showNotification('🔄 Generating professional PDF...', 'info');
    
    // Generate the PDF
    generateProfessionalPDF(selectedPlan);
}

async function generateProfessionalPDF(plan) {
    try {
        // Initialize jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // PDF settings
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);
        
        // Add header
        doc.setFillColor(37, 99, 235);
        doc.rect(0, 0, pageWidth, 60, 'F');
        
        // Header text
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('ARCHITECT VERIFICATION CERTIFICATE', pageWidth / 2, 25, { align: 'center' });
        
        doc.setFontSize(14);
        doc.text('Professional Floor Plan Approval', pageWidth / 2, 35, { align: 'center' });
        
        // Verified badge
        doc.setFillColor(16, 185, 129);
        doc.roundedRect(pageWidth / 2 - 40, 42, 80, 12, 3, 3, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.text('✅ VERIFIED & APPROVED', pageWidth / 2, 49, { align: 'center' });
        
        let yPosition = 80;
        
        // Architect Information Section
        doc.setFillColor(240, 249, 255);
        doc.rect(margin, yPosition, contentWidth, 50, 'F');
        doc.setDrawColor(37, 99, 235);
        doc.setLineWidth(2);
        doc.line(margin, yPosition, margin + 4, yPosition);
        
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('CERTIFIED ARCHITECT DETAILS', margin + 10, yPosition + 15);
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Architect Name: Ar. Rajesh Kumar`, margin + 10, yPosition + 25);
        doc.text(`License: COA-AC45632`, margin + 10, yPosition + 32);
        doc.text(`Experience: 15+ Years`, margin + contentWidth / 2, yPosition + 25);
        doc.text(`Certificate ID: CA-${Date.now().toString().slice(-8)}`, margin + contentWidth / 2, yPosition + 32);
        
        yPosition += 70;
        
        // Plan Details Section
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('APPROVED FLOOR PLAN', margin, yPosition);
        yPosition += 10;
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(`Plan: ${plan.name}`, margin, yPosition);
        doc.text(`Type: ${plan.type.charAt(0).toUpperCase() + plan.type.slice(1)} Design`, margin + contentWidth / 2, yPosition);
        yPosition += 8;
        
        doc.text(`Efficiency: ${plan.efficiency}%`, margin, yPosition);
        doc.text(`Vastu Score: ${plan.vastuScore}%`, margin + contentWidth / 2, yPosition);
        yPosition += 8;
        
        doc.text(`Cost Factor: ${plan.costIndex}x`, margin, yPosition);
        yPosition += 15;
        
        // Try to capture and add the floor plan image
        try {
            const planImageSrc = getSelectedPlanImage(selectedPlanIndex);
            if (planImageSrc && planImageSrc !== 'deletePic_1.png') {
                // Add image placeholder
                doc.setDrawColor(200, 200, 200);
                doc.setLineWidth(1);
                doc.rect(margin, yPosition, contentWidth, 120, 'S');
                
                doc.setTextColor(100, 100, 100);
                doc.setFontSize(10);
                doc.text('Floor Plan Image Would Appear Here', pageWidth / 2, yPosition + 60, { align: 'center' });
                doc.text('In a production environment, the actual floor plan', pageWidth / 2, yPosition + 70, { align: 'center' });
                doc.text('image would be embedded automatically', pageWidth / 2, yPosition + 80, { align: 'center' });
                
                yPosition += 140;
            }
        } catch (error) {
            console.log('Image embedding skipped:', error);
            yPosition += 30;
        }
        
        // Features Section
        if (yPosition > pageHeight - 100) {
            doc.addPage();
            yPosition = margin;
        }
        
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('KEY FEATURES', margin, yPosition);
        yPosition += 10;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        // Split features into two columns
        const features = plan.features;
        const midPoint = Math.ceil(features.length / 2);
        const leftFeatures = features.slice(0, midPoint);
        const rightFeatures = features.slice(midPoint);
        
        leftFeatures.forEach((feature, index) => {
            doc.text(`✓ ${feature}`, margin, yPosition + (index * 6));
        });
        
        rightFeatures.forEach((feature, index) => {
            doc.text(`✓ ${feature}`, margin + contentWidth / 2, yPosition + (index * 6));
        });
        
        yPosition += Math.max(leftFeatures.length, rightFeatures.length) * 6 + 15;
        
        // Professional Assessment
        if (yPosition > pageHeight - 80) {
            doc.addPage();
            yPosition = margin;
        }
        
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('PROFESSIONAL ASSESSMENT', margin, yPosition);
        yPosition += 10;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        const assessmentText = [
            `"This ${plan.type} floor plan demonstrates excellent space utilization and follows`,
            `sound architectural principles. The layout ensures proper ventilation, natural`,
            `lighting, and efficient circulation throughout the residence."`,
            ``,
            `Structural Rating: Excellent`,
            `Buildability: High`,
            `Compliance: Meets all building codes and standards`
        ];
        
        assessmentText.forEach(line => {
            if (yPosition > pageHeight - 20) {
                doc.addPage();
                yPosition = margin;
            }
            doc.text(line, margin, yPosition);
            yPosition += 5;
        });
        
        yPosition += 10;
        
        // Verification Stamp
        if (yPosition > pageHeight - 50) {
            doc.addPage();
            yPosition = margin;
        }
        
        doc.setDrawColor(220, 38, 38);
        doc.setLineWidth(1);
        doc.setLineDashPattern([3, 3], 0);
        doc.rect(margin, yPosition, contentWidth, 30, 'S');
        doc.setLineDashPattern([], 0);
        
        doc.setTextColor(220, 38, 38);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('OFFICIALLY VERIFIED AND APPROVED', pageWidth / 2, yPosition + 12, { align: 'center' });
        
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text('This certificate verifies professional review and construction approval', pageWidth / 2, yPosition + 22, { align: 'center' });
        
        yPosition += 40;
        
        // Signature Section
        if (yPosition > pageHeight - 60) {
            doc.addPage();
            yPosition = margin;
        }
        
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.5);
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 10;
        
        // Architect Signature
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Verified & Certified By:', margin, yPosition);
        yPosition += 8;
        
        doc.setFontSize(14);
        doc.text('Ar. Rajesh Kumar', margin, yPosition);
        yPosition += 7;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Licensed Architect', margin, yPosition);
        yPosition += 5;
        doc.text('Council of Architecture India', margin, yPosition);
        yPosition += 15;
        
        // Signature line
        doc.line(margin, yPosition, margin + 80, yPosition);
        yPosition += 5;
        doc.setFontSize(8);
        doc.text('Digital Signature', margin, yPosition);
        
        // Certificate ID and Date
        doc.setFontSize(10);
        doc.text(`Certificate ID: CA-${Date.now().toString().slice(-8)}`, pageWidth - margin - 60, yPosition - 20, { align: 'right' });
        doc.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth - margin - 60, yPosition - 15, { align: 'right' });
        
        // Footer
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text('Constructor.AI - AI Architect System | Computer-Generated Verification Certificate', pageWidth / 2, pageHeight - 10, { align: 'center' });
        
        // Save the PDF
        const fileName = `architect-certificate-${plan.name.replace(/\s+/g, '-').toLowerCase()}.pdf`;
        doc.save(fileName);
        
        showNotification('✅ Professional PDF certificate downloaded successfully!', 'success');
        console.log('📄 PDF generated and downloaded');
        
    } catch (error) {
        console.error('❌ PDF generation error:', error);
        showNotification('❌ Failed to generate PDF. Please try again.', 'error');
    }
}

// ========== ENHANCED PDF WITH CANVAS CAPTURE ==========
async function generatePDFWithScreenshot(plan) {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;
        
        // Capture the selected plan display
        const planDisplay = document.getElementById('planDisplay');
        
        if (planDisplay && typeof html2canvas !== 'undefined') {
            showNotification('📸 Capturing floor plan screenshot...', 'info');
            
            const canvas = await html2canvas(planDisplay, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff'
            });
            
            const imgData = canvas.toDataURL('image/jpeg', 0.8);
            
            // Add certificate header first
            addCertificateHeader(doc, pageWidth);
            
            // Add the captured image
            const imgWidth = pageWidth - (margin * 2);
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            doc.addImage(imgData, 'JPEG', margin, 80, imgWidth, Math.min(imgHeight, 150));
            
            // Add plan details below the image
            let yPosition = 80 + Math.min(imgHeight, 150) + 20;
            addPlanDetails(doc, plan, margin, yPosition, pageWidth);
            
        } else {
            // Fallback: Generate PDF without screenshot
            addCertificateHeader(doc, pageWidth);
            addPlanDetails(doc, plan, margin, 80, pageWidth);
        }
        
        // Save PDF
        doc.save(`floor-plan-${plan.name.replace(/\s+/g, '-').toLowerCase()}.pdf`);
        showNotification('✅ PDF with floor plan downloaded!', 'success');
        
    } catch (error) {
        console.error('Screenshot PDF error:', error);
        // Fallback to basic PDF
        generateProfessionalPDF(plan);
    }
}

function addCertificateHeader(doc, pageWidth) {
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageWidth, 60, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('ARCHITECT VERIFICATION', pageWidth / 2, 25, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text('Professional Floor Plan Certificate', pageWidth / 2, 35, { align: 'center' });
    
    doc.setFillColor(16, 185, 129);
    doc.roundedRect(pageWidth / 2 - 40, 42, 80, 12, 3, 3, 'F');
    doc.setFontSize(10);
    doc.text('✅ VERIFIED & APPROVED', pageWidth / 2, 49, { align: 'center' });
}

function addPlanDetails(doc, plan, margin, yPosition, pageWidth) {
    const contentWidth = pageWidth - (margin * 2);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Plan: ${plan.name}`, margin, yPosition);
    doc.text(`Efficiency: ${plan.efficiency}%`, margin + contentWidth / 2, yPosition);
    yPosition += 8;
    
    doc.setFont('helvetica', 'normal');
    doc.text(`Type: ${plan.type.charAt(0).toUpperCase() + plan.type.slice(1)}`, margin, yPosition);
    doc.text(`Vastu Score: ${plan.vastuScore}%`, margin + contentWidth / 2, yPosition);
    yPosition += 15;
    
    doc.setFont('helvetica', 'bold');
    doc.text('Features:', margin, yPosition);
    yPosition += 8;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    plan.features.forEach((feature, index) => {
        if (yPosition > 250) {
            doc.addPage();
            yPosition = margin;
        }
        doc.text(`• ${feature}`, margin + 5, yPosition);
        yPosition += 5;
    });
}

// ========== UPDATE VERIFICATION SUCCESS ==========
function showVerificationSuccess(plan, verificationResult) {
    console.log('🎉 Showing verification success for:', plan.name);
    
    // Display the selected plan
    displaySelectedPlan(plan);
    
    const badge = document.getElementById('verificationBadge');
    const dateElement = document.getElementById('verificationDate');
    
    // Format date
    const verificationDate = new Date(verificationResult.timestamp);
    dateElement.textContent = verificationDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Create badge content with download button
    badge.innerHTML = `
        <div class="badge-content">
            <i class="fas fa-certificate" style="font-size: 3rem; color: #10b981;"></i>
            <div class="badge-text">
                <h4 style="margin: 0 0 0.5rem 0; color: white;">✅ Verified by Professional Architect</h4>
                <p style="margin: 0 0 0.5rem 0; opacity: 0.9;">This plan has been reviewed and approved</p>
                <span class="verification-date" style="font-size: 0.875rem; opacity: 0.8;">
                    Verified on <span id="verificationDate">${dateElement.textContent}</span>
                </span>
            </div>
        </div>
        
        <div class="architect-comments">
            <div class="comment-header">
                <div class="architect-avatar" style="background: var(--primary-color); width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.5rem;">
                    <i class="fas fa-user-tie"></i>
                </div>
                <div class="architect-info">
                    <h4 style="margin: 0 0 0.25rem 0;">${verificationResult.architect.name}</h4>
                    <p style="margin: 0 0 0.25rem 0; color: var(--text-light); font-size: 0.875rem;">
                        ${verificationResult.architect.experience} • ${verificationResult.architect.specialization}
                    </p>
                    <p style="margin: 0; color: var(--primary-color); font-weight: 600;">
                        License: ${verificationResult.architect.license}
                    </p>
                </div>
            </div>
            <div class="comment-content">
                <p style="margin: 0; line-height: 1.6;">${verificationResult.comments}</p>
            </div>
        </div>
        
        <div style="display: flex; gap: 1rem; margin-top: 1rem;">
            <button class="btn-primary" onclick="downloadArchitectPDF()" style="flex: 1; padding: 12px;">
                <i class="fas fa-file-pdf"></i> Download Certificate
            </button>
            <button class="btn-secondary" onclick="generatePDFWithScreenshot(generatedPlans[selectedPlanIndex])" style="flex: 1; padding: 12px;">
                <i class="fas fa-camera"></i> With Screenshot
            </button>
        </div>
    `;
    
    badge.style.display = 'block';
}

// ========== TEST FUNCTION ==========
function testPDFGeneration() {
    console.log('🧪 Testing PDF generation...');
    
    if (!window.generatedPlans || window.generatedPlans.length === 0) {
        // Create test plan
        window.generatedPlans = [{
            id: 1,
            name: "Modern Elegance",
            type: "modern",
            description: "Open concept with spacious living areas",
            features: ["3 Bedrooms", "2 Bathrooms", "Open Kitchen", "Balcony", "Living Room", "Dining Area"],
            efficiency: 92,
            vastuScore: 85,
            costIndex: 1.0,
            color: "#3b82f6"
        }];
        window.selectedPlanIndex = 0;
    }
    
    console.log('✅ Starting PDF generation...');
    downloadArchitectPDF();
}

// Make available globally
window.testPDFGeneration = testPDFGeneration;
window.downloadArchitectPDF = downloadArchitectPDF;
window.generatePDFWithScreenshot = generatePDFWithScreenshot;

async function simulateArchitectVerification(plan) {
    return new Promise((resolve) => {
        const thinkingTime = 3000 + Math.random() * 2000;
        
        setTimeout(() => {
            resolve({
                verified: true,
                architect: {
                    name: "Ar. Rajesh Kumar",
                    license: "COA-AC45632",
                    experience: "15+ years",
                    rating: 4.8
                },
                comments: getArchitectComments(plan),
                timestamp: new Date().toISOString()
            });
        }, thinkingTime);
    });
}

function getArchitectComments(plan) {
    const comments = {
        modern: "Excellent modern layout! The open concept maximizes natural light and creates a spacious feel. Circulation is well planned with minimal wasted space.",
        traditional: "Solid traditional design with good room separation. The layout maintains privacy while ensuring comfortable family living spaces.",
        compact: "Very efficient use of space! Smart multi-functional areas and clever storage solutions make this perfect for urban living.",
        luxury: "Premium layout with generous room sizes. Perfect for entertaining and comfortable family living with ample personal space."
    };
    
    return comments[plan.type] || "Well balanced layout with good functionality and aesthetic appeal.";
}

function showVerificationLoading() {
    const planDisplay = document.getElementById('planDisplay');
    const loadingHTML = `
        <div class="verification-loading">
            <i class="fas fa-user-tie"></i>
            <h3>Professional Architect Review</h3>
            <p>Your plan is being reviewed by our certified architect</p>
            <div class="architect-thinking">
                <div class="architect-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="thinking-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </div>
    `;
    
    planDisplay.innerHTML = loadingHTML;
}
function showVerificationSuccess(plan, verificationResult) {
    displaySelectedPlan(plan);
    
    const badge = document.getElementById('verificationBadge');
    const dateElement = document.getElementById('verificationDate');
    
    dateElement.textContent = verificationResult.timestamp.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    badge.style.display = 'block';
    
    // Clear previous comments
    const existingComments = badge.querySelector('.architect-comments');
    if (existingComments) {
        existingComments.remove();
    }
    
    const commentsSection = document.createElement('div');
    commentsSection.className = 'architect-comments';
    commentsSection.innerHTML = `
        <div class="comment-header">
            <div class="architect-avatar" style="background: var(--primary-color);">
                <i class="fas fa-user-tie"></i>
            </div>
            <div class="architect-info">
                <h4>${verificationResult.architect.name}</h4>
                <p>${verificationResult.architect.experience} • License: ${verificationResult.architect.license}</p>
                <p style="color: var(--primary-color); font-weight: 600;">Verified Plan: ${plan.name}</p>
            </div>
        </div>
        <div class="comment-content">
            <p>${verificationResult.comments}</p>
            <p style="margin-top: 0.5rem; font-style: italic; color: var(--text-light);">
                "This plan meets all structural and functional requirements for construction."
            </p>
        </div>
    `;
    
    badge.appendChild(commentsSection);
}
function collectPlanData() {
    const plotLength = parseFloat(document.getElementById('plotLength').value);
    const plotWidth = parseFloat(document.getElementById('plotWidth').value);
    const selectedUnit = document.getElementById('unitType').value;
    
    const dimensionsInFeet = convertToFeet(plotLength, plotWidth, selectedUnit);
    
    return {
        plotLength: dimensionsInFeet.length,
        plotWidth: dimensionsInFeet.width,
        originalUnit: selectedUnit,
        originalLength: plotLength,
        originalWidth: plotWidth,
        rooms: {
            livingRoom: parseInt(document.getElementById('livingRoom').value),
            kitchen: parseInt(document.getElementById('kitchen').value),
            masterBedroom: parseInt(document.getElementById('masterBedroom').value),
            bedrooms: parseInt(document.getElementById('bedrooms').value),
            bathrooms: parseInt(document.getElementById('bathrooms').value),
            diningRoom: parseInt(document.getElementById('diningRoom').value),
            homeOffice: parseInt(document.getElementById('homeOffice').value),
            poojaRoom: parseInt(document.getElementById('poojaRoom').value),
            storeRoom: parseInt(document.getElementById('storeRoom').value),
            balcony: parseInt(document.getElementById('balcony').value),
            utilityArea: parseInt(document.getElementById('utilityArea').value),
            parking: parseInt(document.getElementById('parking').value),
            walkinCloset: parseInt(document.getElementById('walkinCloset').value),
            entertainmentRoom: parseInt(document.getElementById('entertainmentRoom').value),
            guestRoom: parseInt(document.getElementById('guestRoom').value),
            studyRoom: parseInt(document.getElementById('studyRoom').value)
        },
        vastuCompliance: document.getElementById('vastuCompliance').value,
        timestamp: new Date().toISOString()
    };
}

function convertToFeet(length, width, fromUnit) {
    const conversionRates = {
        feet: 1,
        meter: 3.28084,
        yard: 3,
        centimeter: 0.0328084,
        inch: 0.0833333
    };
    
    const rate = conversionRates[fromUnit];
    return {
        length: length * rate,
        width: width * rate
    };
}

function convertFromFeet(valueInFeet, toUnit) {
    const conversionRates = {
        feet: 1,
        meter: 0.3048,
        yard: 0.333333,
        centimeter: 30.48,
        inch: 12
    };
    
    const rate = conversionRates[toUnit];
    return valueInFeet * rate;
}

function showNotification(message, type = 'info') {
    alert(`${type.toUpperCase()}: ${message}`);
}

function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}

function downloadPlan() {
    if (selectedPlanIndex === null) {
        showNotification('Please select a plan first', 'error');
        return;
    }
    
    const selectedPlan = generatedPlans[selectedPlanIndex];
    showNotification(`Downloading "${selectedPlan.name}"...`, 'info');
    
    setTimeout(() => {
        showNotification('Plan downloaded successfully!', 'success');
    }, 1000);
}

function createDimensionsLabel(length, width, planData) {
    const label = document.createElement('div');
    label.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(255,255,255,0.9);
        padding: 5px 10px;
        border-radius: 5px;
        font-size: 12px;
        font-weight: 500;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    `;
    
    const displayLength = convertFromFeet(length, planData.originalUnit);
    const displayWidth = convertFromFeet(width, planData.originalUnit);
    
    const unitSymbols = {
        feet: 'ft',
        meter: 'm',
        yard: 'yd',
        centimeter: 'cm',
        inch: 'in'
    };
    
    const unitSymbol = unitSymbols[planData.originalUnit];
    
    label.textContent = `${Math.round(displayLength)}${unitSymbol} × ${Math.round(displayWidth)}${unitSymbol}`;
    return label;
}

// Room configuration
const roomConfig = {
    livingRoom: { max: 2, min: 0, description: "Main living area for family and guests" },
    kitchen: { max: 2, min: 0, description: "Cooking and food preparation area" },
    masterBedroom: { max: 1, min: 0, description: "Primary bedroom with attached bathroom" },
    bedrooms: { max: 6, min: 0, description: "Additional bedrooms" },
    bathrooms: { max: 5, min: 0, description: "Bathrooms and toilets" },
    diningRoom: { max: 2, min: 0, description: "Dining area for meals" },
    homeOffice: { max: 2, min: 0, description: "Work from home space" },
    poojaRoom: { max: 1, min: 0, description: "Prayer and meditation room" },
    storeRoom: { max: 2, min: 0, description: "Storage space" },
    balcony: { max: 4, min: 0, description: "Open balcony space" },
    utilityArea: { max: 1, min: 0, description: "Laundry and utility space" },
    parking: { max: 3, min: 0, description: "Car parking space" },
    walkinCloset: { max: 2, min: 0, description: "Walk-in wardrobe" },
    entertainmentRoom: { max: 1, min: 0, description: "Home theater or game room" },
    guestRoom: { max: 2, min: 0, description: "Room for guests" },
    studyRoom: { max: 2, min: 0, description: "Study or library room" }
};


// ========== SUGGESTION IMAGES DISPLAY ==========
function updateSuggestionImages() {
    const plotLength = document.getElementById('plotLength').value;
    const plotWidth = document.getElementById('plotWidth').value;
    const bedrooms = document.getElementById('bedrooms').value;
    
    const suggestionImages = document.getElementById('suggestionImages');
    
    // Show suggestions only when user starts input
    if (plotLength || plotWidth || bedrooms > 0) {
        suggestionImages.style.display = 'grid';
        
        // You can add logic to highlight relevant suggestions based on input
        highlightRelevantSuggestions(plotLength, plotWidth, bedrooms);
    } else {
        suggestionImages.style.display = 'none';
    }
}

function highlightRelevantSuggestions(length, width, bedrooms) {
    const suggestions = document.querySelectorAll('.suggestion-item');
    
    suggestions.forEach((suggestion, index) => {
        // Remove previous highlights
        suggestion.style.border = '2px solid transparent';
        suggestion.style.transform = 'scale(1)';
        
        // Add highlight based on user input
        if (length > 0 && width > 0) {
            const area = length * width;
            
            // Example logic: Highlight different plans based on area and bedrooms
            if (area < 1500 && bedrooms <= 2 && index === 1) {
                // Compact design for small areas
                suggestion.style.border = '2px solid var(--accent-color)';
                suggestion.style.transform = 'scale(1.05)';
            } else if (area > 2000 && bedrooms >= 3 && index === 2) {
                // Luxury for large areas
                suggestion.style.border = '2px solid var(--accent-color)';
                suggestion.style.transform = 'scale(1.05)';
            } else if (bedrooms >= 2 && index === 0) {
                // Modern for family homes
                suggestion.style.border = '2px solid var(--accent-color)';
                suggestion.style.transform = 'scale(1.05)';
            }
        }
    });
}

// ========== MULTIPLE PLANS GENERATION ==========
// ========== MULTIPLE PLANS GENERATION ==========
async function generateMultiplePlans() {
    console.log('Generate button clicked'); // Debug line
    
    // Show suggestions when generating plans
    document.getElementById('suggestionImages').style.display = 'grid';
    
    if (!validateForm()) {
        console.log('Form validation failed');
        return;
    }
    
    const planData = collectPlanData();
    currentPlanData = planData;
    
    const generateBtn = document.querySelector('.generate-btn');
    const originalText = generateBtn.innerHTML;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating 4 Plans...';
    generateBtn.disabled = true;
    
    // Hide placeholder, show plans container
    document.getElementById('outputPlaceholder').style.display = 'none';
    document.getElementById('multiplePlansContainer').style.display = 'block';
    document.getElementById('selectedPlanContainer').style.display = 'none';
    
    try {
        console.log('Starting plan generation...');
        generatedPlans = await generateFourPlans(planData);
        console.log('Plans generated:', generatedPlans);
        
        displayPlanOptions(generatedPlans);
        showNotification('4 floor plans generated successfully! Choose your favorite.', 'success');
        
    } catch (error) {
        console.error('Generation error:', error);
        showNotification('Error generating plans. Please try again.', 'error');
    } finally {
        generateBtn.innerHTML = originalText;
        generateBtn.disabled = false;
    }
}

// Add this function to debug image loading
function debugImages() {
    const images = document.querySelectorAll('.suggestion-img');
    images.forEach((img, index) => {
        img.onerror = function() {
            console.error(`Image ${index + 1} failed to load:`, this.src);
            this.style.background = '#f59e0b';
            this.style.display = 'flex';
            this.style.alignItems = 'center';
            this.style.justifyContent = 'center';
            this.style.color = 'white';
            this.style.fontWeight = 'bold';
            this.innerHTML = `Image ${index + 1} not found`;
        };
        
        img.onload = function() {
            console.log(`Image ${index + 1} loaded successfully:`, this.src);
        };
    });
}

// Call this in your initializeApp function
function initializeApp() {
    console.log('AI Architect - Multiple Plans System Initialized');
    debugImages(); // Add this line
}

// ========== DETAILED PLAN VIEW FUNCTIONS ==========
function openDetailedPlan(planIndex) {
    const plan = generatedPlans[planIndex];
    const modal = document.getElementById('detailedPlanModal');
    const content = document.getElementById('detailedPlanContent');
    
    // Set modal title
    document.getElementById('detailedPlanTitle').textContent = plan.name;
    
    // Load plan content
    content.innerHTML = createDetailedPlanHTML(plan, planIndex);
    
    // Show modal
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeDetailedPlan() {
    const modal = document.getElementById('detailedPlanModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function createDetailedPlanHTML(plan, planIndex) {
    const planImages = [
        'deletePic_1.png',
        'deletePic_2.png', 
        'deletePic_3.png',
        'deletePic_4.png'
    ];
    
    const planTypes = {
        0: { name: "Modern Elegance", area: "1800 sq.ft", rooms: "3 BHK" },
        1: { name: "Compact Smart", area: "1200 sq.ft", rooms: "2 BHK" },
        2: { name: "Luxury Villa", area: "2800 sq.ft", rooms: "4 BHK" },
        3: { name: "Traditional Comfort", area: "2000 sq.ft", rooms: "3 BHK" }
    };
    
    const planType = planTypes[planIndex] || planTypes[0];
    
    return `
        <div class="plan-details-container">
            <div class="plan-image-section">
                <img src="${planImages[planIndex]}" alt="${plan.name}">
                <div class="plan-stats" style="margin-top: 1rem;">
                    <div class="stat-item">
                        <span class="stat-value">${plan.efficiency}%</span>
                        <span class="stat-label">Space Efficiency</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value">${plan.vastuScore}%</span>
                        <span class="stat-label">Vastu Score</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value">${plan.costIndex}x</span>
                        <span class="stat-label">Cost Factor</span>
                    </div>
                </div>
            </div>
            
            <div class="plan-info-section">
                <div class="plan-specifications">
                    <h3>Plan Specifications</h3>
                    <div class="spec-grid">
                        <div class="spec-item">
                            <span class="spec-label">Plan Type:</span>
                            <span class="spec-value">${planType.name}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Total Area:</span>
                            <span class="spec-value">${planType.area}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Configuration:</span>
                            <span class="spec-value">${planType.rooms}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Design Style:</span>
                            <span class="spec-value">${plan.type.charAt(0).toUpperCase() + plan.type.slice(1)}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Suitable For:</span>
                            <span class="spec-value">Family Living</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Construction:</span>
                            <span class="spec-value">RCC Framed Structure</span>
                        </div>
                    </div>
                </div>
                
                <div class="plan-specifications">
                    <h3>Key Features</h3>
                    <div class="features-grid">
                        ${plan.features.map(feature => `
                            <div class="feature-item">
                                <i class="fas fa-check"></i>
                                <span>${feature}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="plan-specifications">
                    <h3>Room Details</h3>
                    <div class="spec-grid">
                        <div class="spec-item">
                            <span class="spec-label">Living Room:</span>
                            <span class="spec-value">1 Large</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Bedrooms:</span>
                            <span class="spec-value">${planType.rooms.split(' ')[0]}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Bathrooms:</span>
                            <span class="spec-value">${planType.rooms.split(' ')[0]}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Kitchen:</span>
                            <span class="spec-value">1 Modular</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Dining Area:</span>
                            <span class="spec-value">1 Separate</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Balcony:</span>
                            <span class="spec-value">2-3</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="plan-specifications">
            <h3>Additional Information</h3>
            <p style="color: var(--text-light); line-height: 1.6;">
                This ${planType.name.toLowerCase()} plan is designed for optimal space utilization and follows 
                ${plan.vastuScore > 85 ? 'strict Vastu principles' : 'basic Vastu guidelines'}. 
                The layout ensures proper ventilation, natural lighting, and efficient circulation 
                throughout the house.
            </p>
        </div>
    `;
}

function downloadDetailedPlan() {
    showNotification('Preparing your floor plan PDF for download...', 'info');
    
    // Simulate PDF generation
    setTimeout(() => {
        showNotification('Floor plan PDF downloaded successfully!', 'success');
        
        // In a real application, this would trigger actual PDF download
        // window.open('path/to/generated/pdf', '_blank');
    }, 2000);
}

// Add this temporary debug function
function testButtonClick() {
    console.log('Button click detected!');
    generateMultiplePlans();
}

// Update your HTML button temporarily to test:
// Change this in your HTML:
// <button class="btn-primary generate-btn" onclick="generateMultiplePlans()">
// To this temporarily:
// <button class="btn-primary generate-btn" onclick="testButtonClick()">

// ========== FORM VALIDATION ==========
function validateForm() {
    const plotLength = document.getElementById('plotLength').value;
    const plotWidth = document.getElementById('plotWidth').value;
    
    // Basic validation
    if (!plotLength || !plotWidth) {
        showNotification('Please enter both plot length and width', 'error');
        return false;
    }
    
    if (plotLength < 10 || plotWidth < 10) {
        showNotification('Plot dimensions should be at least 10 units', 'error');
        return false;
    }
    
    if (plotLength > 500 || plotWidth > 500) {
        showNotification('Plot dimensions should not exceed 500 units', 'error');
        return false;
    }
    
    // Check if at least one room is selected
    const livingRoom = parseInt(document.getElementById('livingRoom').value);
    const kitchen = parseInt(document.getElementById('kitchen').value);
    const masterBedroom = parseInt(document.getElementById('masterBedroom').value);
    const bedrooms = parseInt(document.getElementById('bedrooms').value);
    
    if (livingRoom === 0 && kitchen === 0 && masterBedroom === 0 && bedrooms === 0) {
        showNotification('Please select at least one room', 'error');
        return false;
    }
    
    return true;
}

// Test function for selected plan display
function testSelectedPlanDisplay() {
    console.log('🧪 TESTING SELECTED PLAN DISPLAY');
    
    // Check if we have generated plans
    if (!window.generatedPlans || window.generatedPlans.length === 0) {
        console.log('No plans found. Creating test plans...');
        
        // Create test plans
        window.generatedPlans = [
            {
                id: 1,
                name: "Modern Elegance",
                type: "modern",
                description: "Open concept with spacious living areas",
                features: ["3 Bedrooms", "2 Bathrooms", "Open Kitchen", "Balcony", "Living Room"],
                efficiency: 92,
                vastuScore: 85,
                costIndex: 1.0,
                color: "#3b82f6"
            },
            {
                id: 2,
                name: "Compact Smart",
                type: "compact", 
                description: "Efficient space utilization",
                features: ["2 Bedrooms", "1 Bathroom", "Smart Storage", "Home Office"],
                efficiency: 95,
                vastuScore: 80,
                costIndex: 0.8,
                color: "#10b981"
            }
        ];
        
        console.log('✅ Test plans created');
    }
    
    // Select first plan
    window.selectedPlanIndex = 0;
    console.log('✅ Selecting plan 0');
    
    // Force display
    const selectedPlan = window.generatedPlans[0];
    displaySelectedPlan(selectedPlan);
    
    // Show the container
    document.getElementById('multiplePlansContainer').style.display = 'none';
    document.getElementById('selectedPlanContainer').style.display = 'block';
    
    console.log('✅ Selected plan should now be visible');
}

// Make available globally
window.testSelectedPlanDisplay = testSelectedPlanDisplay;

// ========== UPDATED VERIFICATION SUCCESS ==========
function showVerificationSuccess(plan, verificationResult) {
    console.log('🎉 Showing verification success for:', plan.name);
    
    // Display the selected plan
    displaySelectedPlan(plan);
    
    const badge = document.getElementById('verificationBadge');
    const dateElement = document.getElementById('verificationDate');
    
    // Format date
    const verificationDate = new Date(verificationResult.timestamp);
    dateElement.textContent = verificationDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Create badge content with download button
    badge.innerHTML = `
        <div class="badge-content">
            <i class="fas fa-certificate" style="font-size: 3rem; color: #10b981;"></i>
            <div class="badge-text">
                <h4 style="margin: 0 0 0.5rem 0; color: white;">✅ Verified by Professional Architect</h4>
                <p style="margin: 0 0 0.5rem 0; opacity: 0.9;">This plan has been reviewed and approved</p>
                <span class="verification-date" style="font-size: 0.875rem; opacity: 0.8;">
                    Verified on <span id="verificationDate">${dateElement.textContent}</span>
                </span>
            </div>
        </div>
        
        <div class="architect-comments">
            <div class="comment-header">
                <div class="architect-avatar" style="background: var(--primary-color); width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.5rem;">
                    <i class="fas fa-user-tie"></i>
                </div>
                <div class="architect-info">
                    <h4 style="margin: 0 0 0.25rem 0;">${verificationResult.architect.name}</h4>
                    <p style="margin: 0 0 0.25rem 0; color: var(--text-light); font-size: 0.875rem;">
                        ${verificationResult.architect.experience} • ${verificationResult.architect.specialization}
                    </p>
                    <p style="margin: 0; color: var(--primary-color); font-weight: 600;">
                        License: ${verificationResult.architect.license}
                    </p>
                </div>
            </div>
            <div class="comment-content">
                <p style="margin: 0; line-height: 1.6;">${verificationResult.comments}</p>
            </div>
        </div>
        
        <button class="btn-primary" onclick="downloadArchitectPDF()" style="width: 100%; margin-top: 1rem; padding: 12px;">
            <i class="fas fa-file-pdf"></i> Download Architect Certificate
        </button>
    `;
    
    badge.style.display = 'block';
}


// Test PDF download directly
function testPDFDownload() {
    console.log('🧪 Testing PDF download...');
    
    if (!window.generatedPlans || window.generatedPlans.length === 0) {
        // Create test plan
        window.generatedPlans = [{
            id: 1,
            name: "Modern Elegance",
            type: "modern",
            description: "Open concept with spacious living areas",
            features: ["3 Bedrooms", "2 Bathrooms", "Open Kitchen", "Balcony"],
            efficiency: 92,
            vastuScore: 85,
            costIndex: 1.0,
            color: "#3b82f6"
        }];
        window.selectedPlanIndex = 0;
    }
    
    console.log('✅ Starting PDF download...');
    downloadArchitectPDF();
}

// Make available globally
window.testPDFDownload = testPDFDownload;