
const API_URL = "https://jsonplaceholder.typicode.com/users";

let contacts = [];
let editingId = null;


// DOM Elements
const contactForm = document.getElementById("contactForm");

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");

const contactList = document.getElementById("contactList");
const searchInput = document.getElementById("searchInput");

const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");

const modalTitle = document.getElementById("modalTitle");
const submitBtn = document.getElementById("submitBtn");


// Bootstrap Modal
const contactModal = new bootstrap.Modal(
    document.getElementById("contactModal")
);


// ================= FETCH CONTACTS =================

async function fetchContacts() {

    try {

        loadingMessage.style.display = "block";

        const savedContacts =
            localStorage.getItem("contacts");

        if (savedContacts) {

            contacts = JSON.parse(savedContacts);

        } else {

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Failed to fetch contacts");
            }

            const data = await response.json();

            contacts = data.map(user => ({

                id: user.id,
                name: user.name,
                phone: user.phone,
                email: user.email

            }));

            saveContacts();
        }

        displayContacts(contacts);

    } catch (error) {

        errorMessage.textContent =
            "Error loading contacts: " + error.message;

    } finally {

        loadingMessage.style.display = "none";
    }
}


// ================= SAVE =================

function saveContacts() {

    localStorage.setItem(
        "contacts",
        JSON.stringify(contacts)
    );
}


// ================= DISPLAY =================

function displayContacts(data) {

    contactList.innerHTML = "";

    if (data.length === 0) {

        contactList.innerHTML = `
            <div class="no-contact">
                No contacts found.
            </div>
        `;

        return;
    }


    data.forEach(contact => {

        const card = document.createElement("div");

        card.className = "contact-card";

        card.innerHTML = `

            <h3>${contact.name}</h3>

            <p>
                <strong> Phone:</strong>
                ${contact.phone}
            </p>

            <p>
                <strong> Email:</strong>
                ${contact.email || "Not available"}
            </p>

            <div class="contact-buttons">

                <button
                    class="edit-btn"
                    onclick="editContact(${contact.id})">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteContact(${contact.id})">
                    Delete
                </button>

            </div>
        `;

        contactList.appendChild(card);

    });
}


// ================= OPEN ADD MODAL =================

function openAddModal() {

    editingId = null;

    contactForm.reset();

    modalTitle.textContent = "Add New Contact";

    submitBtn.textContent = "Add Contact";

    errorMessage.textContent = "";

    contactModal.show();
}


// ================= ADD / UPDATE =================

contactForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();


    // Validation

    if (name === "" || phone === "") {

        errorMessage.textContent =
            "Please enter name and phone number.";

        return;
    }


    // const phonePattern = /^[0-9+\-\s()]{7,20}$/;

    // if (!phonePattern.test(phone)) {

    //     errorMessage.textContent =
    //         "Please enter a valid phone number.";

    //     return;
    // }


    // ================= ADD =================

    if (editingId === null) {

        const newContact = {

            id: Date.now(),

            name: name,

            phone: phone,

            email: email
        };

        contacts.push(newContact);

    }


    // ================= UPDATE =================

    else {

        contacts = contacts.map(contact => {

            if (contact.id === editingId) {

                return {

                    id: contact.id,

                    name: name,

                    phone: phone,

                    email: email
                };
            }

            return contact;
        });
    }


    saveContacts();

    displayContacts(contacts);

    contactForm.reset();

    contactModal.hide();

});


// ================= EDIT =================

function editContact(id) {

    const contact = contacts.find(
        contact => contact.id === id
    );


    if (!contact) {
        return;
    }


    editingId = id;


    nameInput.value = contact.name;

    phoneInput.value = contact.phone;

    emailInput.value = contact.email;


    modalTitle.textContent = "Edit Contact";

    submitBtn.textContent = "Update Contact";

    errorMessage.textContent = "";


    contactModal.show();
}


// ================= DELETE =================

function deleteContact(id) {

    const contact = contacts.find(
        contact => contact.id === id
    );


    if (!contact) {
        return;
    }


    const confirmDelete = confirm(
        `Are you sure you want to delete ${contact.name}?`
    );


    if (!confirmDelete) {
        return;
    }


    contacts = contacts.filter(
        contact => contact.id !== id
    );


    saveContacts();

    displayContacts(contacts);
}


// ================= SEARCH =================

searchInput.addEventListener(
    "input",
    function () {

        const searchText =
            searchInput.value.toLowerCase().trim();


        const filteredContacts =
            contacts.filter(contact => {

                const name =
                    contact.name.toLowerCase();

                const phone =
                    contact.phone.toLowerCase();


                return (
                    name.includes(searchText) ||
                    phone.includes(searchText)
                );

            });


        displayContacts(filteredContacts);

    }
);


// ================= START APPLICATION =================

fetchContacts();