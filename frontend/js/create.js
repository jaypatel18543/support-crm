// create ticket form handler

document.getElementById("ticketForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const form = e.target;
    const btn = form.querySelector("button[type='submit']");
    const msgEl = document.getElementById("formMessage");

    // grab form data
    const payload = {
        customer_name: form.customer_name.value.trim(),
        customer_email: form.customer_email.value.trim(),
        subject: form.subject.value.trim(),
        description: form.description.value.trim()
    };

    // basic validation
    if (!payload.customer_name || !payload.customer_email || !payload.subject || !payload.description) {
        showMsg("Please fill in all fields.", "error");
        return;
    }

    btn.disabled = true;
    btn.textContent = "Creating...";

    try {
        const res = await fetch("/api/tickets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.ok) {
            showMsg(`✅ Ticket ${data.ticket_id} created! Redirecting...`, "success");
            setTimeout(() => {
                window.location.href = `/ticket/${data.ticket_id}`;
            }, 1200);
        } else {
            showMsg(data.detail || "Failed to create ticket.", "error");
        }
    } catch (err) {
        showMsg("Network error. Please try again.", "error");
    } finally {
        btn.disabled = false;
        btn.textContent = "Create Ticket";
    }
});


function showMsg(text, type) {
    const el = document.getElementById("formMessage");
    el.textContent = text;
    el.className = `text-center py-2 rounded-lg text-sm ${
        type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
    }`;
    el.classList.remove("hidden");
}