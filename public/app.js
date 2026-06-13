/**
 * Smile Edge — Dashboard Frontend Logic
 * Pure client-side EJS compilation and html2pdf.js generation.
 * Run entirely in the browser without backend server dependencies.
 */

// Base64 encoded JPEG representation of photo_2026-06-14_02-17-51.jpg
const LOGO_BASE64 = `data:image/jpeg;base64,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Z2QLyL79IcvhQ8tTSM/rKqv8ArJGMSNv3csWNq4kbW5y9y4A+tZ7b5WRYjkcn+7upvKC4gj/TC+/MVAPnrVfkRo8/4Fyf6bXkEyly0VxLWF5c2npInXbcC3FDC/xbex9LC67bg25oST+fsS/8HAJnjLT3jz4a0ez2o05yqrl4B31gFlTt7C5Pd2IJ59Wv8LVgvsTc3Ps+UXePYN+H5j88x+eY/PMfnmPzzH5qL3LdfbuHZcqu5/n7E3/H4V68jve2ywUuywKvIsZXahaIhVaWFw02t+oMzxtzzG4i88e9saJYhuX++Mpg8KxEwzpwX+MLpq02QMIMBubn2fKLvHF72xp6gJza5HpwN+Hwho7AiLpany0zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp20zp257:`;

document.addEventListener('DOMContentLoaded', () => {
  // ======================================
  // Tab Navigation
  // ======================================
  const tabs = document.querySelectorAll('.nav-tab');
  const invoiceSection = document.getElementById('invoiceSection');
  const contractSection = document.getElementById('contractSection');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const target = tab.dataset.tab;
      if (target === 'invoice') {
        invoiceSection.classList.add('active');
        contractSection.classList.remove('active');
      } else {
        contractSection.classList.add('active');
        invoiceSection.classList.remove('active');
      }
    });
  });

  // ======================================
  // Set default dates
  // ======================================
  const today = new Date().toISOString().split('T')[0];
  const dueDate = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  document.getElementById('invoiceDate').value = today;
  document.getElementById('invoiceDueDate').value = dueDate;
  document.getElementById('contractDate').value = today;

  // ======================================
  // Line Items Management
  // ======================================
  let itemCount = 1;
  const lineItemsContainer = document.getElementById('lineItemsContainer');
  const addLineItemBtn = document.getElementById('addLineItem');

  addLineItemBtn.addEventListener('click', () => {
    const idx = itemCount++;
    const itemDiv = document.createElement('div');
    itemDiv.className = 'line-item';
    itemDiv.dataset.index = idx;
    itemDiv.innerHTML = `
      <button type="button" class="remove-item" onclick="this.parentElement.remove()">&times;</button>
      <div class="form-row four-col">
        <div class="form-group span-2">
          <label>Description</label>
          <input type="text" name="items[${idx}].description" placeholder="UGC Video Ad Creative" required>
        </div>
        <div class="form-group">
          <label>Rate (₹)</label>
          <input type="number" name="items[${idx}].rate" placeholder="5000" step="0.01" required>
        </div>
        <div class="form-group">
          <label>Qty</label>
          <input type="number" name="items[${idx}].quantity" placeholder="1" min="1" value="1" required>
        </div>
      </div>
      <input type="text" name="items[${idx}].subtext" placeholder="Optional subtext / notes" class="subtext-input">
    `;
    lineItemsContainer.appendChild(itemDiv);
  });

  // ======================================
  // Form Data Collection
  // ======================================
  function collectInvoiceData() {
    const form = document.getElementById('invoiceForm');
    const data = {
      invoiceNumber: form.querySelector('[name="invoiceNumber"]').value,
      date: form.querySelector('[name="date"]').value,
      dueDate: form.querySelector('[name="dueDate"]').value,
      clientName: form.querySelector('[name="clientName"]').value,
      clientEmail: form.querySelector('[name="clientEmail"]').value,
      clientAddress: form.querySelector('[name="clientAddress"]').value,
      clientPhone: form.querySelector('[name="clientPhone"]').value,
      discount: parseFloat(form.querySelector('[name="discount"]').value) || 0,
      taxPercentage: parseFloat(form.querySelector('[name="taxPercentage"]').value) || 0,
      currencySymbol: form.querySelector('[name="currencySymbol"]').value || '₹',
      notes: form.querySelector('[name="notes"]').value,
      agencyName: 'Smile Edge',
      agencyEmail: 'contact@smileedge.com',
      agencyAddress: 'Mumbai, India',
      lineItems: []
    };

    // Collect line items
    const lineItems = lineItemsContainer.querySelectorAll('.line-item');
    lineItems.forEach(item => {
      const idx = item.dataset.index;
      const desc = item.querySelector(`[name="items[${idx}].description"]`).value;
      const rate = parseFloat(item.querySelector(`[name="items[${idx}].rate"]`).value) || 0;
      const qty = parseInt(item.querySelector(`[name="items[${idx}].quantity"]`).value) || 1;
      const subtext = item.querySelector(`[name="items[${idx}].subtext"]`).value;

      if (desc) {
        data.lineItems.push({
          description: desc,
          rate: rate,
          quantity: qty,
          amount: rate * qty,
          subtext: subtext
        });
      }
    });

    // Calculate totals
    data.subtotal = data.lineItems.reduce((sum, i) => sum + i.amount, 0);
    data.tax = (data.subtotal - data.discount) * (data.taxPercentage / 100);
    data.total = data.subtotal - data.discount + data.tax;

    return data;
  }

  function collectContractData() {
    const form = document.getElementById('contractForm');
    return {
      clientName: form.querySelector('[name="clientName"]').value,
      clientEmail: form.querySelector('[name="clientEmail"]').value,
      clientAddress: form.querySelector('[name="clientAddress"]').value,
      contractDate: form.querySelector('[name="contractDate"]').value,
      deliverables: form.querySelector('[name="deliverables"]').value,
      totalInvestment: parseFloat(form.querySelector('[name="totalInvestment"]').value) || 0,
      revisionsAllowed: parseInt(form.querySelector('[name="revisionsAllowed"]').value) || 1,
      adRightsPeriod: form.querySelector('[name="adRightsPeriod"]').value || '3 months',
      paymentSchedule: form.querySelector('[name="paymentSchedule"]').value,
      governingLaw: form.querySelector('[name="governingLaw"]').value || 'laws of India',
      agencySignerName: form.querySelector('[name="agencySignerName"]').value,
      agencySignerTitle: form.querySelector('[name="agencySignerTitle"]').value || 'Director',
      currencySymbol: form.querySelector('[name="currencySymbol"]').value || '₹',
      agencyName: 'Smile Edge',
      agencyEmail: 'contact@smileedge.com',
      agencyAddress: 'Mumbai, India'
    };
  }

  // ======================================
  // Toast Notifications
  // ======================================
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // ======================================
  // Client-Side PDF Generation & Preview
  // ======================================
  function generatePDFClientSide(templateId, data, fileName) {
    // Inject base64 logo
    data.logoBase64 = LOGO_BASE64;

    const templateEl = document.getElementById(templateId);
    if (!templateEl) {
      throw new Error(`Template not found: ${templateId}`);
    }

    const templateText = templateEl.innerHTML;
    
    // Render templates with client-side EJS
    const html = ejs.render(templateText, { data });

    // Create container element in DOM
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.innerHTML = html;
    document.body.appendChild(container);

    // Set layout options for html2pdf
    const opt = {
      margin: templateId === 'invoiceTemplate' ? [12, 12, 12, 12] : [15, 15, 15, 15],
      filename: fileName,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2.5, // Crisp resolution
        useCORS: true,
        logging: false
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // Save PDF file
    return html2pdf().set(opt).from(container).save().then(() => {
      document.body.removeChild(container);
    });
  }

  function showPreviewClientSide(templateId, data) {
    // Inject base64 logo
    data.logoBase64 = LOGO_BASE64;

    const templateEl = document.getElementById(templateId);
    if (!templateEl) {
      throw new Error(`Template not found: ${templateId}`);
    }

    const templateText = templateEl.innerHTML;
    const html = ejs.render(templateText, { data });

    const previewFrame = document.getElementById('previewFrame');
    const previewModal = document.getElementById('previewModal');

    previewFrame.srcdoc = html;
    previewModal.classList.add('active');
  }

  // ======================================
  // Invoice Form Submit
  // ======================================
  document.getElementById('invoiceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('generateInvoiceBtn');
    
    try {
      btn.classList.add('loading');
      btn.disabled = true;
      updateStatus('Generating PDF...', 'working');

      const data = collectInvoiceData();
      
      if (data.lineItems.length === 0) {
        throw new Error('Add at least one line item');
      }

      const fileName = `invoice_${data.invoiceNumber.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
      await generatePDFClientSide('invoiceTemplate', data, fileName);
      
      showToast(`Invoice ${data.invoiceNumber} generated and downloaded!`, 'success');
      updateStatus('Ready', 'ready');
    } catch (error) {
      showToast(error.message, 'error');
      updateStatus('Error', 'error');
      setTimeout(() => updateStatus('Ready', 'ready'), 3000);
    } finally {
      btn.classList.remove('loading');
      btn.disabled = false;
    }
  });

  // ======================================
  // Contract Form Submit
  // ======================================
  document.getElementById('contractForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('generateContractBtn');
    
    try {
      btn.classList.add('loading');
      btn.disabled = true;
      updateStatus('Generating PDF...', 'working');

      const data = collectContractData();
      const fileName = `contract_${data.clientName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
      await generatePDFClientSide('contractTemplate', data, fileName);
      
      showToast(`Contract for ${data.clientName} generated and downloaded!`, 'success');
      updateStatus('Ready', 'ready');
    } catch (error) {
      showToast(error.message, 'error');
      updateStatus('Error', 'error');
      setTimeout(() => updateStatus('Ready', 'ready'), 3000);
    } finally {
      btn.classList.remove('loading');
      btn.disabled = false;
    }
  });

  // ======================================
  // Preview Button Event Listeners
  // ======================================
  document.getElementById('previewInvoiceBtn').addEventListener('click', () => {
    const data = collectInvoiceData();
    if (data.lineItems.length === 0) {
      showToast('Add at least one line item to preview', 'error');
      return;
    }
    showPreviewClientSide('invoiceTemplate', data);
  });

  document.getElementById('previewContractBtn').addEventListener('click', () => {
    const data = collectContractData();
    if (!data.clientName) {
      showToast('Fill in client name to preview', 'error');
      return;
    }
    showPreviewClientSide('contractTemplate', data);
  });

  // ======================================
  // Modal Management
  // ======================================
  const previewModal = document.getElementById('previewModal');
  const previewFrame = document.getElementById('previewFrame');
  const closeModalBtn = document.getElementById('closeModal');

  closeModalBtn.addEventListener('click', () => {
    previewModal.classList.remove('active');
    previewFrame.srcdoc = '';
  });

  previewModal.addEventListener('click', (e) => {
    if (e.target === previewModal) {
      previewModal.classList.remove('active');
      previewFrame.srcdoc = '';
    }
  });

  // ======================================
  // Status Bar
  // ======================================
  function updateStatus(text, state) {
    const statusEl = document.getElementById('navStatus');
    const dot = statusEl.querySelector('.status-dot');
    
    statusEl.childNodes[statusEl.childNodes.length - 1].textContent = ` ${text}`;
    
    if (state === 'ready') {
      dot.style.background = 'var(--success)';
      dot.style.boxShadow = '0 0 8px var(--success)';
    } else if (state === 'working') {
      dot.style.background = 'var(--warning)';
      dot.style.boxShadow = '0 0 8px var(--warning)';
    } else if (state === 'error') {
      dot.style.background = 'var(--error)';
      dot.style.boxShadow = '0 0 8px var(--error)';
    }
  }

  // Keyboard shortcut: Escape closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && previewModal.classList.contains('active')) {
      previewModal.classList.remove('active');
      previewFrame.srcdoc = '';
    }
  });
});
