const dateFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function localDateKey(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const events = [
  {
    name: "Community Makers Market",
    date: localDateKey(8),
    description: "Meet local makers and browse handcrafted goods, prints, and ceramics.",
  },
  {
    name: "Neighborhood Cleanup",
    date: localDateKey(-6),
    description: "Volunteers met at the park entrance for a morning cleanup.",
  },
  {
    name: "Open-Air Film Night",
    date: localDateKey(16),
    description: "Bring a blanket and settle in for an evening screening under the stars.",
  },
];

const search = document.querySelector("#event-search");
const list = document.querySelector("#event-list");
const count = document.querySelector("#event-count");
const emptyState = document.querySelector("#empty-state");
const form = document.querySelector("#event-form");
const fields = ["name", "date", "description"].map((key) => form.elements.namedItem(key));
const warning = document.querySelector("#form-warning");
const status = document.querySelector("#form-status");

function createEventCard(event, displayDate, today) {
  const card = document.createElement("li");
  card.className = "event-card";
  const isPast = event.date < today;
  card.classList.toggle("past", isPast);

  const title = document.createElement("h3");
  title.textContent = event.name;

  const dateLine = document.createElement("p");
  dateLine.className = "event-date";
  const date = document.createElement("time");
  date.dateTime = event.date;
  date.textContent = displayDate;
  const eventStatus = isPast ? "Past" : event.date === today ? "Today" : "Upcoming";
  dateLine.append(date, ` · ${eventStatus}`);

  const description = document.createElement("p");
  description.className = "event-description";
  description.textContent = event.description;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "delete-button";
  button.textContent = "Delete";
  button.setAttribute("aria-label", `Delete ${event.name}`);
  button.addEventListener("click", () => {
    const buttons = [...list.querySelectorAll("button")];
    const index = buttons.indexOf(button);
    events.splice(events.indexOf(event), 1);
    renderEvents();
    const remaining = list.querySelectorAll("button");
    (remaining[index] ?? remaining[index - 1] ?? search).focus();
  });

  card.append(title, dateLine, description, button);
  return card;
}

function renderEvents() {
  const query = search.value.trim().toLowerCase();
  const today = localDateKey();
  const cards = document.createDocumentFragment();
  let visibleCount = 0;

  events.sort((first, second) => first.date.localeCompare(second.date));
  for (const event of events) {
    const displayDate = dateFormatter.format(new Date(`${event.date}T00:00:00Z`));
    const matches = [event.name, event.date, displayDate].some((value) =>
      value.toLowerCase().includes(query),
    );
    if (matches) {
      cards.append(createEventCard(event, displayDate, today));
      visibleCount += 1;
    }
  }

  list.replaceChildren(cards);
  count.textContent = `${visibleCount} ${visibleCount === 1 ? "event" : "events"}`;
  emptyState.hidden = visibleCount > 0;
  emptyState.textContent = query ? "No events match your search." : "No events yet.";
}

search.addEventListener("input", renderEvents);

form.addEventListener("input", (event) => {
  if (event.target.value.trim() && event.target.validity.valid) {
    event.target.removeAttribute("aria-invalid");
  }
  if (!form.querySelector('[aria-invalid="true"]')) warning.textContent = "";
  status.textContent = "";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  status.textContent = "";
  const invalidFields = fields.filter((field) => !field.value.trim() || !field.validity.valid);
  for (const field of fields) {
    field.removeAttribute("aria-invalid");
  }
  if (invalidFields.length) {
    for (const field of invalidFields) field.setAttribute("aria-invalid", "true");
    warning.textContent = "Enter an event name, a valid date, and a description.";
    invalidFields[0].focus();
    return;
  }

  const [name, date, description] = fields.map((field) => field.value.trim());
  events.push({ name, date, description });
  form.reset();
  warning.textContent = "";
  search.value = "";
  renderEvents();
  status.textContent = `${name} was added.`;
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderEvents();
