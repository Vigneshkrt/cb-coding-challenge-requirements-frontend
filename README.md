Incident Management Application

A web app that displays incidents from different locations. Shows them in a table on desktop and switches to a list view on mobile.

What It Does

- Fetches incidents from all locations using the provided API
- Shows them sorted by priority (High → Medium → Low) and then by date (newest first)
- Removes duplicate incidents (using ID as unique identifier)
- Displays in a table with: Icon, Incident Name, Date Time, Priority, and Location Name
- Automatically switches to a list view when the screen is less than 600px wide
- Formats dates like "1/22/2018, 10:25:18 PM"
- Has hover effects on rows
- Uses dark theme to match the design

How to Run

Since this uses ES6 modules, you need to run it through a web server (can't just open the HTML file directly).

Or with Node.js:
```bash
npx http-server src -p 8000
```

Then open `http://localhost:8000` in Chrome.

Technical Stuff

Built with vanilla JavaScript - no frameworks. Used ES6 classes with arrow functions to keep the code clean and avoid `this` binding issues.

How it works:
1. Loads all locations first
2. Fetches incidents from each location in parallel (faster)
3. Combines everything and removes duplicates
4. Sorts by priority then date
5. Renders as table or list depending on screen size

Code quality:
- HTML escaping to prevent XSS
- Error handling with user-friendly messages
- Debounced resize handler (doesn't re-render on every pixel change)
- Responsive design with CSS media queries

Deployment

For production, you can deploy this to any static hosting:

- Netlify - Just drag and drop the `src` folder
- Vercel - Same thing

If you want to connect it to a real API later, just replace `fake-api.js` with actual API calls. The structure is already set up for that.

Time Spent

About 3-4 hours total - reading requirements, building it, testing, and making sure everything works properly.
