
const baseURL = "http://localhost:3000";

async function fetchFirstMovie() {
  try {
    const response = await fetch(`${baseURL}/films/1`);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const movie = await response.json();
    renderMovieDetails(movie);
  } catch (error) {
    console.error("Error fetching first movie:", error.message);
  }
}

async function fetchAllMovies() {
  try {
    const response = await fetch(`${baseURL}/films`);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const movies = await response.json();
    const filmList = document.getElementById("films");
    filmList.innerHTML = "";

    movies.forEach((movie) => {
      const li = document.createElement("li");
      li.textContent = movie.title;
      li.className = "film item";

      if (movie.capacity - movie.tickets_sold === 0) {
        li.classList.add("sold-out");
      }

      li.addEventListener("click", () => renderMovieDetails(movie));

      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteMovie(movie.id, li);
      });

      li.appendChild(delBtn);
      filmList.appendChild(li);
    });
  } catch (error) {
    console.error("Error fetching movies:", error.message);
  }
}

// Render movie details
function renderMovieDetails(movie) {
  document.getElementById("poster").src = movie.poster;
  document.getElementById("title").textContent = movie.title;
  document.getElementById("runtime").textContent = movie.runtime + " mins";
  document.getElementById("showtime").textContent = movie.showtime;

  const available = movie.capacity - movie.tickets_sold;
  document.getElementById("available-tickets").textContent = available;

  const buyBtn = document.getElementById("buy-ticket");
  buyBtn.textContent = available > 0 ? "Buy Ticket" : "Sold Out";
  buyBtn.disabled = available === 0;

  buyBtn.onclick = () => handleBuyTicket(movie);
}

// Handle buying a ticket
async function handleBuyTicket(movie) {
  const available = movie.capacity - movie.tickets_sold;

  if (available > 0) {
    const updated = { tickets_sold: movie.tickets_sold + 1 };

    try {
      // Update movie ticket count
      const response = await fetch(`${baseURL}/films/${movie.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });

      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const updatedMovie = await response.json();
      movie.tickets_sold = updatedMovie.tickets_sold;
      renderMovieDetails(updatedMovie);

      // Record ticket purchase
      await fetch(`${baseURL}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ film_id: movie.id, number_of_tickets: 1 }),
      });
    } catch (error) {
      console.error("Error buying ticket:", error.message);
    }
  }
}

// Delete a movie
async function deleteMovie(id, liElement) {
  try {
    const response = await fetch(`${baseURL}/films/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    liElement.remove();
  } catch (error) {
    console.error("Error deleting movie:", error.message);
  }
}

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  fetchFirstMovie();
  fetchAllMovies();
});
