
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors()); // Enable CORS for all origins
app.use(express.json());

app.get('/',(req,res)=>{
res.send("Hello World")
})


module.exports=app;
