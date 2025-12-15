// Game configuration
const CITIES = [
    {
        name: 'Jerusalem',
        coordinates: [31.7683, 35.2137],
        description: 'The holy city, capital of ancient Israel'
    },
    {
        name: 'Jericho',
        coordinates: [31.8558, 35.4620],
        description: 'The city of palm trees, one of the oldest cities in the world'
    },
    {
        name: 'Heshbon',
        coordinates: [31.8000, 35.8000],
        description: 'Capital of the Amorite kingdom, mentioned in Numbers and Deuteronomy'
    },
    {
        name: 'Ashdod',
        coordinates: [31.8044, 34.6553],
        description: 'One of the five Philistine cities, located on the Mediterranean coast'
    },
    {
        name: 'Samaria',
        coordinates: [32.2767, 35.1908],
        description: 'Capital of the northern kingdom of Israel'
    }
];

// Game state
let gameState = {
    currentCityIndex: 0,
    score: 0,
    guesses: [],
    map: null,
    markers: {
        correct: [],
        guesses: []
    }
};

// Initialize the game
function initGame() {
    // Initialize map centered on the region
    gameState.map = L.map('map').setView([31.8, 35.0], 8);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 10,
        minZoom: 6
    }).addTo(gameState.map);

    // Populate cities list
    const citiesList = document.getElementById('citiesList');
    CITIES.forEach((city, index) => {
        const li = document.createElement('li');
        li.className = 'city-item';
        li.id = `city-${index}`;
        li.textContent = city.name;
        li.addEventListener('click', () => selectCity(index));
        citiesList.appendChild(li);
    });

    // Set first city as active
    selectCity(0);

    // Add click handler to map
    gameState.map.on('click', handleMapClick);

    // Add city markers (hidden initially, shown after guess)
    CITIES.forEach((city, index) => {
        const marker = L.marker(city.coordinates, {
            icon: L.divIcon({
                className: 'correct-marker',
                html: `<div style="
                    background: #28a745;
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                "></div>`,
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            })
        });
        marker.bindPopup(`<strong>${city.name}</strong><br>${city.description}`);
        gameState.markers.correct.push(marker);
    });
}

// Select a city to locate
function selectCity(index) {
    if (index < 0 || index >= CITIES.length) return;
    
    gameState.currentCityIndex = index;
    
    // Update UI
    document.querySelectorAll('.city-item').forEach((item, i) => {
        if (i === index && !item.classList.contains('completed')) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Center map on the region (not on the city to keep it challenging)
    gameState.map.setView([31.8, 35.0], 8);
    
    // Clear previous guess markers for this city
    clearGuessMarkers();
}

// Handle map click
function handleMapClick(e) {
    const currentCity = CITIES[gameState.currentCityIndex];
    const guessCoords = [e.latlng.lat, e.latlng.lng];
    
    // Calculate distance in kilometers
    const distance = calculateDistance(
        currentCity.coordinates[0],
        currentCity.coordinates[1],
        guessCoords[0],
        guessCoords[1]
    );
    
    // Check if guess is close enough (within 50km is considered correct)
    const isCorrect = distance <= 50;
    
    // Store guess
    gameState.guesses[gameState.currentCityIndex] = {
        coordinates: guessCoords,
        distance: distance,
        correct: isCorrect
    };
    
    // Add guess marker
    const guessMarker = L.marker(guessCoords, {
        icon: L.divIcon({
            className: 'guess-marker',
            html: `<div style="
                background: ${isCorrect ? '#28a745' : '#dc3545'};
                width: 16px;
                height: 16px;
                border-radius: 50%;
                border: 2px solid white;
                box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            "></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        })
    });
    
    const distanceText = distance < 1 
        ? `${Math.round(distance * 1000)}m away` 
        : `${distance.toFixed(1)}km away`;
    
    guessMarker.bindPopup(`
        <strong>Your guess for ${currentCity.name}</strong><br>
        ${distanceText}<br>
        ${isCorrect ? '✓ Correct!' : '✗ Try again'}
    `).openPopup();
    
    gameState.markers.guesses.push(guessMarker);
    guessMarker.addTo(gameState.map);
    
    // Show correct location if incorrect
    if (!isCorrect) {
        const correctMarker = gameState.markers.correct[gameState.currentCityIndex];
        correctMarker.addTo(gameState.map);
        correctMarker.openPopup();
        
        // Show message
        showMessage(
            `You were ${distanceText} from ${currentCity.name}.`,
            'Try again!',
            false
        );
    } else {
        // Mark as correct
        gameState.score++;
        updateScore();
        
        // Mark city as completed
        const cityItem = document.getElementById(`city-${gameState.currentCityIndex}`);
        cityItem.classList.remove('active');
        cityItem.classList.add('completed');
        
        // Show success message
        showMessage(
            `Correct! ${currentCity.name} is located there.`,
            'Great job!',
            true
        );
        
        // Move to next city after a delay
        setTimeout(() => {
            moveToNextCity();
        }, 2000);
    }
}

// Clear guess markers
function clearGuessMarkers() {
    gameState.markers.guesses.forEach(marker => {
        gameState.map.removeLayer(marker);
    });
    gameState.markers.guesses = [];
    
    // Hide correct markers
    gameState.markers.correct.forEach(marker => {
        gameState.map.removeLayer(marker);
    });
}

// Move to next city
function moveToNextCity() {
    if (gameState.currentCityIndex < CITIES.length - 1) {
        selectCity(gameState.currentCityIndex + 1);
    } else {
        // Game complete
        showCompletionMessage();
    }
}

// Update score display
function updateScore() {
    document.getElementById('score').textContent = gameState.score;
    const progress = (gameState.score / CITIES.length) * 100;
    document.getElementById('progressFill').style.width = `${progress}%`;
}

// Show message
function showMessage(text, title, isSuccess) {
    const messageDiv = document.getElementById('message');
    messageDiv.innerHTML = `
        <h2 style="color: ${isSuccess ? '#28a745' : '#dc3545'}">${title}</h2>
        <p>${text}</p>
        <button onclick="document.getElementById('message').classList.remove('show')">OK</button>
    `;
    messageDiv.classList.add('show');
    
    // Auto-hide after 3 seconds if success
    if (isSuccess) {
        setTimeout(() => {
            messageDiv.classList.remove('show');
        }, 3000);
    }
}

// Show completion message
function showCompletionMessage() {
    const accuracy = gameState.guesses.filter(g => g && g.correct).length;
    const messageDiv = document.getElementById('message');
    messageDiv.innerHTML = `
        <h2 style="color: #667eea">🎉 Game Complete!</h2>
        <p>You correctly located ${gameState.score} out of ${CITIES.length} cities!</p>
        <p style="font-size: 0.9em; color: #6c757d;">Refresh the page to play again.</p>
        <button onclick="location.reload()">Play Again</button>
    `;
    messageDiv.classList.add('show');
}

// Calculate distance between two coordinates using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', initGame);

