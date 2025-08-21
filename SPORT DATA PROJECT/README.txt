Description:
This project is a web application that enables users to compare football players based on various statistical metrics. The app provides interactive filters for selecting players by league, team, position, and nationality, and displays normalized performance statistics for comparison.

Main Features:

Search and compare up to two players simultaneously

Filter players by position, league, team, and nationality

Dynamic dropdowns that update based on selected filters

Radar chart displaying normalized values for multiple metrics

Clean user interface with reset options for filters and selections

Technology Stack:

Frontend: HTML, CSS, JavaScript

Backend: Python with Flask

Data Source: stats.csv (containing player statistics)

How It Works:

The app loads a CSV file with player data

Metrics are normalized between 0 and 100 based on min-max scaling

Player selections trigger data retrieval and chart updates

Filters dynamically adjust available options to reflect prior selections

Filtering Behavior:

Selecting a league filters teams to only those in that league

Selecting a team filters leagues and nationalities accordingly

Selecting a team or league filters nationalities to only those relevant

Changing filters does not reset previously selected players

Usage:

Open the web app in a browser using Live Server or Flask
	
Use dropdowns to filter by desired attributes

Search for a player by name and click "Compare"

Use the "Clear All" button to reset filters and selections

File Structure:

app.py: Flask backend handling routes and data logic

templates/index.html: HTML interface

static/script.js: JavaScript logic for interactivity

static/style.css: Styling for the interface

stats.csv: Player data file