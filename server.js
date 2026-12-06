
const express = require("express")
const{ MongoClient, ObjectId } = require("mongodb")

// cerates the express app and configures

const app = express()
app.use(express.static('public'))
app.use(express.json())
const client = new MongoClient("mongodb://localhost:27017")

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
    app.post("/api/Transactions", async(req,res) => {
        const  { description, amount, date, type, categoryId } = req.body ?? {}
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
           
        console.log("date check: ", {
            value:JSON.stringify(date),
            type: typeof Data,
            matches:/^\d(4)-\d{2}-\d{2}$/.test(date)
        })
        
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
                const result = await transactions.insertOne({
                    description: description.trim(), amount, date: transactionDate, type, categoryId: categoryObjectId

                })
                res.status(201).json({_id: result.insertedId})
            }catch(error){
                console.error(error)
                res.status(500).json({error:"Can not save the transaction."})
            }
        
    })

    // start acceptin request on port 3000
    app.listen(3001,"127.0.0.1", () => {
        console.log(" Category api ready at  http://127.0.0.1:3001/api/Category")
    })
}

// logs any errors that occurs while startinf the file
start().catch(console.error)

// this allows nathan to acces from public folder
app.use(express.static(__dirname + "/public"))

