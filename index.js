const express = require('express');
const app = express();
require('dotenv').config();

const cors = require('cors');
//vVxbcOZ3EtVY01h2
app.use(cors());
app.use(express.json());


const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = process.env.MONGODB_URI;
const port = process.env.PORT || 5000;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {

    await client.connect();

    const db = client.db("Booking");

    const BookingsCollection = db.collection("allbook");
    const newBookingCollection = db.collection("newbook");
    //add hobe booking er data
     app.post("/newbook", async (req, res) => {
      const newBooking = req.body;
      const result = await newBookingCollection.insertOne(newBooking);
      res.send(result);
    });
    //all booking data show korar api
     app.get('/newbook', async (req, res) => {
      const cursor = newBookingCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });
    //......................................................
    //edit korar api
    app.patch("/newbook/:id", async (req, res) => {
      const id = req.params.id;
      const updatedBooking = req.body;
      const result = await newBookingCollection.updateOne({ _id: new ObjectId(id) }, { $set: updatedBooking });
      res.send(result);
    });
    //...delete.......
    app.delete("/newbook/:id", async (req, res) => {
      const id = req.params.id;
      const result = await newBookingCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });
    //akhon all Booking Api niche likhbo
    app.get('/allbook', async (req, res) => {
      const cursor = BookingsCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });
    //single data
    app.get("/allbook/:id", async (req, res) => {
      const result = await BookingsCollection.findOne({
        _id: new ObjectId(req.params.id),
      });
      res.send(result);
    });
    //..................................................
    //data add korar api
    app.post("/allbook", async (req, res) => {
      const newBooking = req.body;
      const result = await BookingsCollection.insertOne(newBooking);
      res.send(result);
    });
    //...............................................
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);




app.get('/', (req, res) => {
  res.send('Hello World Noyon hello hello!');
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});


