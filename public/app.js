const fakeTransactions = [
  { _id: "1", description: "Lidl shop", amount: 32.50, type: "expense", category: "Groceries", date: "2026-11-20" },
  { _id: "2", description: "Part-time job", amount: 250, type: "income", category: "Wages", date: "2026-11-15" },
  { _id: "3", description: "Leap card top-up", amount: 20, type: "expense", category: "Transport", date: "2026-11-10" },
  { _id: "4", description: "Cinema", amount: 12, type: "expense", category: "Entertainment", date: "2026-10-28" },
  { _id: "5", description: "Rent", amount: 400, type: "expense", category: "Rent", date: "2026-10-01" }
];
function renderTable(transactions) {
  const tBody = document.getElementById("transactions-body");
  tBody.innerHTML = "";

  transactions.forEach(t => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${t.date}</td>
      <td>${t.description}</td>
      <td>${t.category}</td>
      <td>${t.type}</td>
      <td>€${t.amount}</td>
    `;
    tBody.appendChild(row);
  });
}

const fakeBudget = 800;

function renderCards(transactions) {
  let spent = 0;
  let income = 0;

  transactions.forEach(t => {
    if (t.type === "expense") {
      spent = spent + t.amount;
    } else if (t.type === "income") {
      income = income + t.amount;
    }
  });

  const remaining = fakeBudget - spent;

  document.getElementById("total-budget").textContent = "€" + fakeBudget;
  document.getElementById("total-spent").textContent = "€" + spent.toFixed(2);
  document.getElementById("total-remaining").textContent = "€" + remaining.toFixed(2);

  document.getElementById("total-income").textContent = "€" + income.toFixed(2);
}
function renderCategoryChart(transactions){
    const totals = {};
    transactions.forEach(t =>{
        if(t.type === "expense"){
            if(!totals[t.category]){
                totals[t.category] = 0;
            }
            totals[t.category]= totals[t.category] + t.amount;
        }
    });
      const ctx = document.getElementById("spentByCategoryChart");
    new Chart(ctx, {
        type: "pie",
        data: {
            labels: Object.keys(totals),
            datasets: [{
                data: Object.values(totals)
            }]
        }
    });
    
}

renderCards(fakeTransactions);
renderCategoryChart(fakeTransactions);

renderTable(fakeTransactions);

console.log(fakeTransactions);