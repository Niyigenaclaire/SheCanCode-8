

// Global events array to store all events
let events = [
  {
    id: 1,
    title: "AI & Machine Learning Bootcamp",
    category: "Technology",
    seats: 30,
    registered: 12
  },
  {
    id: 2,
    title: "Web Development Workshop",
    category: "Technology",
    seats: 25,
    registered: 18
  },
  {
    id: 3,
    title: "Data Science Fundamentals",
    category: "Technology",
    seats: 20,
    registered: 20
  },
  {
    id: 4,
    title: "Leadership & Management",
    category: "Business",
    seats: 40,
    registered: 15
  },
  {
    id: 5,
    title: "Digital Marketing Strategies",
    category: "Marketing",
    seats: 35,
    registered: 8
  },
  {
    id: 6,
    title: "Graphic Design Basics",
    category: "Design",
    seats: 22,
    registered: 0
  }
];

// DOM Elements
const eventForm = document.getElementById('event-form');
const eventTitleInput = document.getElementById('event-title');
const eventCategoryInput = document.getElementById('event-category');
const eventSeatsInput = document.getElementById('event-seats');
const eventsContainer = document.getElementById('events-container');
const searchInput = document.getElementById('search-input');
const totalEventsDisplay = document.getElementById('total-events');
const totalRegisteredDisplay = document.getElementById('total-registered');
const availableSeatsDisplay = document.getElementById('available-seats');

// LOCAL STORAGE FUNCTIONS


// Save events to Local Storage
function saveToLocalStorage() {
  localStorage.setItem('events', JSON.stringify(events));
}

// Load events from Local Storage
function loadFromLocalStorage() {
  const savedEvents = localStorage.getItem('events');
  if (savedEvents) {
    events = JSON.parse(savedEvents);
  }
}

// ========================================
// STATISTICS CALCULATION
// ========================================

// Calculate and update statistics using reduce method
function updateStatistics() {
  // Total number of events
  const totalEvents = events.length;
  
  // Total registered students across all events
  const totalRegistered = events.reduce((sum, event) => sum + event.registered, 0);
  
  // Total available seats across all events
  const availableSeats = events.reduce((sum, event) => {
    const remaining = event.seats - event.registered;
    return sum + remaining;
  }, 0);
  
  // Update the DOM
  totalEventsDisplay.textContent = totalEvents;
  totalRegisteredDisplay.textContent = totalRegistered;
  availableSeatsDisplay.textContent = availableSeats;
}


// EVENT RENDERING


// Render all events to the DOM
function renderEvents(eventsToRender = events) {
  // Clear the container
  eventsContainer.innerHTML = '';
  
  // Use map to create event cards
  eventsToRender.forEach(event => {
    const eventCard = createEventCard(event);
    eventsContainer.appendChild(eventCard);
  });
  
  // Update statistics after rendering
  updateStatistics();
}

// Create a single event card element
function createEventCard(event) {
  // Calculate remaining seats
  const remainingSeats = event.seats - event.registered;
  const isFull = remainingSeats === 0;
  const hasNoRegistrations = event.registered === 0;
  
  // Create card container
  const card = document.createElement('div');
  card.className = 'bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow';
  
  // Add full event styling if no seats available
  if (isFull) {
    card.classList.add('border-2', 'border-red-500');
  }
  
  // Build card HTML
  card.innerHTML = `
    <div class="mb-4">
      <h3 class="text-xl font-bold text-gray-800 mb-2">${event.title}</h3>
      <span class="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
        ${event.category}
      </span>
    </div>
    
    <div class="space-y-2 mb-4">
      <div class="flex justify-between text-gray-600">
        <span>Total Seats:</span>
        <span class="font-semibold">${event.seats}</span>
      </div>
      <div class="flex justify-between text-gray-600">
        <span>Registered:</span>
        <span class="font-semibold">${event.registered}</span>
      </div>
      <div class="flex justify-between text-gray-600">
        <span>Remaining:</span>
        <span class="font-semibold ${isFull ? 'text-red-600' : 'text-green-600'}">
          ${remainingSeats}
        </span>
      </div>
    </div>
    
    ${isFull ? '<p class="text-red-600 font-semibold mb-4">EVENT FULL</p>' : ''}
    
    <div class="flex gap-2">
      <button 
        class="register-btn flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        data-id="${event.id}"
        ${isFull ? 'disabled' : ''}
      >
        Register
      </button>
      <button 
        class="cancel-btn flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        data-id="${event.id}"
        ${hasNoRegistrations ? 'disabled' : ''}
      >
        Cancel
      </button>
    </div>
  `;
  
  // Add event listeners to buttons
  const registerBtn = card.querySelector('.register-btn');
  const cancelBtn = card.querySelector('.cancel-btn');
  
  registerBtn.addEventListener('click', () => registerForEvent(event.id));
  cancelBtn.addEventListener('click', () => cancelRegistration(event.id));
  
  return card;
}


// EVENT MANAGEMENT FUNCTIONS


// Add a new event
function addEvent(title, category, seats) {
  // Create new event object with unique ID
  const newEvent = {
    id: Date.now(), // Simple unique ID using timestamp
    title: title,
    category: category,
    seats: seats,
    registered: 0
  };
  
  // Add to events array using push method
  events.push(newEvent);
  
  // Save to Local Storage
  saveToLocalStorage();
  
  // Re-render events
  renderEvents();
}

// Register for an event
function registerForEvent(eventId) {
  // Find the event using find method
  const event = events.find(e => e.id === eventId);
  
  if (event) {
    const remainingSeats = event.seats - event.registered;
    
    // Check if seats are available
    if (remainingSeats > 0) {
      // Increment registered count
      event.registered++;
      
      // Save to Local Storage
      saveToLocalStorage();
      
      // Re-render events
      renderEvents();
    }
  }
}

// Cancel registration
function cancelRegistration(eventId) {
  // Find the event using find method
  const event = events.find(e => e.id === eventId);
  
  if (event) {
    // Check if there are registrations to cancel
    if (event.registered > 0) {
      // Decrement registered count
      event.registered--;
      
      // Save to Local Storage
      saveToLocalStorage();
      
      // Re-render events
      renderEvents();
    }
  }
}


// SEARCH AND FILTER


// Filter events based on search input
function filterEvents(searchTerm) {
  // Convert search term to lowercase for case-insensitive matching
  const term = searchTerm.toLowerCase().trim();
  
  // If search is empty, show all events
  if (term === '') {
    renderEvents(events);
    return;
  }
  
  // Use filter method to find matching events
  const filteredEvents = events.filter(event => {
    const titleMatch = event.title.toLowerCase().includes(term);
    const categoryMatch = event.category.toLowerCase().includes(term);
    return titleMatch || categoryMatch;
  });
  
  // Render filtered events
  renderEvents(filteredEvents);
}


// FORM VALIDATION AND SUBMISSION


// Validate form inputs
function validateForm(title, category, seats) {
  // Check if title is empty
  if (title.trim() === '') {
    alert('Error: Event title cannot be empty!');
    return false;
  }
  
  // Check if category is empty
  if (category.trim() === '') {
    alert('Error: Event category cannot be empty!');
    return false;
  }
  
  // Check if seats is a valid number
  if (isNaN(seats) || seats === '') {
    alert('Error: Please enter a valid number for seats!');
    return false;
  }
  
  // Check if seats is at least 1
  if (seats < 1) {
    alert('Error: Number of seats must be at least 1!');
    return false;
  }
  
  return true;
}

// Handle form submission
function handleFormSubmit(e) {
  // Prevent page reload
  e.preventDefault();
  
  // Get form values
  const title = eventTitleInput.value;
  const category = eventCategoryInput.value;
  const seats = parseInt(eventSeatsInput.value);
  
  // Validate inputs
  if (validateForm(title, category, seats)) {
    // Add the event
    addEvent(title, category, seats);
    
    // Reset form fields
    eventForm.reset();
  }
}


// EVENT LISTENERS


// Form submission
eventForm.addEventListener('submit', handleFormSubmit);

// Search input
searchInput.addEventListener('input', (e) => {
  filterEvents(e.target.value);
});


// INITIALIZATION


// Load events from Local Storage and render on page load
function init() {
  loadFromLocalStorage();
  renderEvents();
}

// Initialize the application when DOM is ready
init();
