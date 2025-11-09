document.addEventListener('DOMContentLoaded', function() {
    const loanForm = document.getElementById('loanForm');
    const resultsDiv = document.getElementById('results');
    const toggleScheduleBtn = document.getElementById('toggleSchedule');
    const amortizationSchedule = document.getElementById('amortizationSchedule');

    loanForm.addEventListener('submit', function(e) {
        e.preventDefault();
        calculateLoan();
    });

    toggleScheduleBtn.addEventListener('click', function() {
        amortizationSchedule.classList.toggle('hidden');
        toggleScheduleBtn.textContent = amortizationSchedule.classList.contains('hidden')
            ? 'View Amortization Schedule'
            : 'Hide Amortization Schedule';
    });

    function calculateLoan() {
        // Get input values
        const loanAmount = parseFloat(document.getElementById('loanAmount').value);
        const interestRate = parseFloat(document.getElementById('interestRate').value);
        const loanTerm = parseInt(document.getElementById('loanTerm').value);
        const downPayment = parseFloat(document.getElementById('downPayment').value) || 0;

        // Validate inputs
        if (isNaN(loanAmount) || isNaN(interestRate) || isNaN(loanTerm)) {
            alert('Please fill in all required fields with valid numbers');
            return;
        }

        if (downPayment >= loanAmount) {
            alert('Down payment must be less than the loan amount');
            return;
        }

        // Calculate actual loan amount after down payment
        const actualLoanAmount = loanAmount - downPayment;

        // Convert annual interest rate to monthly and decimal
        const monthlyInterestRate = (interestRate / 100) / 12;

        // Calculate monthly payment using the loan payment formula
        // M = P * [r(1+r)^n] / [(1+r)^n - 1]
        let monthlyPayment;
        if (monthlyInterestRate === 0) {
            // If interest rate is 0, payment is just principal divided by months
            monthlyPayment = actualLoanAmount / loanTerm;
        } else {
            monthlyPayment = actualLoanAmount *
                (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, loanTerm)) /
                (Math.pow(1 + monthlyInterestRate, loanTerm) - 1);
        }

        // Calculate total amount paid and total interest
        const totalAmountPaid = monthlyPayment * loanTerm;
        const totalInterest = totalAmountPaid - actualLoanAmount;

        // Display results
        document.getElementById('monthlyPayment').textContent = formatCurrency(monthlyPayment);
        document.getElementById('totalInterest').textContent = formatCurrency(totalInterest);
        document.getElementById('totalAmount').textContent = formatCurrency(totalAmountPaid);
        document.getElementById('actualLoan').textContent = formatCurrency(actualLoanAmount);

        // Generate amortization schedule
        generateAmortizationSchedule(actualLoanAmount, monthlyPayment, monthlyInterestRate, loanTerm);

        // Show results
        resultsDiv.classList.remove('hidden');

        // Reset schedule visibility
        amortizationSchedule.classList.add('hidden');
        toggleScheduleBtn.textContent = 'View Amortization Schedule';
    }

    function generateAmortizationSchedule(principal, monthlyPayment, monthlyRate, months) {
        const scheduleBody = document.getElementById('scheduleBody');
        scheduleBody.innerHTML = '';

        let balance = principal;

        for (let i = 1; i <= months; i++) {
            const interestPayment = balance * monthlyRate;
            const principalPayment = monthlyPayment - interestPayment;
            balance -= principalPayment;

            // Prevent negative balance due to floating point errors
            if (balance < 0.01) balance = 0;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${i}</td>
                <td>${formatCurrency(monthlyPayment)}</td>
                <td>${formatCurrency(principalPayment)}</td>
                <td>${formatCurrency(interestPayment)}</td>
                <td>${formatCurrency(balance)}</td>
            `;
            scheduleBody.appendChild(row);
        }
    }

    function formatCurrency(amount) {
        return '$' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    }
});
