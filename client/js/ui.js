const renderHotels = (hotels, containerId) => {
    const grid = document.getElementById(containerId);
    if (!grid) return;
    if (hotels.length === 0) {
        grid.innerHTML = `<p style="color: var(--text-light);">No hotels found.</p>`;
        return;
    }
    grid.innerHTML = hotels.map(hotel => `
        <div class="card">
            <img src="${hotel.image}" alt="${hotel.name}" class="card-img">
            <div class="card-body">
                <h3 class="card-title">${hotel.name}</h3>
                <p class="card-location">📍 ${hotel.location}</p>
                <div class="card-footer">
                    <div class="card-price">$${hotel.price} <span>/ night</span></div>
                    <a href="details.html?id=${hotel.id}" class="btn btn-primary">Book Now</a>
                </div>
            </div>
        </div>
    `).join('');
};

const renderEvents = (events, containerId) => {
    const grid = document.getElementById(containerId);
    if (!grid) return;
    grid.innerHTML = events.map(event => `
        <div class="card">
            <img src="${event.image}" alt="${event.name}" class="card-img">
            <div class="card-body">
                <h3 class="card-title">${event.name}</h3>
                <p class="card-location">📍 ${event.location} • ${event.type}</p>
                <div class="card-footer">
                    <div class="card-price">$${event.price}</div>
                    <button class="btn btn-outline">View Details</button>
                </div>
            </div>
        </div>
    `).join('');
};