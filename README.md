# Biblical Map Game

A Seterra-like interactive web game to guess the locations of biblical cities from the Old Testament.

## Features

- Interactive map using OpenStreetMap
- 5 Old Testament cities to locate:
  - Jerusalem
  - Jericho
  - Heshbon
  - Ashdod
  - Samaria
- Real-time distance feedback
- Score tracking and progress bar
- Modern, responsive UI design
- Educational information about each city

## How to Play

1. Open `index.html` in a web browser
2. Click on a city name in the left panel to select it
3. Click on the map where you think the city is located
4. You'll see how close your guess is (within 50km is considered correct)
5. Complete all 5 cities to finish the game!

## Running the Game

Simply open `index.html` in any modern web browser. No server or build process required!

Alternatively, you can use a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server
```

Then navigate to `http://localhost:8000` in your browser.

## Technologies Used

- HTML5
- CSS3 (with modern gradients and animations)
- JavaScript (ES6+)
- Leaflet.js (for interactive maps)
- OpenStreetMap (for map tiles)

## Game Mechanics

- A guess within 50 kilometers of the actual location is considered correct
- The correct location is revealed if your guess is incorrect
- Each city includes a brief description with biblical context
- Progress is tracked visually with a progress bar

Enjoy exploring the geography of the Old Testament! 
