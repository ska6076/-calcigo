const dateInput = document.getElementById("date");
const billAmountInput = document.getElementById("billAmount");
const approvedAmountInput = document.getElementById("approvedAmount");
const approvedAmountExtraInput = document.getElementById("approvedAmountExtra");
const useApprovedAmountExtraInput = document.getElementById("useApprovedAmountExtra");
const hospitalDiscountInput = document.getElementById("hospitalDiscount");
const tdEnableInput = document.getElementById("tdEnable");
const tdInput = document.getElementById("tdInfo");
const tdsInput = document.getElementById("tdsInfo");
const ucrInput = document.getElementById("ucrInfo");
const advanceAmountInput = document.getElementById("advanceAmount");
const totalAmountInput = document.getElementById("totalAmount");
const amountToCollectInput = document.getElementById("amountToCollect");
const amountToRefundInput = document.getElementById("amountToRefund");
const copaymentAmountInput = document.getElementById("copaymentAmount");
const differenceAmountInput = document.getElementById("differenceAmount");
const nmeAmountInput = document.getElementById("nmeAmount");
const mergeBtn = document.getElementById("mergeBtn");
const printBtn = document.getElementById("printBtn");
const downloadFormBtn = document.getElementById("downloadFormBtn");
const pdfFileInput = document.getElementById("pdfFile");
// New: separate input/button for reading statement PDFs
const readPdfFileInput = document.getElementById("readPdfFile");
const readPdfBtn = document.getElementById("readPdfBtn");
const form = document.getElementById("clearance-form");
const formActions = document.querySelector(".form-actions");
const ipNoInput = document.getElementById("ipNo");
const patientNameInput = document.getElementById("patientName");
const tpaInput = document.getElementById("tpaName");

/* ════════════════════════════════════════════════════════
   Footer Authentication – Credentials stored in JS file
   ════════════════════════════════════════════════════════ */
const VALID_USER_ID = "123";
const VALID_PASSWORD = "123"; // numbers & alphabet
const AUTH_KEY = "nme_auth_session";

const loginOverlay = document.getElementById("loginOverlay");
const loginBtn = document.getElementById("loginBtn");
const loginUserId = document.getElementById("loginUserId");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");
const logoutBtn = document.getElementById("logoutBtn");
const appFooter = document.getElementById("appFooter");

function showLogin() {
  if (loginOverlay) loginOverlay.classList.remove("hidden");
  if (appFooter) appFooter.style.display = "none";
  if (loginUserId) {
    loginUserId.value = "";
    loginUserId.focus();
  }
  if (loginPassword) loginPassword.value = "";
  if (loginError) loginError.textContent = "";
}

function showApp() {
  if (loginOverlay) loginOverlay.classList.add("hidden");
  if (appFooter) appFooter.style.display = "block";
}

function authenticateUser() {
  const uid = loginUserId ? loginUserId.value.trim() : "";
  const pwd = loginPassword ? loginPassword.value : "";
  if (uid === VALID_USER_ID && pwd === VALID_PASSWORD) {
    localStorage.setItem(AUTH_KEY, "1");
    showApp();
    if (loginError) loginError.textContent = "";
    if (patientNameInput) patientNameInput.focus();
  } else {
    if (loginError) loginError.textContent = "Invalid User ID or Password.";
    if (loginPassword) loginPassword.value = "";
  }
}

function logoutUser() {
  localStorage.removeItem(AUTH_KEY);
  showLogin();
}

if (loginBtn) {
  loginBtn.addEventListener("click", authenticateUser);
}
if (logoutBtn) {
  logoutBtn.addEventListener("click", logoutUser);
}
if (loginUserId) {
  loginUserId.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (loginPassword) loginPassword.focus();
    }
  });
}
if (loginPassword) {
  loginPassword.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      authenticateUser();
    }
  });
}
/* ════════════════════════════════════════════════════════ */

function setTodayDate() {
  if (!dateInput) return;
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const hours = String(today.getHours()).padStart(2, "0");
  const minutes = String(today.getMinutes()).padStart(2, "0");
  dateInput.value = `${day}-${month}-${year} ${hours}:${minutes}`;
}

function updateApprovedTopupState() {
  if (!approvedAmountExtraInput || !useApprovedAmountExtraInput) return;
  approvedAmountExtraInput.disabled = !useApprovedAmountExtraInput.checked;
  const topupAmount = parseFloat(approvedAmountExtraInput.value);
  const hasPrintableTopup = useApprovedAmountExtraInput.checked
    && approvedAmountExtraInput.value.trim() !== ""
    && Number.isFinite(topupAmount);
  approvedAmountExtraInput.closest(".approved-topup-group")
    ?.classList.toggle("has-print-topup", hasPrintableTopup);
  if (!useApprovedAmountExtraInput.checked) {
    approvedAmountExtraInput.value = approvedAmountExtraInput.value || "";
  }
}

function updateTdPrintState() {
  const tdSection = tdEnableInput?.closest(".td-section");
  if (!tdSection || !tdInput || !tdEnableInput) return;
  const tdAmount = parseFloat(tdInput.value);
  const hasPrintableTd = tdEnableInput.checked
    && tdInput.value.trim() !== ""
    && Number.isFinite(tdAmount);
  tdSection.classList.toggle("has-print-td", hasPrintableTd);
}

function calculateTotals() {
  const bill = parseFloat(billAmountInput.value) || 0;
  const approved = parseFloat(approvedAmountInput.value) || 0;
  const topup = useApprovedAmountExtraInput && useApprovedAmountExtraInput.checked
    ? (parseFloat(approvedAmountExtraInput.value) || 0)
    : 0;
  const approvedTotal = approved + topup;
  const discount = parseFloat(hospitalDiscountInput.value) || 0;
  const td = tdEnableInput && tdEnableInput.checked
    ? (parseFloat(tdInput.value) || 0)
    : 0;
  const advance = parseFloat(advanceAmountInput.value) || 0;

  // Step 1: Total Amount = Bill - (Approved + Topup) - Discount - T/D
  let total = bill - approvedTotal - discount - td;
  if (total < 0) total = 0;
  totalAmountInput.value = total.toFixed(2);

  const copay = copaymentAmountInput ? (parseFloat(copaymentAmountInput.value) || 0) : 0;
  const difference = differenceAmountInput ? (parseFloat(differenceAmountInput.value) || 0) : 0;
  const nme = Math.max(0, total - copay - difference);
  if (nmeAmountInput) nmeAmountInput.value = nme.toFixed(2);

  // Step 2: Net after Advance
  let net = total - advance;

  if (net >= 0) {
    // Patient has to pay this much
    amountToCollectInput.value = net.toFixed(2);
    amountToRefundInput.value = "0.00";
  } else {
    // Hospital has to refund this much
    amountToCollectInput.value = "0.00";
    amountToRefundInput.value = Math.abs(net).toFixed(2);
  }
}

// Helper functions for parsing amounts from text
function parseAmountString(str) {
  if (!str) return null;
  var cleaned = str.replace(/[, ]/g, "");
  var num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function extractAmount(text, labelPattern) {
  var re = new RegExp(labelPattern + "\s*[:\-]?\s*([0-9,.]+)", "i");
  var match = text.match(re);
  if (!match) return null;
  return parseAmountString(match[1]);
}

function hasAnyDeductionEnabled() {
  return !!(tdEnableInput && tdEnableInput.checked);
}

// Auto-set date on page load
window.addEventListener("load", () => {
  // Check auth state – stay logged in across refreshes
  const isAuth = localStorage.getItem(AUTH_KEY) === "1";
  if (isAuth) {
    showApp();
  } else {
    showLogin();
  }

  setTodayDate();
  updateApprovedTopupState();
  calculateTotals();

  // Prepare TPA option list for quick keyboard selection
  if (tpaInput) {
    const optionNodes = document.querySelectorAll("#tpaList option");
    window._tpaOptions = Array.from(optionNodes).map(o => o.value);
  }

  // Initialize discount field states
  if (tdInput) {
    tdInput.disabled = !(tdEnableInput && tdEnableInput.checked);
  }
  updateTdPrintState();
  // Configure PDF.js worker if available (for reading statement PDFs)
  if (window.pdfjsLib && pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }
});

billAmountInput.addEventListener("input", calculateTotals);
approvedAmountInput.addEventListener("input", calculateTotals);
if (approvedAmountExtraInput) {
  approvedAmountExtraInput.addEventListener("input", () => {
    updateApprovedTopupState();
    calculateTotals();
  });
}
if (useApprovedAmountExtraInput) {
  useApprovedAmountExtraInput.addEventListener("change", () => {
    updateApprovedTopupState();
    calculateTotals();
  });
}
hospitalDiscountInput.addEventListener("input", calculateTotals);
tdInput.addEventListener("input", calculateTotals);
advanceAmountInput.addEventListener("input", calculateTotals);
if (copaymentAmountInput) {
  copaymentAmountInput.addEventListener("input", calculateTotals);
}
if (differenceAmountInput) {
  differenceAmountInput.addEventListener("input", calculateTotals);
}
if (tdEnableInput) {
  tdEnableInput.addEventListener("change", () => {
    if (tdInput) {
      tdInput.disabled = !tdEnableInput.checked;
      if (!tdEnableInput.checked) {
        tdInput.value = "";
      }
    }
    updateTdPrintState();
    calculateTotals();
  });
}
if (tdInput) {
  tdInput.addEventListener("input", () => {
    updateTdPrintState();
    calculateTotals();
  });
}
if (tdsInput) {
  tdsInput.addEventListener("input", calculateTotals);
}
if (ucrInput) {
  ucrInput.addEventListener("input", calculateTotals);
}

// Allow Enter key to snap to the closest matching TPA name
if (tpaInput) {
  tpaInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // don't submit the form
      const val = tpaInput.value.trim().toLowerCase();
      if (!val || !window._tpaOptions) return;
      const match = window._tpaOptions.find(v => v.toLowerCase().startsWith(val));
      if (match) {
        tpaInput.value = match;
      }
    }
  });
}

// After reset, put today date back
form.addEventListener("reset", () => {
  setTimeout(() => {
    setTodayDate();
    if (tdEnableInput && tdInput) {
      tdEnableInput.checked = false;
      tdInput.disabled = true;
      tdInput.value = "";
    }
    updateTdPrintState();
    if (useApprovedAmountExtraInput) {
      useApprovedAmountExtraInput.checked = false;
    }
    if (approvedAmountExtraInput) {
      approvedAmountExtraInput.value = "";
    }
    updateApprovedTopupState();
    calculateTotals();
  }, 0);
});

async function downloadFormOnly() {
  // State for temporarily hiding UI while capturing output
  let previousDisplay = null;
  let tdPrevVisibility = null;
  let tdSection = null;
  let discountCheckboxes = [];
  let layoutPrevDisplay = null;
  let topupGroup = null;
  let topupGroupPrevDisplay = null;
  let topupTogglePrevDisplay = null;
  const layoutSection = document.querySelector(".layout");

  try {
    if (downloadFormBtn) {
      downloadFormBtn.disabled = true;
      downloadFormBtn.textContent = "Preparing...";
    }

    // Hide action buttons
    if (formActions) {
      previousDisplay = formActions.style.display;
      formActions.style.display = "none";
    }

    // ── NEW: Hide the icon strip so it never appears in the downloaded PDF ──
    if (layoutSection) {
      layoutPrevDisplay = layoutSection.style.display;
      layoutSection.style.display = "none";
    }

    topupGroup = approvedAmountExtraInput?.closest(".approved-topup-group");
    if (topupGroup) {
      topupGroupPrevDisplay = topupGroup.style.display;
      if (!topupGroup.classList.contains("has-print-topup")) {
        topupGroup.style.display = "none";
      } else if (useApprovedAmountExtraInput) {
        topupTogglePrevDisplay = useApprovedAmountExtraInput.style.display;
        useApprovedAmountExtraInput.style.display = "none";
      }
    }

    // Hide or adjust deduction section depending on checkbox state
    tdSection = document.querySelector(".td-section");
    if (tdSection && !hasAnyDeductionEnabled()) {
      tdPrevVisibility = tdSection.style.visibility;
      tdSection.style.visibility = "hidden";
    } else if (hasAnyDeductionEnabled()) {
      discountCheckboxes = [tdEnableInput].filter(Boolean);
      discountCheckboxes.forEach((checkbox) => {
        checkbox.dataset.previousDisplay = checkbox.style.display;
        checkbox.style.display = "none";
      });
    }

    // Capture the form page as image (same settings as merge)
    const pageElement = document.querySelector(".page");
    const canvas = await html2canvas(pageElement, { scale: 1.5 });
    const imgData = canvas.toDataURL("image/jpeg", 0.85);

    const { jsPDF } = window.jspdf;
    const pdfDoc = new jsPDF("p", "mm", "a4");
    const imgProps = pdfDoc.getImageProperties(imgData);
    const pdfWidth = pdfDoc.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdfDoc.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
    const formPdfBytes = pdfDoc.output("arraybuffer");

    const blob = new Blob([formPdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;

    // Filename: "ipNo patientName FORM.pdf" if available
    const ipValForm = ((ipNoInput && ipNoInput.value) ? ipNoInput.value : "").trim();
    const patientValForm = ((patientNameInput && patientNameInput.value) ? patientNameInput.value : "").trim();
    const sanitizeForm = function (str) { return str.replace(/[\/:*?"<>|]/g, "_"); };

    let fileNameForm = "insurance-clearance-form.pdf";
    if (ipValForm || patientValForm) {
      const parts = [];
      if (ipValForm) parts.push(sanitizeForm(ipValForm));
      if (patientValForm) parts.push(sanitizeForm(patientValForm));
      parts.push("FORM");
      fileNameForm = parts.join(" ") + ".pdf";
    }

    a.download = fileNameForm;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Restore hidden elements
    if (layoutSection) {
      layoutSection.style.display = layoutPrevDisplay || "";
    }
    if (topupGroup && topupGroupPrevDisplay !== null) {
      topupGroup.style.display = topupGroupPrevDisplay;
    }
    if (topupTogglePrevDisplay !== null && useApprovedAmountExtraInput) {
      useApprovedAmountExtraInput.style.display = topupTogglePrevDisplay;
    }
    if (tdSection && tdPrevVisibility !== null) {
      tdSection.style.visibility = tdPrevVisibility;
    }
    if (discountCheckboxes.length) {
      discountCheckboxes.forEach((checkbox) => {
        checkbox.style.display = checkbox.dataset.previousDisplay || "";
      });
      discountCheckboxes = [];
    }
    if (formActions) {
      formActions.style.display = previousDisplay || "";
    }

    if (downloadFormBtn) {
      downloadFormBtn.textContent = "Download Form";
      downloadFormBtn.disabled = false;
    }
  } catch (err) {
    // Restore on error too
    if (layoutSection) {
      layoutSection.style.display = layoutPrevDisplay || "";
    }
    if (topupGroup && topupGroupPrevDisplay !== null) {
      topupGroup.style.display = topupGroupPrevDisplay;
    }
    if (topupTogglePrevDisplay !== null && useApprovedAmountExtraInput) {
      useApprovedAmountExtraInput.style.display = topupTogglePrevDisplay;
    }
    if (tdSection && tdPrevVisibility !== null) {
      tdSection.style.visibility = tdPrevVisibility;
    }
    if (discountCheckboxes.length) {
      discountCheckboxes.forEach((checkbox) => {
        checkbox.style.display = checkbox.dataset.previousDisplay || "";
      });
      discountCheckboxes = [];
    }
    if (formActions) {
      formActions.style.display = previousDisplay || "";
    }

    console.error(err);
    alert("Error while downloading form PDF. Please try again.");
    if (downloadFormBtn) {
      downloadFormBtn.textContent = "Download Form";
      downloadFormBtn.disabled = false;
    }
  }
}

async function readPdfAndFill() {
  if (!readPdfFileInput || !readPdfFileInput.files || !readPdfFileInput.files[0]) {
    alert("Please choose a statement PDF to read.");
    return;
  }
  if (!window.pdfjsLib) {
    alert("PDF reader library is not loaded.");
    return;
  }

  const file = readPdfFileInput.files[0];

  try {
    if (readPdfBtn) {
      readPdfBtn.disabled = true;
      readPdfBtn.textContent = "Reading...";
    }

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let fullText = "";

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const strings = content.items.map(function (it) { return it.str; });
      fullText += strings.join(" ") + "\n";
    }

    const summary = [];

    // Approved / Authorised Amount -> Approved Amount field
    let approvedVal = extractAmount(fullText, "Approved Amount");
    if (approvedVal === null) {
      approvedVal = extractAmount(fullText, "Authorised Amount");
    }
    if (approvedVal !== null && approvedAmountInput) {
      approvedAmountInput.value = approvedVal.toFixed(2);
      summary.push("Approved/Authorised Amount: " + approvedVal.toFixed(2));
    }

    // Total Bill Amount -> Bill Amount field
    const totalBillVal = extractAmount(fullText, "Total Bill Amount|Total Bill");
    if (totalBillVal !== null && billAmountInput) {
      billAmountInput.value = totalBillVal.toFixed(2);
      summary.push("Total Bill Amount: " + totalBillVal.toFixed(2));
    }

    // Network Hospital discount -> Hospital Discount field (if present)
    let netHospDiscVal = extractAmount(fullText, "Network Hospital discount");
    if (netHospDiscVal === null) {
      netHospDiscVal = extractAmount(fullText, "Network Hospital Discount");
    }
    if (netHospDiscVal !== null && hospitalDiscountInput) {
      hospitalDiscountInput.value = netHospDiscVal.toFixed(2);
      summary.push("Network Hospital discount: " + netHospDiscVal.toFixed(2));
    }

    // Other values: Bill items not covered, Discount, Co-Pay, Other Deductions, Non-payables
    const billItemsNotCovered = extractAmount(fullText, "Bill items not covered");
    if (billItemsNotCovered !== null) {
      summary.push("Bill items not covered: " + billItemsNotCovered.toFixed(2));
    }

    const discountVal = extractAmount(fullText, "Discount");
    if (discountVal !== null) {
      summary.push("Discount: " + discountVal.toFixed(2));
    }

    const copayVal = extractAmount(fullText, "Co[- ]?Pay");
    if (copayVal !== null) {
      summary.push("Co-Pay: " + copayVal.toFixed(2));
    }

    const otherDedVal = extractAmount(fullText, "Other Deductions");
    if (otherDedVal !== null) {
      summary.push("Other Deductions: " + otherDedVal.toFixed(2));
    }

    const nonPayablesVal = extractAmount(fullText, "Non-payables|Non payables");
    if (nonPayablesVal !== null) {
      summary.push("Non-payables: " + nonPayablesVal.toFixed(2));
    }

    // Recalculate totals after filling fields
    calculateTotals();

    // Apply the extracted values onto the form (Remarks box) in place
    if (summary.length) {
      var remarksEl = document.getElementById("remarks");
      if (remarksEl) {
        var text = summary.join("\n");
        if (remarksEl.value && remarksEl.value.trim().length > 0) {
          remarksEl.value += "\n" + text;
        } else {
          remarksEl.value = text;
        }
      }
      alert("Values read from PDF:\n" + summary.join("\n"));
    } else {
      alert("Could not find any of the expected amounts in the PDF.");
    }

    if (readPdfBtn) {
      readPdfBtn.textContent = "Read PDF";
      readPdfBtn.disabled = false;
    }
  } catch (err) {
    console.error(err);
    alert("Error while reading PDF. Please check the file and try again.");
    if (readPdfBtn) {
      readPdfBtn.textContent = "Read PDF";
      readPdfBtn.disabled = false;
    }
  }
}

async function mergePdfWithForm() {
  if (!pdfFileInput.files || !pdfFileInput.files[0]) {
    alert("Please choose a PDF file to merge.");
    return;
  }

  const file = pdfFileInput.files[0];

  // State for temporarily hiding UI while capturing output
  let previousDisplay = null;
  let tdPrevVisibility = null;
  let tdSection = null;
  let discountCheckboxes = [];
  let layoutPrevDisplay = null;
  const layoutSection = document.querySelector(".layout");

  try {
    mergeBtn.disabled = true;
    const originalText = mergeBtn.textContent;
    mergeBtn.textContent = "Merging...";

    // Temporarily hide buttons so they don't appear in the merged output
    if (formActions) {
      previousDisplay = formActions.style.display;
      formActions.style.display = "none";
    }

    // ── NEW: Hide the icon strip so it never appears in the merged PDF ──
    if (layoutSection) {
      layoutPrevDisplay = layoutSection.style.display;
      layoutSection.style.display = "none";
    }

    // Temporarily hide the deduction section if none are enabled so it won't show in merged PDF
    tdSection = document.querySelector(".td-section");
    if (tdSection && !hasAnyDeductionEnabled()) {
      tdPrevVisibility = tdSection.style.visibility;
      tdSection.style.visibility = "hidden";
    } else if (hasAnyDeductionEnabled()) {
      discountCheckboxes = [tdEnableInput].filter(Boolean);
      discountCheckboxes.forEach((checkbox) => {
        checkbox.dataset.previousDisplay = checkbox.style.display;
        checkbox.style.display = "none";
      });
    }

    // 1. Capture the form page as an image (slightly lower scale to reduce size)
    const pageElement = document.querySelector(".page");
    const canvas = await html2canvas(pageElement, { scale: 1.5 });

    // Use JPEG instead of PNG for much smaller file size with near-identical visual quality
    const imgData = canvas.toDataURL("image/jpeg", 0.85);

    // 2. Turn that image into a one-page PDF using jsPDF
    const { jsPDF } = window.jspdf;
    const pdfDoc = new jsPDF("p", "mm", "a4");
    const imgProps = pdfDoc.getImageProperties(imgData);
    const pdfWidth = pdfDoc.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdfDoc.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
    const formPdfBytes = pdfDoc.output("arraybuffer");

    // 3. Load the uploaded PDF and the form PDF using pdf-lib
    const uploadedBytes = await file.arrayBuffer();
    const mergedPdf = await PDFLib.PDFDocument.create();
    const formPdf = await PDFLib.PDFDocument.load(formPdfBytes);
    const otherPdf = await PDFLib.PDFDocument.load(uploadedBytes);

    const [formPage] = await mergedPdf.copyPages(formPdf, [0]);
    mergedPdf.addPage(formPage);

    const otherPages = await mergedPdf.copyPages(otherPdf, otherPdf.getPageIndices());
    otherPages.forEach(p => mergedPdf.addPage(p));

    const mergedBytes = await mergedPdf.save();

    // 4. Trigger download of the merged PDF with dynamic name
    const blob = new Blob([mergedBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;

    // Build filename: "ipNo patientName APPROVED.pdf"
    const ipVal = ((ipNoInput && ipNoInput.value) ? ipNoInput.value : "").trim();
    const patientVal = ((patientNameInput && patientNameInput.value) ? patientNameInput.value : "").trim();
    const sanitize = function (str) { return str.replace(/[\/:*?"<>|]/g, "_"); };

    let fileName = "insurance-clearance-merged.pdf";
    if (ipVal || patientVal) {
      const parts = [];
      if (ipVal) parts.push(sanitize(ipVal));
      if (patientVal) parts.push(sanitize(patientVal));
      parts.push("APPROVAL");
      fileName = parts.join(" ") + ".pdf";
    }

    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Restore temporarily hidden elements
    if (layoutSection) {
      layoutSection.style.display = layoutPrevDisplay || "";
    }
    if (tdSection && tdPrevVisibility !== null) {
      tdSection.style.visibility = tdPrevVisibility;
    }
    if (discountCheckboxes.length) {
      discountCheckboxes.forEach((checkbox) => {
        checkbox.style.display = checkbox.dataset.previousDisplay || "";
      });
      discountCheckboxes = [];
    }
    if (formActions) {
      formActions.style.display = previousDisplay || "";
    }

    mergeBtn.textContent = originalText;
    mergeBtn.disabled = false;
  } catch (err) {
    // Ensure we restore actions and button state even on error
    if (layoutSection) {
      layoutSection.style.display = layoutPrevDisplay || "";
    }
    if (tdSection && tdPrevVisibility !== null) {
      tdSection.style.visibility = tdPrevVisibility;
    }
    if (discountCheckboxes.length) {
      discountCheckboxes.forEach((checkbox) => {
        checkbox.style.display = checkbox.dataset.previousDisplay || "";
      });
      discountCheckboxes = [];
    }
    if (formActions) {
      formActions.style.display = previousDisplay || "";
    }
    console.error(err);
    alert("Error while merging PDF. Please try again.");
    mergeBtn.textContent = "Merge PDF";
    mergeBtn.disabled = false;
  }
}

mergeBtn.addEventListener("click", mergePdfWithForm);
if (printBtn) {
  printBtn.addEventListener("click", () => window.print());
}
if (downloadFormBtn) {
  downloadFormBtn.addEventListener("click", downloadFormOnly);
}
if (readPdfBtn) {
  readPdfBtn.addEventListener("click", readPdfAndFill);
}
