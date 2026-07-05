const BASE_URL = 'https://demohotelsapi.pythonanywhere.com/hotels/';

let currentFilters = {
    search: '',
    location: '',
    min_price: '',
    max_price: '',
    min_rating: '',
    order_by: '',
    limit: 6,
    skip: 0
};

const hotelsGrid = document.getElementById('hotelsGrid');
const resultsCount = document.getElementById('resultsCount');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const filterForm = document.getElementById('filterForm');
const sortSelect = document.getElementById('sortSelect');

const detailModal = document.getElementById('detailModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalImage = document.getElementById('modalImage');
const modalPrice = document.getElementById('modalPrice');
const modalLocation = document.getElementById('modalLocation');
const modalTitle = document.getElementById('modalTitle');
const modalRating = document.getElementById('modalRating');

async function loadHotels(appendMode = false) {
    if (!appendMode) {
        currentFilters.skip = 0;
        showSkeletonLoaders();
    }

    const queryUrl = new URL(BASE_URL);
    
    Object.keys(currentFilters).forEach(key => {
        if (currentFilters[key] !== '' && currentFilters[key] !== null) {
            queryUrl.searchParams.append(key, currentFilters[key]);
        }
    });

    try {
        const response = await fetch(queryUrl);
        if (!response.ok) throw new Error('API query parameters invalid');
        
        const data = await response.json();
        
        let hotelList = [];
        if (Array.isArray(data)) {
            hotelList = data;
        } else if (Array.isArray(data.hotels)) {
            hotelList = data.hotels;
        } else if (Array.isArray(data.data)) {
            hotelList = data.data;
        } else if (Array.isArray(data.results)) {
            hotelList = data.results;
        }
        
        renderHotelCards(hotelList, appendMode);
        updateResultsMeta(hotelList.length, appendMode);
        
    } catch (error) {
        console.error('Error executing filtered search:', error);
        if (hotelsGrid) {
            hotelsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
                    <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; margin-bottom: 1rem; color: #ef4444;"></i>
                    <p>Failed to find properties matching those filters. Try relaxing your criteria.</p>
                </div>
            `;
        }
    }
}

function renderHotelCards(hotels, appendMode) {
    if (!appendMode && hotelsGrid) hotelsGrid.innerHTML = '';

    if (hotels.length === 0 && !appendMode) {
        hotelsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 4rem; color: var(--text-muted);">
                <i class="fa-solid fa-bed" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                <h3>No Hotels Found</h3>
                <p>No locations match your exact pricing or rating sliders.</p>
            </div>
        `;
        if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        return;
    }

    hotels.forEach(hotel => {
        const fallbackImg = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80';
        const cardElement = document.createElement('div');
        cardElement.className = 'hotel-card';
        
        cardElement.innerHTML = `
            <div class="card-img-frame" style="background-image: url('${hotel.image || fallbackImg}')">
                <span class="location-badge">${hotel.location || 'India'}</span>
            </div>
            <div class="card-body">
                <div class="card-rating">
                    <i class="fa-solid fa-star"></i> ${Number(hotel.rating || 0).toFixed(1)}
                </div>
                <h3 class="card-title">${hotel.name}</h3>
                <div class="card-footer">
                    <div class="card-price"><span>₹${Number(hotel.price || 0).toLocaleString('en-IN')}</span> /night</div>
                    <button class="btn btn-primary view-btn">Details</button>
                </div>
            </div>
        `;

        cardElement.addEventListener('click', () => openModal(hotel));
        if (hotelsGrid) hotelsGrid.appendChild(cardElement);
    });

    if (loadMoreBtn) {
        loadMoreBtn.style.display = hotels.length < currentFilters.limit ? 'none' : 'block';
    }
}

function showSkeletonLoaders() {
    if (!hotelsGrid) return;
    hotelsGrid.innerHTML = Array(3).fill(`
        <div class="hotel-card skeleton">
            <div class="skeleton-image"></div>
            <div class="skeleton-body">
                <div class="skeleton-line title"></div>
                <div class="skeleton-line location"></div>
                <div class="skeleton-line text"></div>
            </div>
        </div>
    `).join('');
}

function updateResultsMeta(count, appendMode) {
    if (!resultsCount) return;
    resultsCount.textContent = appendMode 
        ? "Appended matching results." 
        : `Showing ${count} matching properties.`;
}

function openModal(hotel) {
    const fallbackImg = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80';
    if (modalImage) modalImage.style.backgroundImage = `url('${hotel.image || fallbackImg}')`;
    if (modalPrice) modalPrice.textContent = `₹${Number(hotel.price || 0).toLocaleString('en-IN')}`;
    if (modalLocation) modalLocation.textContent = hotel.location || 'India';
    if (modalTitle) modalTitle.textContent = hotel.name;
    if (modalRating) modalRating.innerHTML = `<i class="fa-solid fa-star"></i> ${Number(hotel.rating || 0).toFixed(1)} Rating`;
    
    if (detailModal) detailModal.classList.add('active');
}

function closeModal() {
    if (detailModal) detailModal.classList.remove('active');
}

function debounce(callback, delay = 400) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => callback(...args), delay);
    };
}

const handleSearchInput = debounce((event) => {
    currentFilters.search = event.target.value.trim();
    loadHotels();
});
const searchInputEl = document.getElementById('searchInput');
if (searchInputEl) searchInputEl.addEventListener('input', handleSearchInput);

const citySelectEl = document.getElementById('citySelect');
if (citySelectEl) citySelectEl.addEventListener('change', (e) => {
    currentFilters.location = e.target.value;
    loadHotels();
});

const ratingSelectEl = document.getElementById('ratingSelect');
if (ratingSelectEl) ratingSelectEl.addEventListener('change', (e) => {
    currentFilters.min_rating = e.target.value;
    loadHotels();
});

if (sortSelect) sortSelect.addEventListener('change', (e) => {
    currentFilters.order_by = e.target.value;
    loadHotels();
});

const handleRangeBoundInput = debounce(() => {
    const minVal = document.getElementById('minPriceInput')?.value;
    const maxVal = document.getElementById('maxPriceInput')?.value;
    currentFilters.min_price = minVal || '';
    currentFilters.max_price = maxVal || '';
    loadHotels();
});
document.getElementById('minPriceInput')?.addEventListener('input', handleRangeBoundInput);
document.getElementById('maxPriceInput')?.addEventListener('input', handleRangeBoundInput);

if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
        currentFilters.skip += currentFilters.limit;
        loadHotels(true);
    });
}

if (filterForm) {
    filterForm.addEventListener('reset', () => {
        currentFilters = {
            search: '', location: '', min_price: '', max_price: '',
            min_rating: '', order_by: '', limit: 6, skip: 0
        };
        if (sortSelect) sortSelect.value = '';
        setTimeout(() => loadHotels(), 50);
    });
}

if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
if (detailModal) {
    detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) closeModal();
    });
}

document.addEventListener('DOMContentLoaded', () => loadHotels());