// Student Event Registration Dashboard
// Main application logic

// Global state - stores all events
let events = [];

// ===== Data Persistence Functions =====

/**
 * Save events array to Local Storage
 */
function saveEvents() {
  try {
    localStorage.setItem('events', JSON.stringify(events));
  } catch (error) {
    console.error('Failed to save to Local Storage:', error);
    alert('Failed to save data. Storage may be full.');
  }
}

/**
 * Load events array from Local Storage
 */
function loadEvents() {
  try {
    const stored = localStorage.getItem('events');
    if (stored) {
      const parsed = JSON.parse(stored);
      
      // Validate that parsed data is an array
      if (!Array.isArray(parsed)) {
        throw new Error('Invalid data format');
      }
      
      // Validate each event object has required properties
      events = parsed.filter(event => 
        event.id && 
        event.title && 
        event.category && 
        typeof event.seats === 'number' &&
        typeof event.registered === 'number'
      );
    } else {
      events = [];
    }
  } catch (error) {
    console.error('Failed to load from Local Storage:', error);
    events = [];
  }
}

// ===== Rendering Functions =====

/**
 * Render event cards to the DOM
 * @param {Array} eventsToRender - Array of event objects to render (defaults to all events)
 */
function renderEvents(eventsToRender = events) {
  const container = document.getElementById('events-container');
  
  if (eventsToRender.length === 0) {
    container.innerHTML = '<p class="col-span-full text-center text-gray-500 py-8">No events available</p>';
    return;
  }
  
  const cardsHTML = eventsToRender.map(event => {
    const remaining = event.seats - event.registered;
    const isFull = remaining === 0;
    const hasRegistrations = event.registered > 0;
    
    return `
      <div class="bg-white p-6 rounded-lg shadow ${isFull ? 'border-2 border-red-500' : ''}">
        <h4 class="text-xl font-bold mb-2">${event.title}</h4>
        ${isFull ? '<span class="inline-block bg-red-500 text-white text-xs px-2 py-1 rounded mb-2">FULL</span>' : ''}
        <p class="text-gray-600 mb-2">Category: ${event.category}</p>
        <p class="text-gray-600 mb-2">Total Seats: ${event.seats}</p>
        <p class="text-gray-600 mb-2">Registered: ${event.registered}</p>
        <p class="text-gray-600 mb-4">Remaining: ${remaining}</p>
        
        <div class="flex gap-2">
          <button 
            class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            onclick="registerForEvent('${event.id}')"
            ${isFull ? 'disabled' : ''}
          >
            Register
          </button>
          <button 
            class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            onclick="cancelRegistration('${event.id}')"
            ${!hasRegistrations ? 'disabled' : ''}
          >
            Cancel
          </button>
        </div>
      </div>
    `;
  }).join('');
  
  container.innerHTML = cardsHTML;
}

/**
 * Update statistics panel with current data
 */
function updateStatistics() {
  const totalEvents = events.length;
  const totalRegistered = events.reduce((sum, event) => sum + event.registered, 0);
  const availableSeats = events.reduce((sum, event) => sum + (event.seats - event.registered), 0);
  
  document.getElementById('total-events').textContent = totalEvents;
  document.getElementById('total-registered').textContent = totalRegistered;
  document.getElementById('available-seats').textContent = availableSeats;
}

// ===== Event Handler Functions =====

/**
 * Handle event registration
 * @param {string} eventId - Unique identifier of the event
 */
function registerForEvent(eventId) {
  const event = events.find(e => e.id === eventId);
  
  if (!event) {
    alert('Event not found');
    return;
  }
  
  const remaining = event.seats - event.registered;
  if (remaining <= 0) {
    alert('This event is full');
    return;
  }
  
  event.registered++;
  saveEvents();
  renderEvents();
  updateStatistics();
}

/**
 * Handle registration cancellation
 * @param {string} eventId - Unique identifier of the event
 */
function cancelRegistration(eventId) {
  const event = events.find(e => e.id === eventId);
  
  if (!event) {
    alert('Event not found');
    return;
  }
  
  if (event.registered <= 0) {
    alert('No registrations to cancel');
    return;
  }
  
  event.registered--;
  saveEvents();
  renderEvents();
  updateStatistics();
}

// ===== Application Initialization =====

/**
 * Initialize application when DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', () => {
  // Load events from Local Storage
  loadEvents();
  
  // Render initial events
  renderEvents();
  
  // Update statistics
  updateStatistics();
  
  // Attach form submit event listener
  const eventForm = document.getElementById('event-form');
  eventForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form values
    const title = document.getElementById('event-title').value.trim();
    const category = document.getElementById('event-category').value.trim();
    const seatsInput = document.getElementById('event-seats').value;
    const seats = parseInt(seatsInput);
    
    // Validate inputs
    if (!title) {
      alert('Please enter an event title');
      return;
    }
    
    if (!category) {
      alert('Please enter a category');
      return;
    }
    
    if (!seatsInput || isNaN(seats)) {
      alert('Please enter a valid number of seats');
      return;
    }
    
    if (seats < 1) {
      alert('Seats must be at least 1');
      return;
    }
    
    // Create new event object
    const newEvent = {
      id: Date.now().toString(),
      title: title,
      category: category,
      seats: seats,
      registered: 0
    };
    
    // Add to events array
    events.push(newEvent);
    
    // Save to Local Storage
    saveEvents();
    
    // Re-render events and update statistics
    renderEvents();
    updateStatistics();
    
    // Reset form
    eventForm.reset();
  });
});
