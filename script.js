// Payment Methods Data
const paymentData = [
  {
    id: 'upi',
    name: 'UPI',
    icon: 'smartphone',
    fee: 0,
    feeText: '0% (Free)',
    speedScore: 95,
    speedText: 'Instant (< 2s)',
    availability: '24/7/365',
    securityScore: 85,
    securityText: 'High (Device + PIN)',
    description: 'Based on your priority, UPI is the fastest, cheapest, and most efficient payment method for regular transactions.'
  },
  {
    id: 'cc',
    name: 'Credit Card',
    icon: 'credit-card',
    fee: 1.5,
    feeText: '1.5% - 2.5% MDR',
    speedScore: 80,
    speedText: 'Fast (2-5s)',
    availability: '24/7/365',
    securityScore: 90,
    securityText: 'Very High (Chargeback)',
    description: 'Credit cards offer the best security and fraud protection, along with rewards, despite higher merchant fees.'
  },
  {
    id: 'dc',
    name: 'Debit Card',
    icon: 'credit-card',
    fee: 0.9,
    feeText: '0.9% MDR',
    speedScore: 80,
    speedText: 'Fast (2-5s)',
    availability: '24/7/365',
    securityScore: 80,
    securityText: 'High (PIN / OTP)',
    description: 'Debit cards provide direct bank deduction with moderate security and reasonable processing speeds.'
  },
  {
    id: 'netbanking',
    name: 'Net Banking',
    icon: 'landmark',
    fee: 0.1,
    feeText: 'Flat ₹5 - ₹15',
    speedScore: 60,
    speedText: 'Moderate (Depends on NEFT/IMPS)',
    availability: '24/7 (Mostly)',
    securityScore: 95,
    securityText: 'Maximum (2FA + Bank Portal)',
    description: 'Net banking provides the highest level of security and high transaction limits, ideal for large transfers.'
  }
];

// Initialize Lucide Icons
lucide.createIcons();

// --- Navigation & Routing Logic ---
const navBtns = document.querySelectorAll('.nav-btn');
const pages = document.querySelectorAll('.page');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const mobileNav = document.querySelector('.mobile-nav');
const startCompareBtn = document.querySelector('.start-compare-btn');

function navigateTo(targetId) {
  // Update active class on nav buttons
  navBtns.forEach(btn => {
    if (btn.dataset.target === targetId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update active class on pages
  pages.forEach(page => {
    if (page.id === targetId) {
      page.classList.add('active');
    } else {
      page.classList.remove('active');
    }
  });

  // Close mobile nav if open
  mobileNav.classList.remove('show');
  
  // Re-render dashboard if compare page is shown
  if (targetId === 'compare') {
    renderDashboard();
  }
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

navBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const target = e.currentTarget.dataset.target;
    navigateTo(target);
  });
});

startCompareBtn.addEventListener('click', () => {
  navigateTo('compare');
});

mobileMenuBtn.addEventListener('click', () => {
  mobileNav.classList.toggle('show');
});


// --- Compare Dashboard Logic ---
let activeFilters = ['upi', 'cc', 'dc', 'netbanking'];
let currentPriority = 'speed';
let compareChart = null;

const filtersContainer = document.getElementById('method-filters');
const tableBody = document.getElementById('table-body');
const priorityRadios = document.querySelectorAll('input[name="priority"]');

// Render Checkboxes
function initFilters() {
  filtersContainer.innerHTML = '';
  paymentData.forEach(method => {
    const label = document.createElement('label');
    label.className = 'check-label';
    label.innerHTML = `
      <input type="checkbox" value="${method.id}" checked>
      <span class="custom-checkbox"></span> ${method.name}
    `;
    filtersContainer.appendChild(label);
  });

  // Listen for checkbox changes
  const checkboxes = document.querySelectorAll('#method-filters input[type="checkbox"]');
  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      activeFilters = Array.from(checkboxes)
        .filter(i => i.checked)
        .map(i => i.value);
      renderDashboard();
    });
  });
  
  // Listen for priority changes
  priorityRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      currentPriority = e.target.value;
      renderDashboard();
    });
  });
}

function getStatusBadge(type, value) {
  if (type === 'fee') {
    if (value === 0) return '<span class="status-badge status-good">Free</span>';
    if (value < 1) return '<span class="status-badge status-avg">Low</span>';
    return '<span class="status-badge status-bad">High</span>';
  }
  if (type === 'speed') {
    if (value >= 90) return '<span class="status-badge status-good">Instant</span>';
    if (value >= 75) return '<span class="status-badge status-avg">Fast</span>';
    return '<span class="status-badge status-bad">Slow</span>';
  }
  if (type === 'security') {
    if (value >= 90) return '<span class="status-badge status-good">Max</span>';
    return '<span class="status-badge status-good">High</span>';
  }
  return '';
}

function renderTable(activeData) {
  tableBody.innerHTML = '';
  if (activeData.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Please select at least one method to compare.</td></tr>';
    return;
  }

  activeData.forEach(method => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="method-cell">
          <i data-lucide="${method.icon}" style="width:18px;height:18px"></i>
          ${method.name}
        </div>
      </td>
      <td>${method.feeText} ${getStatusBadge('fee', method.fee)}</td>
      <td>${method.speedText} ${getStatusBadge('speed', method.speedScore)}</td>
      <td>${method.availability}</td>
      <td>${method.securityText} ${getStatusBadge('security', method.securityScore)}</td>
    `;
    tableBody.appendChild(tr);
  });
  
  // Re-initialize icons for newly added HTML
  lucide.createIcons();
}

function updateBestOption(activeData) {
  const card = document.getElementById('best-option-card');
  const title = document.getElementById('best-title');
  const desc = document.getElementById('best-description');
  const icon = document.getElementById('best-icon');

  if (activeData.length === 0) {
    card.style.display = 'none';
    return;
  }
  
  card.style.display = 'block';

  // Sort logic based on priority
  let best = activeData[0];
  
  activeData.forEach(method => {
    if (currentPriority === 'speed' && method.speedScore > best.speedScore) best = method;
    if (currentPriority === 'cost' && method.fee < best.fee) best = method;
    if (currentPriority === 'security' && method.securityScore > best.securityScore) best = method;
  });

  title.textContent = best.name;
  desc.textContent = best.description;
  
  // Set Icon
  const iconWrapper = document.querySelector('.best-icon-wrapper');
  iconWrapper.innerHTML = `<i data-lucide="${best.icon}"></i>`;
  lucide.createIcons();
}

function renderChart(activeData) {
  const ctx = document.getElementById('comparisonChart').getContext('2d');
  
  if (compareChart) {
    compareChart.destroy();
  }

  if (activeData.length === 0) return;

  const labels = activeData.map(d => d.name);
  const speedData = activeData.map(d => d.speedScore);
  const securityData = activeData.map(d => d.securityScore);

  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = "'Inter', sans-serif";

  compareChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Processing Speed',
          data: speedData,
          backgroundColor: 'rgba(99, 102, 241, 0.7)',
          borderColor: 'rgba(99, 102, 241, 1)',
          borderWidth: 1,
          borderRadius: 4
        },
        {
          label: 'Security Level',
          data: securityData,
          backgroundColor: 'rgba(16, 185, 129, 0.7)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 1,
          borderRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          position: 'top',
        }
      }
    }
  });
}

function renderDashboard() {
  const activeData = paymentData.filter(d => activeFilters.includes(d.id));
  renderTable(activeData);
  updateBestOption(activeData);
  renderChart(activeData);
}

// Initialize application
initFilters();
renderDashboard();
