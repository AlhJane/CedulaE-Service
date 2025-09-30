const mysql = require('mysql');

const conn = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"",
    database:"capstone1"
});

conn.connect((err) =>{
    if(err) throw err;
    console.log('database is connected');
});

module.exports = conn;