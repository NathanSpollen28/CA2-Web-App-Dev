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

  
}
apiGrabber()
//code to submit the form 
const transactionForm = document.getElementById("transaction-form")//targeting id in html 
transactionForm.addEventListener("submit", async (event) => {
  event.preventDefault() //stops form reloading on submit  
  const description2 = document.getElementById("description").value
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
})

async function loadTransactions(){ //fucntion to load the transactions
  const transactionCatacher = await fetch("http://127.0.0.1:3001/api/Transactions") //catxhing transactions api from mongodb 
  const transactionData = await transactionCatacher.json()
  console.log(transactionData)
  renderTransactions(transactionData)



}
loadTransactions()
 function renderTransactions(transactions){ //function to take in transactions and display in the table 
  const tableFinder = document.getElementById("transactions-body") // 
  tableFinder.innerHTML = "" //clears the table for the next run 
  transactions.forEach(transaction =>{
    const transactionRow = document.createElement("tr") //creating the transaction row element 
    transactionRow.innerHTML = `
    <td>${transaction.date}</td>
    <td>${transaction.description}</td>
    <td>${transaction.categoryId}</td>
    <td>${transaction.amount}</td>
    <td></td>`
    tableFinder.appendChild(transactionRow)


  


  })
}
const testTransactions = [
  { date: "2026-12-01", description: "Tesco shop", categoryId: "food-test", amount: 25.50 },
  { date: "2026-12-03", description: "Bus ticket", categoryId: "transport-test", amount: 3.20 }
]
renderTransactions(testTransactions)





