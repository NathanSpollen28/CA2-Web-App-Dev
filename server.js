
const express = require("express")
const{ MongoClient, ObjectId } = require("mongodb")

// cerates the express app and configures

const app = express()
app.use(express.json())


app.use(express.static(__dirname + "/public"))

// Atlas connection on MONGO_URI
const client = new MongoClient(
    process.env.MONGO_URI || "mongodb://localhost:27017"
)
async function start(){
    // connect to db before starts the web server
    await client.connect()

    // select the databse and collection 
    const categories = client.db("Student_budget").collection("Category")

    // handles request to api/ categories

    app.get("/api/Category", async(rec,res) =>{
        try{
            // an {} matches every document in collections
             const documents = await categories.find({}).toArray()

             // sneds category doc back to JSON
             res.json(documents)
        }catch(error){
            // shows the error in terminal and sends error response to browser
            console.error(error)
            res.status(500).json({error: "Cant't laod categories"})

        }
    })
    
    const transactions  = client.db("Student_budget"). collection("Transactions")
    async function saveTransaction(req,res) {
        const {id} = req.params
        const{ description,amount,date,type,categoryId} = req.body ?? {}

        if( id !== undefined && !/^[a-f0-9]{24}$/i.test(id)){
            return res.status(400).json({error: "invalid transaction id"})
        }
       
        // checks the fields send by form
        if(typeof description !== "string" || !description.trim()){
             return res.status(400).json({error: "Please enetr a description."})
        }
        if(  !Number.isFinite(amount) || amount <= 0 ){
             return res.status(400).json({error: "it must be positive number."})
         }
         if( !["expense","income"].includes(type)){
             return res.status(400).json({error: "Type must be expense or income."})
          }
          if( typeof categoryId !== "string" || !/^[a-f0-9]{24}$/i.test(categoryId)){
             return res.status(400).json({error: "Category must be 24 characters."})
           }
           
    

        
        if( typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)){
             return res.status(400).json({error: "date must use format of yyyy-mm-dd."})
        }
        const transactionDate = new Date(`${date}T00:00:00Z`)
        if( Number.isNaN(transactionDate.getTime()) || transactionDate.toISOString().slice(0,10) !== date)
    {
                return res.status(400).json({error:"enter a valid date"})
            }
            try{
                // checks that  category exists in db
                const categoryObjectId = new ObjectId(categoryId)
                const Category = await  categories.findOne({_id: categoryObjectId})
                if(!Category){
                    return res.status(400).json({error: "Choose an existing Catgeory!!!"})

                }
                // saves transaction and return its new id
                const transaction = {
                    description: description.trim(),
                    amount,
                    date: transactionDate,
                    type,
                    categoryId: categoryObjectId
                }
                // PUT updates the existing document and keeps original _id
                if( id !== undefined){
                    const result = await transactions.updateOne(
                        {_id: new ObjectId(id)},
                        {$set:transaction}
                    )
                    // this tells whether the record exist
                if(result.matchedCount === 0 ){
                    return res.status(404).json({error: "Transaction not found"})
                }
                    return res.status(200).json({ _id: id, ...transaction})

                }
                // POST created new documents
                const result = await transactions.insertOne(transaction)
                return res.status(201).json({ _id: result.insertedId})

             // ctahes and disaplyes the error   
            }catch(error){
                console.error(error)
                res.status(500).json({error:"Can not save the transaction."})
            }
        
    }
    app.post("/api/Transactions", saveTransaction)
    app.put("/api/Transactions/:id", saveTransaction)
    // this returns saved transactions
    app.get("/api/Transactions", async (req,res) =>{

        try{
            // sortes the dates in descending order or as they come
            const documents = await transactions.find({}).sort({date: -1}).toArray()
            res.json(documents)
        }catch(error){
            console.error(error)
            res.status(500).json({error: "We could not load Transactions!!!"})

        }
    })

    // this one deletes the transactions that matches id
    app.delete("/api/Transactions/:id", async (req,res) =>{
        const {id} = req.params

        // checks if transaction id is in valid format
        if(!/^[a-f0-9]{24}$/i.test(id)){
            return  res.status(400).json({error: "Invalid Transaction ID!!!"})
        }
        try{
            const result = await transactions.deleteOne({_id: new ObjectId(id)})
            if(result.deletedCount === 0){
                return res.status(404).json({error: "Transaction is not found!!!"})

            }
            return res.status(204).end()
        }catch(error){
            console.error(error)
            return res.status(500).json({error: "Could not delete your transaction!!!"})
        }
    })

    //selects the budget collection in database
    const budgets = client.db("Student_budget").collection("Budget")

    // convert date into foramt of yyyy-mm
    function currentBudgetMonth(){
        return new Date().toISOString().slice(0,7)
    }
    // "get" loads the current budgets month
    app.get("/api/Budget", async (req,res) =>{
        try{
            const month = currentBudgetMonth()

            // find document whose id magtches with the current month
            const budget = await budgets.findOne({ _id: month})

            // return null if not budget has beeen saved
            res.json({month, amount:budget?.amount ?? 0})
        }catch(error){
            // print db error in node terminal
            console.error(error)
            res.status(500).json({error: "Could not load the budget"})
        }

    })

    // "put" saves the amount sent by budget card in html
    app.put("/api/Budget", async (req,res) => {
        // reads amount form JSON
        const {amount} = req.body ?? {}

        // requires 0 or more
        if(!Number.isFinite(amount) || amount < 0){
            return res.status(400).json({error: "Enter a postive budget amount"})
        }
        try{
            const month = currentBudgetMonth()
            // $set changes amount for this month
            // uspert creates the document on first save in the month

            await budgets.updateOne(
                {_id: month},
                {$set:{month,amount}},
                {upsert: true}
            )
            // returns the saved value
            return res.json({month, amount})

        }catch(error){
            console.error(error)
            return res.status(500).json({error: "Could not save the budget!!!"})

        }
    })

    const port = Number(process.env.PORT || 3001)
    const host = process.env.PORT ? "0.0.0.0" : "127.0.0.1"


    app.listen(port,host, () => {
        console.log(`Student Buidget server is ready on the port ${port}`)
    })
}

// logs any errors that occurs while startinf the file
start().catch(console.error)
//hioh



