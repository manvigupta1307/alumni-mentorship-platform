/* =========================================================================
   ALUMNI BRIDGE — script.js
   Vanilla JS only. Sections are organized as:
   1. Data (mentors, bookings)
   2. Navigation (single-page section switching)
   3. Mentor rendering
   4. Booking modal + simulated submission
   5. Discussion forum (persisted via localStorage)
   6. Dashboard rendering
   ========================================================================= */

/* ---------------------------------------------------------------------
   1. DATA
   Mentor profiles are hard-coded here to simulate what would normally
   come from a backend/database.
--------------------------------------------------------------------- */
const mentors = [
  {
    id: "m1",
    name: "Ananya Rao",
    domain: "Software Engineering",
    experience: 8,
    bio: "Backend engineer building payments infrastructure. Loves helping students prep for SDE interviews.",
    available: true,
  },
  {
    id: "m2",
    name: "Karan Mehta",
    domain: "Product Design",
    experience: 6,
    bio: "Product designer at a fintech startup. Happy to review portfolios and talk design careers.",
    available: true,
  },
  {
    id: "m3",
    name: "Sara Thomas",
    domain: "Data Science",
    experience: 5,
    bio: "ML engineer working on recommendation systems. Can guide on research vs. industry paths.",
    available: false,
  },
  {
    id: "m4",
    name: "Rohit Verma",
    domain: "Product Management",
    experience: 10,
    bio: "Senior PM with experience across B2B and consumer products. Mentors first-time PM applicants.",
    available: true,
  },
  {
    id: "m5",
    name: "Priya Nair",
    domain: "Marketing & Growth",
    experience: 7,
    bio: "Growth marketer who's scaled two startups from seed to Series B. Enjoys case-study style mentoring.",
    available: false,
  },
  {
    id: "m6",
    name: "Aditya Kulkarni",
    domain: "Finance & Consulting",
    experience: 9,
    bio: "Investment banking associate turned consultant. Guides students through case interviews.",
    available: true,
  },
];

// Booking requests are simulated in memory only — cleared on refresh.
// This mirrors the brief, which only asks for simulated booking logic.
let bookingRequests = [];

/* ---------------------------------------------------------------------
   2. NAVIGATION
   No router — nav buttons just toggle which <section class="page"> is
   visible. Re-renders the target section's dynamic content on entry.
--------------------------------------------------------------------- */
const navButtons = document.querySelectorAll("[data-nav]");
const pages = document.querySelectorAll(".page");
const siteHeader = document.querySelector(".site-header");
const navToggle = document.getElementById("navToggle");

function goToSection(id) {
  pages.forEach((p) => p.classList.toggle("active", p.id === id));
  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === id);
  });
  siteHeader.classList.remove("menu-open");

  // Refresh dynamic content whenever a section becomes visible
  if (id === "mentors") renderMentors();
  if (id === "forum") renderForumFeed();
  if (id === "dashboard") renderDashboard();
  if (id === "home") renderHeroStats();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => goToSection(btn.dataset.nav));
});

navToggle.addEventListener("click", () => {
  siteHeader.classList.toggle("menu-open");
});

/* ---------------------------------------------------------------------
   3. MENTOR RENDERING
--------------------------------------------------------------------- */
const mentorGrid = document.getElementById("mentorGrid");

function initials(name) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function renderMentors() {
  mentorGrid.innerHTML = mentors.map((mentor) => `
    <article class="mentor-card">
      <div class="mentor-top">
        <div class="avatar">${initials(mentor.name)}</div>
        <div>
          <div class="mentor-name">${mentor.name}</div>
          <div class="mentor-domain">${mentor.domain}</div>
        </div>
      </div>
      <div class="mentor-exp">${mentor.experience} years of experience</div>
      <p class="mentor-bio">${mentor.bio}</p>
      <div class="mentor-footer">
        <span class="status-badge ${mentor.available ? "available" : "busy"}">
          ${mentor.available ? "Available" : "Fully booked"}
        </span>
        <button
          class="btn btn-primary btn-small"
          data-mentor-id="${mentor.id}"
          ${mentor.available ? "" : "disabled"}
        >
          Request Session
        </button>
      </div>
    </article>
  `).join("");

  // Wire up "Request Session" buttons after render
  mentorGrid.querySelectorAll("[data-mentor-id]").forEach((btn) => {
    btn.addEventListener("click", () => openBookingModal(btn.dataset.mentorId));
  });
}

/* ---------------------------------------------------------------------
   4. BOOKING MODAL
--------------------------------------------------------------------- */
const modalOverlay = document.getElementById("modalOverlay");
const modalClose = document.getElementById("modalClose");
const modalMentorName = document.getElementById("modalMentorName");
const bookingMentorId = document.getElementById("bookingMentorId");
const bookingForm = document.getElementById("bookingForm");
const bookingSuccess = document.getElementById("bookingSuccess");
const bookingSuccessText = document.getElementById("bookingSuccessText");

function openBookingModal(mentorId) {
  const mentor = mentors.find((m) => m.id === mentorId);
  if (!mentor) return;

  modalMentorName.textContent = mentor.name;
  bookingMentorId.value = mentor.id;
  bookingForm.reset();
  bookingForm.style.display = "block";
  bookingSuccess.classList.remove("show");

  // Prevent picking a date in the past
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("preferredDate").min = today;

  modalOverlay.classList.add("open");
}

function closeBookingModal() {
  modalOverlay.classList.remove("open");
}

modalClose.addEventListener("click", closeBookingModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeBookingModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalOverlay.classList.contains("open")) closeBookingModal();
});

bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const mentor = mentors.find((m) => m.id === bookingMentorId.value);

  const request = {
    id: "b" + Date.now(),
    mentorId: mentor.id,
    mentorName: mentor.name,
    studentName: document.getElementById("studentName").value.trim(),
    studentEmail: document.getElementById("studentEmail").value.trim(),
    preferredDate: document.getElementById("preferredDate").value,
    message: document.getElementById("studentMessage").value.trim(),
    submittedAt: new Date().toISOString(),
  };

  // Simulate saving the booking (no backend — kept in memory for this session)
  bookingRequests.unshift(request);

  // Show success feedback inside the modal
  bookingForm.style.display = "none";
  bookingSuccessText.textContent =
    `${mentor.name} will be notified of your request for ${formatDate(request.preferredDate)}.`;
  bookingSuccess.classList.add("show");
});

function formatDate(isoDate) {
  if (!isoDate) return "the requested date";
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

/* ---------------------------------------------------------------------
   5. DISCUSSION FORUM (persisted with localStorage)
--------------------------------------------------------------------- */
const FORUM_KEY = "alumniBridge.forumPosts";

function loadForumPosts() {
  try {
    const raw = localStorage.getItem(FORUM_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.warn("Could not read forum posts from localStorage:", err);
    return [];
  }
}

function saveForumPosts(posts) {
  try {
    localStorage.setItem(FORUM_KEY, JSON.stringify(posts));
  } catch (err) {
    console.warn("Could not save forum posts to localStorage:", err);
  }
}

const forumForm = document.getElementById("forumForm");
const forumFeed = document.getElementById("forumFeed");
const forumCount = document.getElementById("forumCount");
const forumNote = document.getElementById("forumNote");

function renderForumFeed() {
  const posts = loadForumPosts();
  forumCount.textContent = posts.length;

  if (posts.length === 0) {
    forumFeed.innerHTML = `<p class="empty-state">No questions yet — be the first to post one.</p>`;
    return;
  }

  forumFeed.innerHTML = posts.map((post) => `
    <div class="feed-item">
      <span class="feed-name">${escapeHtml(post.name)}</span>
      <span class="feed-time">${timeAgo(post.postedAt)}</span>
      <p>${escapeHtml(post.question)}</p>
    </div>
  `).join("");
}

forumForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("forumName").value.trim();
  const question = document.getElementById("forumQuestion").value.trim();
  if (!name || !question) return;

  const posts = loadForumPosts();
  posts.unshift({
    id: "f" + Date.now(),
    name,
    question,
    postedAt: new Date().toISOString(),
  });
  saveForumPosts(posts);

  forumForm.reset();
  forumNote.textContent = "Your question has been posted.";
  setTimeout(() => (forumNote.textContent = ""), 3000);

  renderForumFeed();
});

// Small helpers
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function timeAgo(isoString) {
  const seconds = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/* ---------------------------------------------------------------------
   6. DASHBOARD
--------------------------------------------------------------------- */
const dashboardStats = document.getElementById("dashboardStats");
const dashboardBookings = document.getElementById("dashboardBookings");
const dashboardForum = document.getElementById("dashboardForum");
const heroStats = document.getElementById("heroStats");

function renderDashboard() {
  const posts = loadForumPosts();

  dashboardStats.innerHTML = `
    <div class="stat-card">
      <span class="num">${mentors.length}</span>
      <span class="label">Total mentors</span>
    </div>
    <div class="stat-card">
      <span class="num">${bookingRequests.length}</span>
      <span class="label">Booking requests (this session)</span>
    </div>
    <div class="stat-card">
      <span class="num">${posts.length}</span>
      <span class="label">Discussion posts</span>
    </div>
  `;

  dashboardBookings.innerHTML = bookingRequests.length
    ? bookingRequests.map((req) => `
        <div class="list-row">
          <div class="row-title">${escapeHtml(req.studentName)} → ${escapeHtml(req.mentorName)}</div>
          <div class="row-meta">${req.studentEmail} · Preferred date: ${formatDate(req.preferredDate)}</div>
          <div class="row-body">${escapeHtml(req.message)}</div>
        </div>
      `).join("")
    : `<p class="empty-state">No booking requests yet.</p>`;

  dashboardForum.innerHTML = posts.length
    ? posts.slice(0, 8).map((post) => `
        <div class="list-row">
          <div class="row-title">${escapeHtml(post.name)}</div>
          <div class="row-meta">${timeAgo(post.postedAt)}</div>
          <div class="row-body">${escapeHtml(post.question)}</div>
        </div>
      `).join("")
    : `<p class="empty-state">No discussion posts yet.</p>`;
}

function renderHeroStats() {
  const posts = loadForumPosts();
  const availableCount = mentors.filter((m) => m.available).length;

  heroStats.innerHTML = `
    <div class="stat-box">
      <span class="num">${mentors.length}</span>
      <span class="label">Alumni mentors</span>
    </div>
    <div class="stat-box">
      <span class="num">${availableCount}</span>
      <span class="label">Open for requests</span>
    </div>
    <div class="stat-box">
      <span class="num">${posts.length}</span>
      <span class="label">Forum questions</span>
    </div>
    <div class="stat-box">
      <span class="num">${bookingRequests.length}</span>
      <span class="label">Sessions requested</span>
    </div>
  `;
}

/* ---------------------------------------------------------------------
   INITIAL RENDER
--------------------------------------------------------------------- */
renderHeroStats();
renderMentors();
renderForumFeed();
renderDashboard();
