//global variables
let allCategories = []
let budgetAmount = 0
let categoryChart = null
let monthlyChart = null
let allTransactions = []
async function apiGrabber(){ //function to get the data from mongo db 
  const response = await fetch("http://127.0.0.1:3001/api/Category") //fecthing data 
  const data = await response.json() //decalring the data 
  const categorySelect = document.getElementById("filter-category")
  const formSelect = document.getElementById("category")
  console.log(categorySelect)//finding the dropdown
  data.forEach(category =>{ //looping through the categorys and displaying name in dropdown
    const formOption = document.createElement("option")
    formOption.textContent = category.name
    formOption.value = category._id 
    formSelect.appendChild(formOption)
    const option = document.createElement("option") //
    option.textContent = category.name
    option.value = category._id
    categorySelect.appendChild(option)
    console.log(category.name)
  })
  console.log(data)
allCategories = data
await loadBudget()
loadTransactions()
  
}
apiGrabber()
//code to submit the form 
const transactionForm = document.getElementById("transaction-form")//targeting id in html 
transactionForm.addEventListener("submit", async (event) => {
  event.preventDefault() //stops form reloading on submit  
  const description = document.getElementById("description").value
  const amount = Number(document.getElementById("amount").value)
  const date = document.getElementById("date").value
  const type = document.getElementById("type").value
  const category = document.getElementById("category").value
  console.log({ description, amount, date, type, category })
  const response = await fetch("/api/Transactions", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({description,amount,date,type,categoryId :category })
})

const result = await response.json()
console.log(response.status, result)
loadTransactions()
})
//save income button 
const saveBudgetButton = document.getElementById("save-budget")
saveBudgetButton.addEventListener("click", async () => {
  const amount = Number(document.getElementById("budget-input").value)
  await fetch("/api/Budget", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount })
  })
  await loadBudget()
  loadTransactions()
})

document.getElementById("filter-month").addEventListener("change", applyFilters)
document.getElementById("filter-category").addEventListener("change", applyFilters)

async function loadTransactions(){ //fucntion to load the transactions
  const transactionCatacher = await fetch("http://127.0.0.1:3001/api/Transactions") //catxhing transactions api from mongodb 
  const transactionData = await transactionCatacher.json()
  console.log(transactionData)
  allTransactions = transactionData
  applyFilters()
}
//applies filters to show only what was spent in by category and by month 
function applyFilters(){
  const month = document.getElementById("filter-month").value
  const category = document.getElementById("filter-category").value
  const filtered = allTransactions.filter(transaction => {
    if (month && transaction.date.slice(0, 7) !== month) return false
    if (category && transaction.categoryId !== category) return false
    return true
  })

  renderTransactions(filtered)
  renderCards(filtered)
  renderCategoryChart(filtered)
  renderMonthlyChart(filtered)


}





 function renderTransactions(transactions){ //function to take in transactions and display in the table 
  const tableFinder = document.getElementById("transactions-body") // 
  tableFinder.innerHTML = "" //clears the table for the next run 
  transactions.forEach(transaction =>{
    const transactionRow = document.createElement("tr") //creating the transaction row element 
    const match = allCategories.find(c => c._id === transaction.categoryId)
    const categoryName = match ? match.name : "Unknown"
    transactionRow.innerHTML = `
    <td>${transaction.date.slice(0,10)}</td>
    <td>${transaction.description}</td>
    <td>${categoryName}</td>
    <td>${transaction.amount}</td>
    <td><button class="btn btn-sm btn-danger">Delete</button></td>`
    tableFinder.appendChild(transactionRow)
    const deleteButton = transactionRow.querySelector("button")
    deleteButton.addEventListener("click", async() =>{ //making a delete button to remove transactions
      if (!confirm("Delete this transaction?")) return // check before deleting
      await fetch(`/api/Transactions/${transaction._id}`, { method: "DELETE" })
      loadTransactions()

    })


  


  })
  
}
const testTransactions = [
  { date: "2026-12-01", description: "Tesco shop", categoryId: "food-test", amount: 25.50 },
  { date: "2026-12-03", description: "Bus ticket", categoryId: "transport-test", amount: 3.20 }
]
//renderTransactions(testTransactions)

function renderCards(transactions){
  let income = 0
  let spent  = 0
  transactions.forEach(transaction => {
  if (transaction.type === "expense") {
    spent += transaction.amount
  } else {
    income += transaction.amount
  }
})
const remaining = budgetAmount - spent
document.getElementById("total-remaining").textContent = "€" + remaining.toFixed(2)
document.getElementById("total-spent").textContent = "€" + spent.toFixed(2)
document.getElementById("total-income").textContent = "€" + income.toFixed(2)

 
  

  
}
async function loadBudget(){ //budget 
  const budgetResponse = await fetch("/api/Budget") //fecthing the api 
  const budgetData = await budgetResponse.json() ///storing the api in budget data
  budgetAmount = budgetData.amount
  const totalBudget = document.getElementById("total-budget").textContent = "€" + budgetAmount.toFixed(2)
  

}
//visualisation card (chart/pie )
function renderCategoryChart(transactions){
  const totals = {}
  transactions.forEach(transaction =>{
    if(transaction.type !== "expense") return
    const match = allCategories.find(c => c._id === transaction.categoryId)
    const name = match ? match.name : "Unknown"
    totals[name] = (totals[name]||0) + transaction.amount
  })
    if (categoryChart) categoryChart.destroy()   // remove the old chart first

  categoryChart = new Chart(document.getElementById("spentByCategoryChart"), {
    type: "pie",
    data: {
      labels: Object.keys(totals),
      datasets: [{ data: Object.values(totals) }]
    },
    options: { maintainAspectRatio: false }
    
    
  })
}
//funvtion for the monthly spending chart 
function renderMonthlyChart(transactions){
  const totals = {}
  transactions.forEach(transaction => {
    if (transaction.type !== "expense") return
    const month = transaction.date.slice(0, 7)
    totals[month] = (totals[month] || 0) + transaction.amount
  })
  const months = Object.keys(totals).sort()   // oldest month first

  if (monthlyChart) monthlyChart.destroy()

  monthlyChart = new Chart(document.getElementById("monthlyChart"), {
    type: "bar",
    data: {
      labels: months,
      datasets: [{ label: "Spent per month", data: months.map(m => totals[m]) }]
    }
  })
}





