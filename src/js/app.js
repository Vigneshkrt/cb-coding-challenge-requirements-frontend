import api from './fake-api.js';

// Priority mapping based on requirements: 1 = High, 2 = Medium, 3 = Low
const PRIORITY_MAP = {
    1: { label: 'High', icon: 'alarm-high.svg' },
    2: { label: 'Medium', icon: 'alarm-medium.svg' },
    3: { label: 'Low', icon: 'alarm-low.svg' }
};

class IncidentManager {
    constructor() {
        this.locations = [];
        this.allIncidents = [];
        this.locationMap = {};
        this.init();
    }

    init = async () => {
        try {
            await this.loadAllData();
            this.render();
        } catch (error) {
            console.error('Failed to initialize:', error);
            this.showError('Unable to load incident data');
        }
    }

    loadAllData = async () => {
        // Load locations first to build lookup map
        this.locations = await api.getLocations();
        this.locationMap = {};
        this.locations.forEach(loc => {
            this.locationMap[loc.id] = loc.name;
        });

        // Fetch incidents from all locations
        const incidentPromises = this.locations.map(loc => 
            api.getIncidentsByLocationId(loc.id)
        );
        const incidentArrays = await Promise.all(incidentPromises);
        
        // Flatten and deduplicate by ID
        const allIncidents = incidentArrays.flat();
        const seenIds = new Set();
        this.allIncidents = allIncidents.filter(incident => {
            if (seenIds.has(incident.id)) {
                return false;
            }
            seenIds.add(incident.id);
            return true;
        });
    }

    render = () => {
        const container = document.getElementById('incidents-container');
        if (!container) return;

        // Sort: Priority ascending (1,2,3), then Date descending (newest first)
        const sorted = [...this.allIncidents].sort((a, b) => {
            if (a.priority !== b.priority) {
                return a.priority - b.priority;
            }
            return new Date(b.datetime) - new Date(a.datetime);
        });

        if (window.innerWidth < 600) {
            this.renderListView(sorted, container);
        } else {
            this.renderTableView(sorted, container);
        }
    }

    renderTableView = (incidents, container) => {
        container.innerHTML = `
            <table class="incidents-table">
                <thead>
                    <tr>
                        <th></th>
                        <th>Incident Name</th>
                        <th>Date Time</th>
                        <th>Priority</th>
                        <th>Location Name</th>
                    </tr>
                </thead>
                <tbody>
                    ${incidents.map(incident => this.createTableRow(incident)).join('')}
                </tbody>
            </table>
        `;
    }

    createTableRow = (incident) => {
        const priority = PRIORITY_MAP[incident.priority] || PRIORITY_MAP[3];
        const locationName = this.locationMap[incident.locationId] || incident.locationId;
        const formattedDate = this.formatDateTime(incident.datetime);

        return `
            <tr class="table-row">
                <td class="icon-cell">
                    <img src="img/${priority.icon}" alt="${priority.label}" class="priority-icon">
                </td>
                <td class="name-cell">${this.escapeHtml(incident.name)}</td>
                <td class="date-cell">${formattedDate}</td>
                <td class="priority-cell">
                    <span class="priority-label priority-${incident.priority}">${priority.label}</span>
                </td>
                <td class="location-cell">${this.escapeHtml(locationName)}</td>
            </tr>
        `;
    }

    renderListView = (incidents, container) => {
        if (incidents.length === 0) {
            container.innerHTML = '<div class="incidents-list-title">Incidents</div><div class="empty-state">No incidents found</div>';
            return;
        }

        container.innerHTML = `
            <div class="incidents-list-title">Incidents</div>
            <div class="incidents-list">
                ${incidents.map(incident => this.createListItem(incident)).join('')}
            </div>
        `;
    }

    createListItem = (incident) => {
        const priority = PRIORITY_MAP[incident.priority] || PRIORITY_MAP[3];
        const locationName = this.locationMap[incident.locationId] || incident.locationId;
        const formattedDate = this.formatDateTime(incident.datetime);

        return `
            <div class="list-item">
                <div class="list-icon">
                    <img src="img/${priority.icon}" alt="${priority.label}" class="priority-icon">
                </div>
                <div class="list-content">
                    <div class="list-name">${this.escapeHtml(incident.name)}</div>
                    <div class="list-meta">
                        <span class="list-date">${formattedDate}</span>
                        <span class="priority-label priority-${incident.priority}">${priority.label}</span>
                        <span class="list-location">${this.escapeHtml(locationName)}</span>
                    </div>
                </div>
            </div>
        `;
    }

    formatDateTime = (dateString) => {
        const date = new Date(dateString);
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const year = date.getFullYear();
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        
        return `${month}/${day}/${year}, ${hours}:${minutes}:${seconds} ${ampm}`;
    }

    escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showError = (message) => {
        const container = document.getElementById('incidents-container');
        if (container) {
            container.innerHTML = `<div class="error-message">${message}</div>`;
        }
    }
}

// Handle window resize for responsive switching
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (window.incidentManager) {
            window.incidentManager.render();
        }
    }, 150);
});

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.incidentManager = new IncidentManager();
});
