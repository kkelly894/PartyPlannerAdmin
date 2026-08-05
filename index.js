// Constants

const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "/2603-FTB-CT-WEB-PT";
const API = BASE + COHORT;

// State

let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

// API functions

async function getParties() {
  try {
    const response = await fetch(API + "/events");
    const result = await response.json();

    parties = result.data;

    render();
  } catch (error) {
    console.error("There was an error getting the parties.", error);
  }
}

async function getParty(id) {
  try {
    const response = await fetch(API + "/events/" + id);
    const result = await response.json();

    selectedParty = result.data;

    render();
  } catch (error) {
    console.error("There was an error getting the party.", error);
  }
}

async function getRsvps() {
  try {
    const response = await fetch(API + "/rsvps");
    const result = await response.json();

    rsvps = result.data;

    render();
  } catch (error) {
    console.error("There was an error getting the RSVPs.", error);
  }
}

async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();

    guests = result.data;

    render();
  } catch (error) {
    console.error("There was an error getting the guests.", error);
  }
}

async function addParty(newParty) {
  try {
    await fetch(API + "/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newParty),
    });

    await getParties();
  } catch (error) {
    console.error("There was an error adding the party.", error);
  }
}

async function deleteParty(id) {
  try {
    await fetch(API + "/events/" + id, {
      method: "DELETE",
    });

    selectedParty = undefined;

    await getParties();
  } catch (error) {
    console.error("There was an error deleting the party.", error);
  }
}

// Components

function NewPartyForm() {
  const form = document.createElement("form");

  form.innerHTML = `
    <h2>Add a New Party</h2>

    <label>
      Name
      <input type="text" name="name" required />
    </label>

    <label>
      Description
      <input type="text" name="description" required />
    </label>

    <label>
      Date
      <input type="date" name="date" required />
    </label>

    <label>
      Location
      <input type="text" name="location" required />
    </label>

    <button type="submit">Add Party</button>
  `;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = new FormData(form);

    const name = formData.get("name");
    const description = formData.get("description");
    const date = formData.get("date");
    const location = formData.get("location");

    const isoDate = new Date(date).toISOString();

    const newParty = {
      name: name,
      description: description,
      date: isoDate,
      location: location,
    };

    await addParty(newParty);

    form.reset();
  });

  return form;
}

function PartyListItem(party) {
  const listItem = document.createElement("li");

  if (selectedParty && party.id === selectedParty.id) {
    listItem.classList.add("selected");
  }

  listItem.innerHTML = `
    <a href="#selected">${party.name}</a>
  `;

  listItem.addEventListener("click", function () {
    getParty(party.id);
  });

  return listItem;
}

function PartyList() {
  const partyList = document.createElement("ul");

  partyList.classList.add("parties");

  const partyItems = parties.map(PartyListItem);

  partyList.replaceChildren(...partyItems);

  return partyList;
}

function SelectedParty() {
  if (!selectedParty) {
    const message = document.createElement("p");

    message.textContent = "Please select a party to learn more.";

    return message;
  }

  const partyDetails = document.createElement("section");

  partyDetails.innerHTML = `
    <h3>${selectedParty.name} #${selectedParty.id}</h3>

    <time datetime="${selectedParty.date}">
      ${selectedParty.date.slice(0, 10)}
    </time>

    <address>${selectedParty.location}</address>

    <p>${selectedParty.description}</p>

    <h4>Guest List</h4>

    <GuestList></GuestList>

    <button type="button">Delete Party</button>
  `;

  const guestList = GuestList();
  const guestListPlaceholder = partyDetails.querySelector("GuestList");

  guestListPlaceholder.replaceWith(guestList);

  const deleteButton = partyDetails.querySelector("button");

  deleteButton.addEventListener("click", function () {
    deleteParty(selectedParty.id);
  });

  return partyDetails;
}

function GuestList() {
  const guestList = document.createElement("ul");

  const guestsAtParty = guests.filter(function (guest) {
    return rsvps.find(function (rsvp) {
      return rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id;
    });
  });

  const guestItems = guestsAtParty.map(function (guest) {
    const guestItem = document.createElement("li");

    guestItem.textContent = guest.name;

    return guestItem;
  });

  guestList.replaceChildren(...guestItems);

  return guestList;
}

// Render

function render() {
  const app = document.querySelector("#app");

  app.innerHTML = `
    <h1>Party Planner Admin</h1>

    <NewPartyForm></NewPartyForm>

    <main>
      <section>
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
      </section>

      <section id="selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
      </section>
    </main>
  `;

  const formPlaceholder = app.querySelector("NewPartyForm");
  const partyListPlaceholder = app.querySelector("PartyList");
  const selectedPartyPlaceholder = app.querySelector("SelectedParty");

  formPlaceholder.replaceWith(NewPartyForm());
  partyListPlaceholder.replaceWith(PartyList());
  selectedPartyPlaceholder.replaceWith(SelectedParty());
}

// Initialize

async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
}

init();
