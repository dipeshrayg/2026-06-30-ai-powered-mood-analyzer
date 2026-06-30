// Enhanced JavaScript for AI-Powered Mood Analyzer

// Load TensorFlow.js library
const loadTensorFlow = async () => {
    return new Promise((resolve, reject) => {
        if (!window.tf) {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.21.0/dist/tf.min.js';
            script.onload = () => {
                console.log('TensorFlow.js loaded');
                resolve();
            };
            script.onerror = () => reject('Failed to load TensorFlow.js');
            document.head.appendChild(script);
        } else {
            console.log('TensorFlow.js is already loaded');
            resolve();
        }
    });
};

// Load a pre-trained NLP model for sentiment analysis
let model;
const loadModel = async () => {
    try {
        console.log('Loading sentiment model...');
        model = await tf.loadLayersModel('https://storage.googleapis.com/tfjs-models/savedmodel/sentiment_demo/tensorflowjs_model/model.json');
        console.log('Model loaded successfully');
    } catch (error) {
        console.error('Error loading the model:', error);
        throw new Error('Could not load the model. Please check the model URL or your internet connection.');
    }
};

// Analyze mood using the loaded model
const analyzeMood = async (text, sensitivity) => {
    if (!model) {
        throw new Error('Model not loaded');
    }

    // Preprocess text input into model-compatible format
    const processedInput = preprocessInput(text);

    // Predict sentiment score using the model
    const prediction = model.predict(processedInput);
    const sentimentScores = await prediction.data();

    const moods = ['Very Negative', 'Negative', 'Neutral', 'Positive', 'Very Positive'];

    // Adjust sentiment scoring with sensitivity
    const adjustedScores = sentimentScores.map((score, index) => score * (sensitivity / 5));
    const maxScoreIndex = adjustedScores.indexOf(Math.max(...adjustedScores));

    return moods[maxScoreIndex];
};

// Dummy preprocessing function (replace with actual preprocessing logic)
const preprocessInput = (text) => {
    const trimmedText = text.trim().toLowerCase();
    const encodedText = Array(100).fill(0).map((_, i) => (i < trimmedText.length ? trimmedText.charCodeAt(i) : 0));
    return tf.tensor([encodedText]);
};

const appState = {
    isLoading: false,
    userText: "",
    sensitivity: 5,
};

// DOM elements
const userInput = document.getElementById('user-input');
const submitBtn = document.getElementById('submit-btn');
const resetBtn = document.getElementById('reset-btn');
const responseDiv = document.getElementById('response');
const moodSlider = document.getElementById('mood-slider');
const sensitivityDisplay = document.getElementById('sensitivity-display');

// Utility Functions
const updateResponseDisplay = (message, isLoading = false) => {
    responseDiv.textContent = message;
    if (isLoading) {
        responseDiv.classList.add('loading');
    } else {
        responseDiv.classList.remove('loading');
        responseDiv.classList.add('visible');
    }
};

const clearResponseDisplay = () => {
    responseDiv.classList.remove('visible');
    responseDiv.textContent = '';
};

// Event Listeners
userInput.addEventListener('input', (event) => {
    appState.userText = event.target.value.trim();
    clearResponseDisplay();
});

moodSlider.addEventListener('input', (event) => {
    appState.sensitivity = parseInt(event.target.value, 10);
    sensitivityDisplay.textContent = `Mood Sensitivity: ${appState.sensitivity}`;
    console.log(`Mood sensitivity set to: ${appState.sensitivity}`);
});

submitBtn.addEventListener('click', async () => {
    if (!appState.userText) {
        updateResponseDisplay('Please enter some text to analyze.', false);
        return;
    }

    appState.isLoading = true;
    updateResponseDisplay('Analyzing mood...', true);

    try {
        // Analyze mood using the actual model
        const mood = await analyzeMood(appState.userText, appState.sensitivity);

        appState.isLoading = false;
        updateResponseDisplay(`Detected Mood: ${mood}, Sensitivity: ${appState.sensitivity}`, false);

        // Accessibility focus on response for screen readers
        responseDiv.setAttribute('tabindex', '-1');
        responseDiv.focus();
    } catch (error) {
        appState.isLoading = false;
        console.error('Error analyzing mood:', error);
        updateResponseDisplay('An error occurred while analyzing mood. Please try again.', false);
    }
});

resetBtn.addEventListener('click', () => {
    userInput.value = '';
    appState.userText = '';
    clearResponseDisplay();
    sensitivityDisplay.textContent = `Mood Sensitivity: ${appState.sensitivity}`;
    userInput.focus(); // Set focus back to input field for accessibility
});

// Initialize
(async () => {
    try {
        await loadTensorFlow(); // Load TensorFlow.js on startup
        await loadModel(); // Load the AI model for mood analysis
    } catch (error) {
        updateResponseDisplay('Failed to initialize the AI model. Please check your internet connection and try reloading the page.', false);
    }
})();