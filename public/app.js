const form = document.getElementById("compare-form");
const statusEl = document.getElementById("status");
const submitBtn = document.getElementById("submit-btn");

function setStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "#b00020" : "#1a4d1a";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("");

  const oldBill = document.getElementById("old_bill").files[0];
  const newBill = document.getElementById("new_bill").files[0];
  const oldLabel = document.getElementById("old_label").value.trim();
  const newLabel = document.getElementById("new_label").value.trim();

  if (!oldBill || !newBill) {
    setStatus("Please upload both PDF files.", true);
    return;
  }

  const formData = new FormData();
  formData.append("old_bill", oldBill);
  formData.append("new_bill", newBill);
  if (oldLabel) formData.append("old_label", oldLabel);
  if (newLabel) formData.append("new_label", newLabel);

  submitBtn.disabled = true;
  setStatus("Generating Excel...");

  try {
    const response = await fetch("/api/compare", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error || "Request failed.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gas_bill_comparison.xlsx";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatus("Excel generated and downloaded.");
  } catch (err) {
    setStatus(err.message || "Failed to generate comparison.", true);
  } finally {
    submitBtn.disabled = false;
  }
});
