// ticket detail page

const ticketId = window.location.pathname.split("/").pop();

document.addEventListener("DOMContentLoaded", () => {
    loadTicket();
});


async function loadTicket() {
    try {
        const res = await fetch(`/api/tickets/${ticketId}`);
        if (!res.ok) {
            document.getElementById("ticketDetail").innerHTML = 
                `<p class="text-center text-red-500 py-10">Ticket not found.</p>`;
            return;
        }
        const ticket = await res.json();
        renderTicket(ticket);
    } catch (err) {
        console.error(err);
        document.getElementById("ticketDetail").innerHTML = 
            `<p class="text-center text-red-500 py-10">Error loading ticket.</p>`;
    }
}


function renderTicket(t) {
    const container = document.getElementById("ticketDetail");

    container.innerHTML = `
        <!-- header -->
        <div class="flex items-center justify-between mb-4">
            <span class="text-sm font-mono text-gray-400">${t.ticket_id}</span>
            <span class="px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(t.status)}">${t.status}</span>
        </div>

        <!-- ticket info card -->
        <div class="bg-white rounded-xl border p-6 mb-6">
            <h1 class="text-xl font-bold text-gray-800 mb-3">${escapeHtml(t.subject)}</h1>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600 mb-4">
                <div><span class="font-medium text-gray-700">Customer:</span> ${escapeHtml(t.customer_name)}</div>
                <div><span class="font-medium text-gray-700">Email:</span> ${escapeHtml(t.customer_email)}</div>
                <div><span class="font-medium text-gray-700">Created:</span> ${formatDateTime(t.created_at)}</div>
                <div><span class="font-medium text-gray-700">Updated:</span> ${formatDateTime(t.updated_at)}</div>
            </div>

            <div class="border-t pt-4">
                <h3 class="text-sm font-medium text-gray-700 mb-1">Description</h3>
                <p class="text-gray-600 whitespace-pre-wrap">${escapeHtml(t.description)}</p>
            </div>
        </div>

        <!-- update section -->
        <div class="bg-white rounded-xl border p-6 mb-6">
            <h2 class="font-semibold text-gray-800 mb-4">Update Ticket</h2>
            
            <div class="flex flex-col sm:flex-row gap-3 mb-4">
                <select id="statusSelect" class="flex-1 px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-400">
                    <option value="Open" ${t.status === "Open" ? "selected" : ""}>Open</option>
                    <option value="In Progress" ${t.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Closed" ${t.status === "Closed" ? "selected" : ""}>Closed</option>
                </select>
                <button onclick="updateTicket()" class="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
                    Update Status
                </button>
            </div>

            <div class="border-t pt-4">
                <label class="block text-sm font-medium text-gray-700 mb-1">Add a Note</label>
                <textarea id="noteInput" rows="3" placeholder="Write a note or comment..."
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-400 resize-none mb-2"></textarea>
                <button onclick="addNote()" class="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-900 transition">
                    Add Note
                </button>
            </div>

            <div id="updateMsg" class="hidden mt-3 text-sm text-center py-2 rounded-lg"></div>
        </div>

        <!-- notes section -->
        <div class="bg-white rounded-xl border p-6">
            <h2 class="font-semibold text-gray-800 mb-4">Notes & Comments (${t.notes.length})</h2>
            ${t.notes.length === 0 
                ? `<p class="text-gray-400 text-sm">No notes yet.</p>`
                : `<div class="space-y-3">${t.notes.map(n => `
                    <div class="bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <p class="text-sm text-gray-700">${escapeHtml(n.note_text)}</p>
                        <p class="text-xs text-gray-400 mt-1">${formatDateTime(n.created_at)}</p>
                    </div>
                `).join("")}</div>`
            }
        </div>
    `;
}


async function updateTicket() {
    const status = document.getElementById("statusSelect").value;
    
    try {
        const res = await fetch(`/api/tickets/${ticketId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status })
        });
        
        if (res.ok) {
            showUpdateMsg("Status updated!", "success");
            setTimeout(() => loadTicket(), 800);
        }
    } catch (err) {
        showUpdateMsg("Failed to update.", "error");
    }
}


async function addNote() {
    const noteText = document.getElementById("noteInput").value.trim();
    if (!noteText) return;

    try {
        const res = await fetch(`/api/tickets/${ticketId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ note: noteText })
        });

        if (res.ok) {
            showUpdateMsg("Note added!", "success");
            setTimeout(() => loadTicket(), 600);
        }
    } catch (err) {
        showUpdateMsg("Failed to add note.", "error");
    }
}


function showUpdateMsg(text, type) {
    const el = document.getElementById("updateMsg");
    el.textContent = text;
    el.className = `mt-3 text-sm text-center py-2 rounded-lg ${
        type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
    }`;
    el.classList.remove("hidden");
}

function getStatusClass(status) {
    if (status === "Open") return "bg-green-100 text-green-700";
    if (status === "In Progress") return "bg-yellow-100 text-yellow-700";
    return "bg-gray-100 text-gray-600";
}

function formatDateTime(iso) {
    const d = new Date(iso);
    return d.toLocaleString("en-IN", { 
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit" 
    });
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}