const MAX_CARDS = 10;

// Card data is loaded from card-data.js so this file only contains component behaviour.
const cardList = document.getElementById("cardList");
const pagination = document.getElementById("pagination");
const sliderStatus = document.getElementById("sliderStatus");
const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const sliderViewport = document.querySelector(".slider-viewport");

const modalBackdrop = document.getElementById("modalBackdrop");
const modalCloseButton = document.getElementById("modalCloseButton");
const modalFooterCloseButton = document.getElementById("modalFooterCloseButton");
const modalTitle = document.getElementById("modalTitle");
const modalMeta = document.getElementById("modalMeta");
const modalImage = document.getElementById("modalImage");
const modalSummary = document.getElementById("modalSummary");
const modalDetail = document.getElementById("modalDetail");

const sourceCardData = Array.isArray(window.cardData) ? window.cardData : [];
let cards = sourceCardData.slice(0, MAX_CARDS);
let currentPage = 0;
let visibleCards = getVisibleCardCount();
let lastFocusedElement = null;

function getVisibleCardCount() {
  if (window.matchMedia("(min-width: 1024px)").matches) {
    return 4;
  }

  if (window.matchMedia("(min-width: 768px)").matches) {
    return 2;
  }

  return 1;
}

function getPageCount() {
  return Math.ceil(cards.length / visibleCards);
}

function getVisibleCards() {
  const startIndex = currentPage * visibleCards;
  return cards.slice(startIndex, startIndex + visibleCards);
}

function renderCards() {
  const startIndex = currentPage * visibleCards;
  const visibleItems = getVisibleCards();

  cardList.innerHTML = visibleItems.map((card, index) => {
    const absoluteIndex = startIndex + index + 1;

    return `
      <li class="slider-item">
        <article class="card" aria-labelledby="card-title-${card.id}">
          <img src="${card.image}" alt="${card.imageAlt}" loading="lazy" />
          <div class="card-content">
            <p class="card-date">${card.category} • ${card.date}</p>
            <h3 id="card-title-${card.id}">${absoluteIndex}. ${card.title}</h3>
            <p>${card.summary}</p>
            <button type="button" class="card-button" data-card-id="${card.id}" aria-haspopup="dialog">
              Read more<span class="visually-hidden"> about ${card.title}</span>
            </button>
          </div>
        </article>
      </li>
    `;
  }).join("");

  cardList.querySelectorAll(".card-button").forEach(button => {
    button.addEventListener("click", () => {
      const selectedCard = cards.find(card => card.id === Number(button.dataset.cardId));
      openModal(selectedCard, button);
    });
  });
}

function renderPagination() {
  const pageCount = getPageCount();
  pagination.innerHTML = "";

  for (let i = 0; i < pageCount; i += 1) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "pagination-button";
    button.textContent = String(i + 1);
    button.setAttribute("aria-label", `Go to card page ${i + 1} of ${pageCount}`);

    if (i === currentPage) {
      button.setAttribute("aria-current", "page");
    }

    button.addEventListener("click", () => {
      currentPage = i;
      render();
    });

    pagination.appendChild(button);
  }
}

function updateControls() {
  const pageCount = getPageCount();

  previousButton.disabled = currentPage === 0;
  nextButton.disabled = currentPage === pageCount - 1 || pageCount === 0;

  if (pageCount === 0) {
    sliderStatus.textContent = "No cards available.";
    return;
  }

  const start = currentPage * visibleCards + 1;
  const end = Math.min(start + visibleCards - 1, cards.length);

  sliderStatus.textContent =
    `Showing ${start} to ${end} of ${cards.length} cards. Page ${currentPage + 1} of ${pageCount}.`;
}

function render() {
  document.documentElement.style.setProperty("--visible-cards", visibleCards);
  renderCards();
  renderPagination();
  updateControls();
}

function goToPreviousPage() {
  if (currentPage > 0) {
    currentPage -= 1;
    render();
  }
}

function goToNextPage() {
  if (currentPage < getPageCount() - 1) {
    currentPage += 1;
    render();
  }
}

function openModal(card, triggerElement) {
  if (!card) return;

  lastFocusedElement = triggerElement;
  modalTitle.textContent = card.title;
  modalMeta.textContent = `${card.category} • ${card.date}`;
  modalImage.src = card.image;
  modalImage.alt = card.imageAlt;
  modalSummary.textContent = card.summary;
  modalDetail.textContent = card.detail;
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  modalCloseButton.focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
  modalImage.src = "";

  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

function getFocusableElements(container) {
  return Array.from(container.querySelectorAll(
    "a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex='-1'])"
  ));
}

function trapModalFocus(event) {
  if (modalBackdrop.hidden || event.key !== "Tab") return;

  const focusableElements = getFocusableElements(modalBackdrop);
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
}

previousButton.addEventListener("click", goToPreviousPage);
nextButton.addEventListener("click", goToNextPage);

sliderViewport.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    goToPreviousPage();
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    goToNextPage();
  }

  if (event.key === "Home") {
    event.preventDefault();
    currentPage = 0;
    render();
  }

  if (event.key === "End") {
    event.preventDefault();
    currentPage = getPageCount() - 1;
    render();
  }
});

window.addEventListener("resize", () => {
  const newVisibleCards = getVisibleCardCount();

  if (newVisibleCards !== visibleCards) {
    visibleCards = newVisibleCards;
    currentPage = Math.min(currentPage, getPageCount() - 1);
    render();
  }
});

modalCloseButton.addEventListener("click", closeModal);
modalFooterCloseButton.addEventListener("click", closeModal);

modalBackdrop.addEventListener("click", event => {
  if (event.target === modalBackdrop) {
    closeModal();
  }
});

document.addEventListener("keydown", event => {
  if (!modalBackdrop.hidden && event.key === "Escape") {
    closeModal();
  }

  trapModalFocus(event);
});

render();
