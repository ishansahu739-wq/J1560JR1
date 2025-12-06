# Career Compass

A comprehensive web application designed to help students discover their ideal academic stream (Science, Commerce, or Arts) through an AI-powered interest quiz, interactive resources, and personalized career guidance.

## Features

- **Personalized Interest Quiz**: 15 scientifically designed questions to assess interests and aptitude
- **Stream Exploration**: Detailed information about Science, Commerce, and Arts streams
- **Interactive Resources**: Study notes, bootcamps, and educational content
- **Fun Learning Zone**: Games, myth busters, and hobby mapping activities
- **Parent Dashboard**: Tools for parents to support their children's career decisions
- **User Authentication**: Login/signup functionality for personalized experiences
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Technologies Used

- HTML5
- CSS3 (with CSS Variables for theming)
- JavaScript (ES6+)
- No external frameworks - pure vanilla implementation

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- For local development: Python 3.x or Node.js (optional)

### Installation

1. Clone or download the project files to your local machine
2. Navigate to the project directory

### Running the Application

Here are several ways to start the application locally:

#### Option 1: Direct Browser Open (Simplest)
- Open `index.html` directly in your web browser
- Note: Some JavaScript features may have limitations with file:// protocol

#### Option 2: Python HTTP Server (Recommended)
```bash
# Navigate to the project directory
cd J1560JR1

# Start the server
python -m http.server 8000

# Open your browser and go to: http://localhost:8000
```

#### Option 3: Node.js HTTP Server
```bash
# Install http-server globally (if not already installed)
npm install -g http-server

# Navigate to the project directory
cd J1560JR1

# Start the server
http-server -p 8000

# Open your browser and go to: http://localhost:8000
```

#### Option 4: VS Code Live Server Extension
1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html` and select "Open with Live Server"
3. The application will open automatically in your default browser

## Project Structure

```
J1560JR1/
├── index.html          # Home page
├── auth.html           # Authentication page
├── explore.html        # Stream exploration
├── quiz.html           # Interest quiz
├── results.html        # Quiz results
├── resources.html      # Study resources
├── games.html          # Fun learning zone
├── myths.html          # Myth busters
├── parent.html         # Parent dashboard
├── profile.html        # User profile
├── style.css           # Main stylesheet
├── script.js           # Main JavaScript file
├── data.js             # Application data
└── README.md           # This file
```

## Usage

1. **Home Page**: Start with an overview and take the quiz
2. **Quiz**: Answer 15 questions to get personalized recommendations
3. **Explore**: Learn about different academic streams
4. **Resources**: Access study materials and bootcamps
5. **Games**: Engage with interactive learning activities
6. **Profile**: Manage your account and view progress

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions or support, please contact: support@careercompass.com

---

**Career Compass** - Guiding students towards their dream careers with AI-powered insights and personalized roadmaps.
