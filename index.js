const express = require('express');
const app = express();
require('dotenv').config();

const cors = require('cors');
app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const { createRemoteJWKSet, jwtVerify } = require('jose-cjs');

const uri = process.env.MONGODB_URI;
const port = process.env.PORT || 5000;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

// ✅ JWKS Remote URL
const JWKS = createRemoteJWKSet(
  new URL("http://localhost:3000/api/auth/jwks")
);

// ✅ Token Verify Middleware
const verifyToken = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  // Expecting: Bearer token
  const token = header.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  try {
    const { payload } = await jwtVerify(token, JWKS);

    console.log(payload);

    req.user = payload;
    next();

  } catch (error) {
    console.log(error);

    return res.status(403).json({
      message: "Forbidden"
    });
  }
};

async function run() {
  try {
    await client.connect();

    const db = client.db("Booking");

    const BookingsCollection = db.collection("allbook");
    const newBookingCollection = db.collection("newbook");

    // Add booking
    app.post("/newbook", async (req, res) => {
      const newBooking = req.body;
      const result = await newBookingCollection.insertOne(newBooking);
      res.send(result);
    });

    // Get all newbook
    app.get('/newbook', async (req, res) => {
      const result = await newBookingCollection.find().toArray();
      res.send(result);
    });

    // Edit booking
    app.patch("/newbook/:id", async (req, res) => {
      const id = req.params.id;
      const updatedBooking = req.body;

      const result = await newBookingCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedBooking }
      );

      res.send(result);
    });

    // Delete booking
    app.delete("/newbook/:id",verifyToken, async (req, res) => {
      const id = req.params.id;

      const result = await newBookingCollection.deleteOne({
        _id: new ObjectId(id)
      });

      res.send(result);
    });

    // Get all bookings
    app.get('/allbook', async (req, res) => {
      const result = await BookingsCollection.find().toArray();
      res.send(result);
    });

    // Get single booking (Protected Route)
    app.get("/allbook/:id", verifyToken, async (req, res) => {
      const result = await BookingsCollection.findOne({
        _id: new ObjectId(req.params.id),
      });

      res.send(result);
    });

    // Add booking
    app.post("/allbook", async (req, res) => {
      const newBooking = req.body;

      const result = await BookingsCollection.insertOne(newBooking);

      res.send(result);
    });

    console.log("✅ MongoDB Connected Successfully");

  } finally {
    // await client.close();
  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Hello World Noyon hello hello!');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});