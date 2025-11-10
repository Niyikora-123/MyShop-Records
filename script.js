// ========================================
// SIGNUP FORM HANDLER
// ========================================
// Only runs if signup form exists on the page
if (document.getElementById('signupForm')) {
    document.getElementById('signupForm').addEventListener('submit', function (e) {
        e.preventDefault();

        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Check if passwords match
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }

        // Check password length
        if (password.length < 6) {
            alert('Password must be at least 6 characters long!');
            return;
        }

        // Get existing users
        const users = JSON.parse(localStorage.getItem('users')) || [];

        // Check if username already exists
        if (users.find(u => u.username === username)) {
            alert('Username already exists!');
            return;
        }

        // Create new user
        const newUser = {
            firstName: firstName,
            lastName: lastName,
            username: username,
            password: password,
            shopName: `${firstName}'s Shop`
        };

        users.push(newUser);

        // Save to localStorage
        localStorage.setItem('users', JSON.stringify(users));

        alert('Account created successfully! Please login.');
        window.location.href = 'login.html';
    });
}

// ========================================
// LOGIN FORM HANDLER
// ========================================
// Only runs if login form exists on the page
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', function (e) {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('users')) || [];

        // Find matching user
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            // Save current user
            localStorage.setItem('currentUser', JSON.stringify({
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                shopName: user.shopName
            }));

            alert('Login successful!');
            window.location.href = 'dashboard.html';
        } else {
            alert('Invalid username or password!');
        }
    });
}

// ========================================
// DASHBOARD CODE
// ========================================
// Only runs if dashboard elements exist

// Global variables
let currentUser = null;
let sales = [];
let expenses = [];

// Check if user is logged in
function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        alert('Please login first!');
        window.location.href = 'login.html';
        return false;
    }
    currentUser = JSON.parse(user);
    displayUserInfo();
    return true;
}

// Display user information
function displayUserInfo() {
    const userInfoEl = document.getElementById('userInfo');
    if (userInfoEl && currentUser) {
        userInfoEl.textContent = `Welcome, ${currentUser.firstName} ${currentUser.lastName}`;
    }
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}

// Load data from localStorage for current user
function loadData() {
    if (!currentUser) return;

    sales = JSON.parse(localStorage.getItem(`sales_${currentUser.username}`)) || [];
    expenses = JSON.parse(localStorage.getItem(`expenses_${currentUser.username}`)) || [];

    updateStats();
    renderSales();
    renderExpenses();
}

// Save data to localStorage for current user
function saveData() {
    if (!currentUser) return;

    localStorage.setItem(`sales_${currentUser.username}`, JSON.stringify(sales));
    localStorage.setItem(`expenses_${currentUser.username}`, JSON.stringify(expenses));
}

// Format currency in Rwandan Francs
function formatCurrency(amount) {
    return `Frw ${amount.toLocaleString('en-RW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Set today's date as default
function setTodayDate() {
    const saleDate = document.getElementById('saleDate');
    const expenseDate = document.getElementById('expenseDate');
    const dailyActivityDate = document.getElementById('dailyActivityDate');

    const today = new Date().toISOString().split('T')[0];

    if (saleDate) saleDate.value = today;
    if (expenseDate) expenseDate.value = today;
    if (dailyActivityDate) dailyActivityDate.value = today;
}

// Show tab
function showTab(tabName) {
    // Remove active class from all tabs and contents
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    // Add active class to clicked tab and corresponding content
    event.target.classList.add('active');
    const tabContent = document.getElementById(`${tabName}Tab`);
    if (tabContent) {
        tabContent.classList.add('active');
    }
}

// ========================================
// SALES MANAGEMENT
// ========================================

// Add Sale
if (document.getElementById('salesForm')) {
    document.getElementById('salesForm').addEventListener('submit', function (e) {
        e.preventDefault();

        const sale = {
            id: Date.now(),
            date: document.getElementById('saleDate').value,
            product: document.getElementById('saleProduct').value,
            amount: parseFloat(document.getElementById('saleAmount').value),
            notes: document.getElementById('saleNotes').value
        };

        sales.unshift(sale); // Add to beginning of array
        saveData();
        updateStats();
        renderSales();
        this.reset();
        setTodayDate();

        alert('✅ Sale added successfully!');
    });
}

// Delete Sale
function deleteSale(id) {
    if (confirm('Are you sure you want to delete this sale?')) {
        sales = sales.filter(s => s.id !== id);
        saveData();
        updateStats();
        renderSales();
        loadDailyActivity(); // Update daily activity if needed
        alert('Sale deleted successfully!');
    }
}

// Render Sales
function renderSales() {
    const tbody = document.getElementById('salesTableBody');
    if (!tbody) return;

    if (sales.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <div>
                        <h4>No sales recorded yet</h4>
                        <p>Start by adding your first sale above</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = sales.map(sale => `
        <tr>
            <td>${sale.date}</td>
            <td>${sale.product}</td>
            <td><strong>${formatCurrency(sale.amount)}</strong></td>
            <td>${sale.notes || '-'}</td>
            <td><button class="btn-delete" onclick="deleteSale(${sale.id})">Delete</button></td>
        </tr>
    `).join('');
}

// ========================================
// EXPENSES MANAGEMENT
// ========================================

// Add Expense
if (document.getElementById('expensesForm')) {
    document.getElementById('expensesForm').addEventListener('submit', function (e) {
        e.preventDefault();

        const expense = {
            id: Date.now(),
            date: document.getElementById('expenseDate').value,
            category: document.getElementById('expenseCategory').value,
            description: document.getElementById('expenseDescription').value,
            amount: parseFloat(document.getElementById('expenseAmount').value),
            notes: document.getElementById('expenseNotes').value
        };

        expenses.unshift(expense); // Add to beginning of array
        saveData();
        updateStats();
        renderExpenses();
        this.reset();
        setTodayDate();

        alert('✅ Expense added successfully!');
    });
}

// Delete Expense
function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(e => e.id !== id);
        saveData();
        updateStats();
        renderExpenses();
        loadDailyActivity(); // Update daily activity if needed
        alert('Expense deleted successfully!');
    }
}

// Render Expenses
function renderExpenses() {
    const tbody = document.getElementById('expensesTableBody');
    if (!tbody) return;

    if (expenses.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <div>
                        <h4>No expenses recorded yet</h4>
                        <p>Start by adding your first expense above</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = expenses.map(expense => `
        <tr>
            <td>${expense.date}</td>
            <td><span style="background: #f3e8ff; color: #7c3aed; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.875rem; font-weight: 500;">${expense.category}</span></td>
            <td>${expense.description}</td>
            <td><strong>${formatCurrency(expense.amount)}</strong></td>
            <td>${expense.notes || '-'}</td>
            <td><button class="btn-delete" onclick="deleteExpense(${expense.id})">Delete</button></td>
        </tr>
    `).join('');
}

// ========================================
// STATISTICS
// ========================================

// Update Stats
function updateStats() {
    const totalSalesEl = document.getElementById('totalSales');
    const totalExpensesEl = document.getElementById('totalExpenses');
    const netProfitEl = document.getElementById('netProfit');

    if (!totalSalesEl || !totalExpensesEl || !netProfitEl) return;

    const totalSales = sales.reduce((sum, sale) => sum + sale.amount, 0);
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const netProfit = totalSales - totalExpenses;

    totalSalesEl.textContent = formatCurrency(totalSales);
    totalExpensesEl.textContent = formatCurrency(totalExpenses);
    netProfitEl.textContent = formatCurrency(netProfit);

    // Change color based on profit/loss
    if (netProfit < 0) {
        netProfitEl.style.color = '#ff6b6b';
    } else {
        netProfitEl.style.color = 'white';
    }
}

// ========================================
// DAILY ACTIVITY
// ========================================

// Load Daily Activity
function loadDailyActivity() {
    const dailyActivityDateEl = document.getElementById('dailyActivityDate');
    if (!dailyActivityDateEl) return;

    const selectedDate = dailyActivityDateEl.value;

    const dailySales = sales.filter(s => s.date === selectedDate);
    const dailyExpenses = expenses.filter(e => e.date === selectedDate);

    const dailySalesTotal = dailySales.reduce((sum, sale) => sum + sale.amount, 0);
    const dailyExpensesTotal = dailyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const dailyProfit = dailySalesTotal - dailyExpensesTotal;

    const dailySalesTotalEl = document.getElementById('dailySalesTotal');
    const dailyExpensesTotalEl = document.getElementById('dailyExpensesTotal');
    const dailyProfitEl = document.getElementById('dailyProfit');

    if (dailySalesTotalEl) dailySalesTotalEl.textContent = formatCurrency(dailySalesTotal);
    if (dailyExpensesTotalEl) dailyExpensesTotalEl.textContent = formatCurrency(dailyExpensesTotal);
    if (dailyProfitEl) {
        dailyProfitEl.textContent = formatCurrency(dailyProfit);

        // Change color based on profit/loss
        if (dailyProfit < 0) {
            dailyProfitEl.style.color = '#ff6b6b';
        } else {
            dailyProfitEl.style.color = 'white';
        }
    }

    renderDailyActivityDetails(dailySales, dailyExpenses);
}

// Render Daily Activity Details
function renderDailyActivityDetails(dailySales, dailyExpenses) {
    const content = document.getElementById('dailyActivityContent');
    if (!content) return;

    content.innerHTML = `
        <div style="margin-top: 2rem;">
            <h4 style="margin-bottom: 1rem; color: #333; font-size: 1.25rem;">
                📊 Sales (${dailySales.length})
            </h4>
            ${dailySales.length > 0 ? `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Product/Service</th>
                                <th>Amount</th>
                                <th>Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${dailySales.map(s => `
                                <tr>
                                    <td>${s.product}</td>
                                    <td><strong>${formatCurrency(s.amount)}</strong></td>
                                    <td>${s.notes || '-'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : '<p style="color: #6b7280; padding: 1rem 0; text-align: center; background: #f9fafb; border-radius: 8px;">No sales for this date</p>'}
            
            <h4 style="margin: 2rem 0 1rem 0; color: #333; font-size: 1.25rem;">
                💰 Expenses (${dailyExpenses.length})
            </h4>
            ${dailyExpenses.length > 0 ? `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Description</th>
                                <th>Amount</th>
                                <th>Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${dailyExpenses.map(e => `
                                <tr>
                                    <td><span style="background: #f3e8ff; color: #7c3aed; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.875rem; font-weight: 500;">${e.category}</span></td>
                                    <td>${e.description}</td>
                                    <td><strong>${formatCurrency(e.amount)}</strong></td>
                                    <td>${e.notes || '-'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : '<p style="color: #6b7280; padding: 1rem 0; text-align: center; background: #f9fafb; border-radius: 8px;">No expenses for this date</p>'}
        </div>
    `;
}

// ========================================
// DEBUGGING & CONSOLE HELPERS
// ========================================

// View all data in console
function viewAllData() {
    console.log('%c=== MyShop Records Data ===', 'color: #9333EA; font-size: 16px; font-weight: bold;');
    console.log('Current User:', currentUser);
    console.log('Sales:', sales);
    console.log('Expenses:', expenses);
    console.log('---');
    console.log('Total Sales:', sales.length > 0 ? formatCurrency(sales.reduce((sum, s) => sum + s.amount, 0)) : 'Frw 0');
    console.log('Total Expenses:', expenses.length > 0 ? formatCurrency(expenses.reduce((sum, e) => sum + e.amount, 0)) : 'Frw 0');
    console.log('Net Profit:', formatCurrency((sales.reduce((sum, s) => sum + s.amount, 0)) - (expenses.reduce((sum, e) => sum + e.amount, 0))));
    console.log('%c==========================', 'color: #9333EA;');
}

// View all users
function viewAllUsers() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    console.log('%c=== All Registered Users ===', 'color: #9333EA; font-size: 16px; font-weight: bold;');
    console.table(users);
    console.log('Total Users:', users.length);
    console.log('%c==========================', 'color: #9333EA;');
}

// View all localStorage
function viewLocalStorage() {
    console.log('%c=== All LocalStorage Data ===', 'color: #9333EA; font-size: 16px; font-weight: bold;');
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        try {
            const value = JSON.parse(localStorage.getItem(key));
            console.log(`${key}:`, value);
        } catch (e) {
            console.log(`${key}:`, localStorage.getItem(key));
        }
    }
    console.log('%c==========================', 'color: #9333EA;');
}

// View specific user's data
function viewUserData(username) {
    const userSales = JSON.parse(localStorage.getItem(`sales_${username}`)) || [];
    const userExpenses = JSON.parse(localStorage.getItem(`expenses_${username}`)) || [];

    console.log(`%c=== Data for ${username} ===`, 'color: #9333EA; font-size: 16px; font-weight: bold;');
    console.log('Sales:', userSales);
    console.log('Expenses:', userExpenses);
    console.log('Total Sales:', formatCurrency(userSales.reduce((sum, s) => sum + s.amount, 0)));
    console.log('Total Expenses:', formatCurrency(userExpenses.reduce((sum, e) => sum + e.amount, 0)));
    console.log('%c==========================', 'color: #9333EA;');
}

// Clear all data (use with caution!)
function clearAllData() {
    if (confirm('⚠️ This will delete ALL data including users, sales, and expenses. Are you sure?')) {
        if (confirm('⚠️ Are you REALLY sure? This cannot be undone!')) {
            localStorage.clear();
            alert('✅ All data cleared!');
            window.location.href = 'index.html';
        }
    }
}

// Export data as JSON
function exportData() {
    if (!currentUser) {
        alert('❌ Please login first to export data!');
        return;
    }

    const data = {
        user: currentUser,
        sales: sales,
        expenses: expenses,
        statistics: {
            totalSales: sales.reduce((sum, s) => sum + s.amount, 0),
            totalExpenses: expenses.reduce((sum, e) => sum + e.amount, 0),
            netProfit: sales.reduce((sum, s) => sum + s.amount, 0) - expenses.reduce((sum, e) => sum + e.amount, 0)
        },
        exportDate: new Date().toISOString()
    };

    console.log('%c=== Exported Data ===', 'color: #9333EA; font-size: 16px; font-weight: bold;');
    console.log(JSON.stringify(data, null, 2));
    console.log('%c====================', 'color: #9333EA;');

    // Copy to clipboard
    navigator.clipboard.writeText(JSON.stringify(data, null, 2)).then(() => {
        alert('✅ Data copied to clipboard!');
    }).catch(() => {
        alert('❌ Failed to copy. Check console for data.');
    });
}

// Make functions available globally for console use
window.viewAllData = viewAllData;
window.viewAllUsers = viewAllUsers;
window.viewLocalStorage = viewLocalStorage;
window.viewUserData = viewUserData;
window.clearAllData = clearAllData;
window.exportData = exportData;
window.logout = logout;
window.showTab = showTab;
window.deleteSale = deleteSale;
window.deleteExpense = deleteExpense;
window.loadDailyActivity = loadDailyActivity;

// ========================================
// INITIALIZATION
// ========================================

// Initialize on load
window.addEventListener('load', function () {
    // Check if we're on the dashboard page
    if (document.getElementById('salesForm') || document.getElementById('expensesForm')) {
        if (checkAuth()) {
            loadData();
            setTodayDate();
            loadDailyActivity();
        }
    }

    // Show console commands only once
    if (!window.consoleCommandsShown) {
        console.log('%c📊 MyShop Records - Console Commands Available:', 'color: #9333EA; font-size: 16px; font-weight: bold;');
        console.log('%cviewAllData()', 'color: #7C3AED; font-weight: bold;', '- View current user data');
        console.log('%cviewAllUsers()', 'color: #7C3AED; font-weight: bold;', '- View all registered users');
        console.log('%cviewLocalStorage()', 'color: #7C3AED; font-weight: bold;', '- View all localStorage');
        console.log('%cviewUserData("username")', 'color: #7C3AED; font-weight: bold;', '- View specific user data');
        console.log('%cexportData()', 'color: #7C3AED; font-weight: bold;', '- Export and copy data to clipboard');
        console.log('%cclearAllData()', 'color: #ef4444; font-weight: bold;', '- Clear all data (⚠️ Warning!)');
        console.log(' ');
        window.consoleCommandsShown = true;
    }
});