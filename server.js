const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files

// Data file path
const dataFile = path.join(__dirname, 'scratched-data.json');

// Initialize data file if it doesn't exist
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify({ scratched: [] }), 'utf8');
}

// Serve home.html at root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'home.html'));
});

// Get all scratched numbers
app.get('/api/scratched', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    res.json(data.scratched);
  } catch (error) {
    res.json([]);
  }
});

// Add a scratched number
app.post('/api/scratched', (req, res) => {
  try {
    const { number } = req.body;
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    
    if (!data.scratched.includes(number)) {
      data.scratched.push(number);
      fs.writeFileSync(dataFile, JSON.stringify(data), 'utf8');
    }
    
    res.json({ success: true, scratched: data.scratched });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Reset all scratched (optional - for testing)
app.post('/api/reset', (req, res) => {
  try {
    fs.writeFileSync(dataFile, JSON.stringify({ scratched: [] }), 'utf8');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Catch-all route for undefined paths (must be last)
app.get("/:universalURL", (req, res) => {
  res.status(404).send("404 URL NOT FOUND");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
