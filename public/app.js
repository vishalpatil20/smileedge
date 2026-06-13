/**
 * Smile Edge — Dashboard Frontend Logic
 * Handles invoice + contract form submission, live preview, and UI state.
 */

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
  // API Calls
  // ======================================
  async function apiCall(url, data) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const errData = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(errData.error || errData.details || 'Server error');
    }
    
    return response.json();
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
      updateStatus('Processing...', 'working');

      const data = collectInvoiceData();
      
      if (data.lineItems.length === 0) {
        throw new Error('Add at least one line item');
      }

      const result = await apiCall('/api/generate-invoice', data);
      
      showToast(`Invoice ${data.invoiceNumber} generated and downloaded!`, 'success');
      
      // Programmatically trigger download
      if (result.downloadUrl) {
        const link = document.createElement('a');
        link.href = result.downloadUrl;
        link.download = result.fileName || `invoice_${data.invoiceNumber}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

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
      updateStatus('Processing...', 'working');

      const data = collectContractData();
      const result = await apiCall('/api/generate-client-contract', data);
      
      showToast(`Contract for ${data.clientName} generated and downloaded!`, 'success');
      
      // Programmatically trigger download
      if (result.downloadUrl) {
        const link = document.createElement('a');
        link.href = result.downloadUrl;
        link.download = result.fileName || `contract_${data.clientName}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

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
  // Preview Functionality
  // ======================================
  const previewModal = document.getElementById('previewModal');
  const previewFrame = document.getElementById('previewFrame');
  const closeModalBtn = document.getElementById('closeModal');

  async function showPreview(templateName, data) {
    try {
      const response = await fetch('/api/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template: templateName, data })
      });

      if (!response.ok) throw new Error('Preview failed');

      const html = await response.text();
      previewFrame.srcdoc = html;
      previewModal.classList.add('active');
    } catch (error) {
      showToast('Preview failed: ' + error.message, 'error');
    }
  }

  document.getElementById('previewInvoiceBtn').addEventListener('click', () => {
    const data = collectInvoiceData();
    if (data.lineItems.length === 0) {
      showToast('Add at least one line item to preview', 'error');
      return;
    }
    showPreview('invoice', data);
  });

  document.getElementById('previewContractBtn').addEventListener('click', () => {
    const data = collectContractData();
    if (!data.clientName) {
      showToast('Fill in client name to preview', 'error');
      return;
    }
    showPreview('client_contract', data);
  });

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
