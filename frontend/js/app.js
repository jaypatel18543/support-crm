// main page - list tickets with search and filter

const API_BASE = "";  // same origin, no need for full url

let searchTimeout = null;

document.addEventListener("DOMContentLoaded", () => {
    loadTickets();

    // search as you type (debounced)
    document.getElementById("searchInput").addEventListener("input", (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            loadTickets();
        }, 300);
    });

    // filter dropdown
    document.getElementById("statusFilter").addEventListener("change", () => {
        loadTickets();
    });
});


async function loadTickets() {
    const search = document.getElementById("searchInput").value.trim();
    const status = document.getElementById("statusFilter").value;

    // build query params
    let params = new URLSearchParams();
    if (search) params.append("search", search);
    if (status) params.append("status", status);

    const url = `${API_BASE}/api/tickets?${params.toString()}`;

    try {
        const res = await fetch(url);
        const tickets = await res.json();
        renderTickets(tickets);
    } catch (err) {
        console.error("failed to load tickets", err);
        document.getElementById("ticketsList").innerHTML = 
            `<p class="text-red-500 text-center py-6">Something went wrong. Try refreshing.</p>`;
    }
}


function renderTickets(tickets) {
    const container = document.getElementById("ticketsList");
    const countEl = document.getElementById("ticketCount");

    countEl.textContent = `${tickets.length} ticket${tickets.length !== 1 ? 's' : ''} found`;

    if (tickets.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-gray-400">
                <p class="text-4xl mb-2">📭</p>
                <p>No tickets found. Create one to get started!</p>
            </div>`;
        return;
    }

    container.innerHTML = tickets.map(t => `
        <a href="/ticket/${t.ticket_id}" class="ticket-card block bg-white p-4 rounded-lg border border-gray-200 hover:border-indigo-200">
            <div class="flex items-start justify-between gap-3">
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="text-xs font-mono text-gray-400">${t.ticket_id}</span>
                        <span class="status-badge ${getStatusClass(t.status)}">${t.status}</span>
                    </div>
                    <h3 class="font-medium text-gray-800 truncate">${escapeHtml(t.subject)}</h3>
                    <p class="text-sm text-gray-500 mt-0.5">${escapeHtml(t.customer_name)} · ${formatDate(t.created_at)}</p>
                </div>
            </div>
        </a>
    `).join("");
}


function getStatusClass(status) {
    if (status === "Open") return "status-open";
    if (status === "In Progress") return "status-inprogress";
    return "status-closed";
}

function formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}