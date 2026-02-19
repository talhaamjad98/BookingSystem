// ===============================
// Form handling for resources page
// ===============================

// -------------- Helpers --------------
function $(id) {
  return document.getElementById(id);
}

// Timestamp
function timestamp() {
  const now = new Date();
  return now.toISOString().replace('T', ' ').replace('Z', '');
}

// -------------- Form wiring --------------
document.addEventListener("DOMContentLoaded", () => {
  const form = $("resourceForm");
  if (form) {
    form.addEventListener("submit", onSubmit);
  }
});

async function onSubmit(event) {
  event.preventDefault();
  const submitter = event.submitter;
  
  // Extract action from button clicked
  const actionValue = submitter && submitter.value ? submitter.value : "create";
  
  // Collect inputs
  const selectedUnit = document.querySelector('input[name="resourcePriceUnit"]:checked')?.value ?? "";
  const priceRaw = $("resourcePrice")?.value ?? "";
  const resourcePrice = priceRaw === "" ? 0 : Number(priceRaw);

  // Validation: Price must be positive
  if (isNaN(resourcePrice) || resourcePrice < 0) {
    alert("Price must be a positive number");
    return;
  }

  // Validation: Availability check
  const resourceAvailable = $("resourceAvailable")?.checked ?? false;
  if (!resourceAvailable) {
    alert("Booking cannot be created because the resource is not available");
    return;
  }

  // Prepare payload mapping to the IDs generated in resources.js
  // NOTE: Ensure your UI script sets the id "resourceDescription" on the <textarea> itself.
  const payload = {
    action: actionValue,
    resourceName: $("resourceName")?.value ?? "",
    resourceDescription: $("resourceDescription")?.value ?? "",
    resourceAvailable,
    resourcePrice,
    resourcePriceUnit: selectedUnit
  };

  try {
    console.log("--------------------------");
    console.log("The request send to the server " + `[${timestamp()}]`);
    console.log("--------------------------");

    const response = await fetch("/api/resources", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`HTTP ${response.status} ${response.statusText}\n${text}`);
    }

    // Process server response
    const data = await response.json();
    
    // Construct the alert message using the 'echo' object from server
    let msg = "Server response " + `[${timestamp()}]\n`;
    msg += "--------------------------\n";
    msg += "Status ➡️ " + response.status + "\n";
    msg += "Action ➡️ " + (data.echo?.action || actionValue) + "\n";
    msg += "Name ➡️ " + (data.echo?.resourceName || "") + "\n";
    msg += "Description ➡️ " + (data.echo?.resourceDescription || "") + "\n";
    msg += "Availability ➡️ " + (data.echo?.resourceAvailable ? "true" : "false") + "\n";
    msg += "Price unit ➡️ " + (data.echo?.resourcePriceUnit || "") + "\n";

    // Detailed logs in browser console
    console.log("Server response " + `[${timestamp()}]`);
    console.log("--------------------------");
    console.log("Status ➡️ ", response.status);
    console.log("Action ➡️ ", data.echo?.action);
    console.log("Name ➡️ ", data.echo?.resourceName);
    console.log("Description ➡️ ", data.echo?.resourceDescription);
    console.log("Availability ➡️ ", data.echo?.resourceAvailable);
    console.log("Price ➡️ ", data.echo?.resourcePrice);
    console.log("--------------------------");

    alert(msg);

  } catch (err) {
    console.error("POST error:", err);
    alert("An error occurred while sending the request. Please check the console.");
  }
}