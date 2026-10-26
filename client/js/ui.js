const renderHotels = (hotels, containerId) => {
    const grid = document.getElementById(containerId);
    if (!grid) return;
    if (hotels.length === 0) {
        grid.innerHTML = `<p style="color: var(--text-light);">No hotels found.</p>`;
        return;
    }
    grid.innerHTML = hotels.map(hotel => `
        <article class="card hotel-card">
            <div class="card-image-wrap">
                <img src="${hotel.image}" alt="${hotel.name}" class="card-img" loading="lazy">
                <span class="card-badge">Curated stay</span>
            </div>
            <div class="card-body">
                <p class="card-location">${hotel.location}</p>
                <h3 class="card-title">${hotel.name}</h3>
                <div class="card-highlights">
                    ${hotel.amenities.slice(0, 2).map(amenity => `<span>${amenity}</span>`).join('')}
                </div>
                <div class="card-footer">
                    <div class="card-price">$${hotel.price} <span>/ night</span></div>
                    <a href="details.html?id=${hotel.id}" class="btn btn-primary">Book Now</a>
                </div>
            </div>
        </article>
    `).join('');
};

const renderEvents = (events, containerId) => {
    const grid = document.getElementById(containerId);
    if (!grid) return;
    grid.innerHTML = events.map(event => `
        <article class="card event-card">
            <div class="card-image-wrap">
                <img src="${event.image}" alt="${event.name}" class="card-img" loading="lazy">
                <span class="card-badge">Signature event</span>
            </div>
            <div class="card-body">
                <p class="card-location">${event.date} · ${event.location}</p>
                <h3 class="card-title">${event.name}</h3>
                <div class="card-highlights">
                    <span>${event.type}</span>
                </div>
                <div class="card-footer">
                    <div class="card-price">$${event.price}</div>
                    <button class="btn btn-outline">View Details</button>
                </div>
            </div>
        </article>
    `).join('');
};