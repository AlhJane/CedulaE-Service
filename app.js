require('dotenv').config(); 
const crypto = require("crypto"); 
const express = require('express');
const app = express();
const path = require('path');

const multer = require('multer');
app.set("view engine", "ejs");


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const Tesseract = require('tesseract.js');
const fs = require('fs');




const session = require('express-session');
app.use(session({
    secret: "your_secret_key",
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production' 
    }
}));

// ----- Middleware Definitions -----

const isLoggedIn = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    res.redirect('/login.html');
};


const isNotLoggedIn = (req, res, next) => {
    if (req.session.user) {
        return res.redirect('/form.html'); 
    }
    next();
}


app.get('/login.html', isNotLoggedIn, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});



app.get('/register.html', isNotLoggedIn, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Set up multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // make sure this folder exists
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage }); // 

app.get('/auth.html', isLoggedIn, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    if (!req.session.otp) {
        return res.redirect('/form.html');
    }
    res.sendFile(path.join(__dirname, 'public', 'auth.html'));
});
app.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout Error:", err);
            return res.status(500).json({ success: false, message: "Logout failed" });
        }
        res.redirect("/login");
    });
});



app.get('/form.html', isLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'form.html'));
});



app.use(express.static("public"));

const bcrypt = require('bcryptjs');
const conn = require('./conn.js');

// Nodemailer Setup
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
    service: 'gmail', 
    secure: true,      
    port: 465,        
    auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_PASS  
    }
});

// email transporter 
transporter.verify((error, success) => {
    if (error) {
        console.error("Error verifying transporter:", error);
    } else {
        console.log("Email transporter is ready to send messages!");
    }
});


//LOGIN

app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).send('Email and password are required.');
    }

    const sql = 'SELECT ID,FIRST_NAME, LAST_NAME, PASSWORD FROM register WHERE EMAIL_ADDRESS = ?'; 
    conn.query(sql, [email], async (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).send("Server error");
        }

        if (results.length === 0) {
            return res.send('<script>alert("Invalid email or password."); window.location.href="/login.html";</script>');
        }

        const userId = results[0].ID; 
        const storedPassword = results[0].PASSWORD;
        const firstname = results[0].FIRST_NAME;
        const lastname = results[0].LAST_NAME;

        try {
            let isMatch = false;
            if (storedPassword.startsWith("$2a$")) {
                isMatch = await bcrypt.compare(password, storedPassword);
            } else {
                isMatch = (password === storedPassword);
                if (isMatch) {
                    const newHashedPassword = await bcrypt.hash(password, 10);
                    const updateQuery = 'UPDATE register SET PASSWORD = ? WHERE EMAIL_ADDRESS = ?';
                    conn.query(updateQuery, [newHashedPassword, email], (err) => {
                        if (err) {
                            console.error("Password update error:", err);
                        }
                    });
                }
            }

            if (!isMatch) {
                return res.send('<script>alert("Invalid email or password."); window.location.href="/login.html";</script>');
            }


            req.session.userId = userId;
            req.session.user = {
              id: userId,
              email,
              firstname,
              lastname
              
            };
       
            const otp = Math.floor(100000 + Math.random() * 900000).toString();


            req.session.otp = {
                code: otp,
                expires: Date.now() + 5 * 60 * 1000 
            };


            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Your OTP Code',
                html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                    <h1 style="color: #333;">Hello,</h1>
                    <p style="font-size: 16px; color: #555;">
                        We have received a request to verify your identity. Your One-Time Password (OTP) code is:
                    </p>
                    <p style="font-size: 24px; font-weight: bold; color: #4CAF50; margin: 20px 0; text-align: center;">
                        ${otp}
                    </p>
                    <p style="font-size: 16px; color: #555;">
                        This code will expire in <strong>5 minutes</strong>. Please use it promptly to complete your verification process.<strong>DO NOT SHARE YOUR CODE TO ANYONE.</strong>
                    </p>
                    <p style="font-size: 16px; color: #555;">
                        If you did not request this, please disregard this email.
                    </p>
                    <p style="font-size: 16px; color: #555;">
                        Best regards,<br>
                        <strong>Cedula Admin Team</strong>
                    </p>
                </div>`
            };
            


            transporter.sendMail(mailOptions, (error, info) => {
                if (error) {
                    console.error("Error sending OTP email:", error);
                    return res.status(500).send("Error sending OTP email.");
                }
                console.log("OTP email sent:", info.response);


                return res.redirect('/auth.html');
            });
        } catch (error) {
            console.error('Password comparison or OTP error:', error);
            return res.status(500).send("Server error");
        }
    });
});





app.post('/register', upload.single('id_file'), async (req, res) => {
    const { first_name, last_name, email, password, con_pass, id_number } = req.body;
    const id_file = req.file;

    if (!first_name || !last_name || !email || !password || !con_pass || !id_file || !id_number) {
        return res.status(400).send('All fields are required.');
    }

    if (password !== con_pass) {
        return res.status(400).send('Passwords do not match.');
    }

    try {
        //OCR  extract text from uploaded ID file
        const result = await Tesseract.recognize(id_file.path, 'eng');
        const extractedText = result.data.text.toLowerCase();

        console.log(' Extracted OCR Text:\n', extractedText); 

        // Check if name and ID number are present in the extracted text
        const fullNameMatch = extractedText.includes(first_name.toLowerCase()) && extractedText.includes(last_name.toLowerCase());
        const idNumberMatch = extractedText.includes(id_number.toLowerCase());

        if (!fullNameMatch || !idNumberMatch) {
           
            fs.unlinkSync(id_file.path);
            return res.status(400).send('ID verification unsuccessful. The credentials provided do not match.');
        }

        //check if email already exists
        const checkEmailQuery = 'SELECT * FROM register WHERE EMAIL_ADDRESS = ?';
        conn.query(checkEmailQuery, [email], async (err, results) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).send("An error occurred.");
            }

            if (results.length > 0) {
                fs.unlinkSync(id_file.path); 
                return res.status(400).send('Email already registered.');
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const sql = 'INSERT INTO register (FIRST_NAME, LAST_NAME, EMAIL_ADDRESS, PASSWORD, id_file) VALUES (?, ?, ?, ?, ?)';

            conn.query(sql, [first_name, last_name, email, hashedPassword, id_file.filename, id_number], (err) => {
                if (err) {
                    console.error("Database error:", err);
                    return res.status(500).send("An error occurred.");
                }
                res.redirect('/login.html');
            });
        });

    } catch (err) {
        console.error("OCR or registration error:", err);
        return res.status(500).send("Internal server error during ID verification.");
    }
});

// OTP Verification Route
app.post('/auth', (req, res) => {
    const { otp } = req.body;
    if (!req.session.otp || !otp || Date.now() > req.session.otp.expires) {
        return res.status(400).send("OTP expired");
    }
    
    if (otp === req.session.otp.code) {
        
        req.session.otp = null;
        return res.send("OTP verified");
    } else {
        return res.status(400).send("Invalid OTP");
    }
});

// Home Route
app.get('/', async (req, res) => {
    try {
        const sql = 'SELECT id, firstname, lname FROM form';
        conn.query(sql, (err, users) => {
            if (err) {
                console.error(err);
                return res.status(500).send("Server error");
            }
           
            res.render('index', { users });
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Server error");
    }
});

app.get('/view-details/:id', async (req, res) => {
    const userId = req.params.id; 
    try {
        const sql = 'SELECT * FROM form WHERE id = ?';
        conn.query(sql, [userId], (err, rows) => {
            if (err) {
                console.error(err);
                return res.status(500).send("Server error");
            }
            if (rows.length > 0) {
                res.render('view-details', { user: rows[0] }); 
            } else {
                res.status(404).send("Data not found");
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Server error");
    }
});

//Automaticall fill-up users name&lastname on form from acc registration 
app.get('/api/user', (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  
    
    const { firstname, lastname} = req.session.user;
    res.json({ firstname, lastname});
  });
  

// View All Details 


app.post("/form", (req, res) => {
    const {
        lname, firstname, middlename, citizenship, address, gender, civil_status,
        birth_place, birth_date, height, weight, profession, tin, gross_receipt,
        annual_income, real_property_income, total_taxable, ctc_amount,
        place_issue, date_issue
    } = req.body;

    if (!lname || !firstname || !middlename || !citizenship || !address || !gender || 
        !civil_status || !birth_place || !birth_date || !place_issue || !date_issue) {
        return res.status(400).send(`
            <script>
                alert("All required fields must be provided.");
                window.location.href = "/form.html";
            </script>
        `);
    }

    
    const validCivilStatuses = ['Single', 'Married', 'Divorced', 'Widowed'];
    if (!validCivilStatuses.includes(civil_status)) {
        return res.status(400).send(`
            <script>
                alert("Invalid Civil Status value. Please select a valid option.");
                window.location.href = "/form.html";
            </script>
        `);
    }

    const userId = req.session.userId;
    if (!userId) {
        return res.status(400).send(`
            <script>
                alert("User session not found. Please log in again.");
                window.location.href = "/login.html";
            </script>
        `);
    }

    // Check if user has already submitted a request this month
    const checkQuery = `
        SELECT id FROM form 
        WHERE USER_ID = ? 
        AND YEAR(DATE_ISSUE) = YEAR(CURDATE()) 
        AND MONTH(DATE_ISSUE) = MONTH(CURDATE())
    `;

    conn.query(checkQuery, [userId], (err, results) => {
        if (err) {
            console.error("Error checking existing request:", err);
            return res.status(500).send(`
                <script>
                    alert("Database error. Please try again later.");
                    window.location.href = "/form.html";
                </script>
            `);
        }

        if (results.length > 0) {
            return req.session.destroy((err) => {
                if (err) {
                    console.error("Session Destroy Error:", err);
                    return res.status(500).send(`
                        <script>
                            alert("Logout failed. Please try again.");
                            window.location.href = "/index.html";
                        </script>
                    `);
                }

                res.send(`
                    <script>
                        alert("You can only submit one request per month. You have been logged out.");
                        window.location.href = "/login.html";
                    </script>
                `);
            });
        }

       
        const reference_number = `CTC-${crypto.randomInt(100000, 999999)}`;

        // Insert new form request into the database
        const insertQuery = `
            INSERT INTO form 
            (reference_number, LAST_NAME, FIRST_NAME, MIDDLE_NAME, CITIZENSHIP, ADDRESS, GENDER, CIVIL_STATUS, 
            PLACE_BIRTH, DATE_BIRTH, HEIGHT, WEIGHT, PBO, TIN_NUMBER, GRB, AGI, RPI, TTA, 
            AMOUNT, PLACE_ISSUE, DATE_ISSUE, STATUS, USER_ID) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)
        `;

        conn.query(insertQuery, [
            reference_number, lname, firstname, middlename, citizenship, address, gender, civil_status,
            birth_place, birth_date, height, weight, profession, tin, gross_receipt,
            annual_income, real_property_income, total_taxable, ctc_amount,
            place_issue, date_issue, userId
        ], (err, result) => {
            if (err) {
                console.error("SQL Error:", err.sqlMessage);
                return res.status(500).send(`
                    <script>
                        alert("An error occurred while submitting your request. Please try again.");
                        window.location.href = "/form.html";
                    </script>
                `);
            }

            // Destroy session after successful submission
            req.session.destroy((err) => {
                if (err) {
                    console.error("Session Destroy Error:", err);
                    return res.status(500).sapp.post("/form", (req, res) => {
                        const {
                            lname, firstname, middlename, citizenship, address, gender, civil_status,
                            birth_place, birth_date, height, weight, profession, tin, gross_receipt,
                            annual_income, real_property_income, total_taxable, ctc_amount,
                            place_issue, date_issue
                        } = req.body;
                    
                        if (!lname || !firstname || !middlename || !citizenship || !address || !gender || 
                            !civil_status || !birth_place || !birth_date || !place_issue || !date_issue) {
                            return res.status(400).send(`
                                <script>
                                    alert("All required fields must be provided.");
                                    window.location.href = "/form.html";
                                </script>
                            `);
                        }
                    
                        // Ensure the civil_status is valid and not empty
                        const validCivilStatuses = ['Single', 'Married', 'Divorced', 'Widowed'];
                        if (!validCivilStatuses.includes(civil_status)) {
                            return res.status(400).send(`
                                <script>
                                    alert("Invalid Civil Status value. Please select a valid option.");
                                    window.location.href = "/form.html";
                                </script>
                            `);
                        }
                    
                        const userId = req.session.userId;
                        if (!userId) {
                            return res.status(400).send(`
                                <script>
                                    alert("User session not found. Please log in again.");
                                    window.location.href = "/login.html";
                                </script>
                            `);
                        }
                    
                        // Check if user has already submitted a request this month
                        const checkQuery = `
                            SELECT id FROM form 
                            WHERE USER_ID = ? 
                            AND YEAR(DATE_ISSUE) = YEAR(CURDATE()) 
                            AND MONTH(DATE_ISSUE) = MONTH(CURDATE())
                        `;
                    
                        conn.query(checkQuery, [userId], (err, results) => {
                            if (err) {
                                console.error("Error checking existing request:", err);
                                return res.status(500).send(`
                                    <script>
                                        alert("Database error. Please try again later.");
                                        window.location.href = "/form.html";
                                    </script>
                                `);
                            }
                    
                            if (results.length > 0) {
                                return req.session.destroy((err) => {
                                    if (err) {
                                        console.error("Session Destroy Error:", err);
                                        return res.status(500).send(`
                                            <script>
                                                alert("Logout failed. Please try again.");
                                                window.location.href = "/index.html";
                                            </script>
                                        `);
                                    }
                    
                                    res.send(`
                                        <script>
                                            alert("You can only submit one request per month. You have been logged out.");
                                            window.location.href = "/login.html";
                                        </script>
                                    `);
                                });
                            }
                    
                            // Generate a unique reference number
                            const reference_number = `CTC-${crypto.randomInt(100000, 999999)}`;
                    
                            // Insert new form request into the database
                            const insertQuery = `
                                INSERT INTO form 
                                (reference_number, LAST_NAME, FIRST_NAME, MIDDLE_NAME, CITIZENSHIP, ADDRESS, GENDER, CIVIL_STATUS, 
                                PLACE_BIRTH, DATE_BIRTH, HEIGHT, WEIGHT, PBO, TIN_NUMBER, GRB, AGI, RPI, TTA, 
                                AMOUNT, PLACE_ISSUE, DATE_ISSUE, STATUS, USER_ID) 
                                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)
                            `;
                    
                            conn.query(insertQuery, [
                                reference_number, lname, firstname, middlename, citizenship, address, gender, civil_status,
                                birth_place, birth_date, height, weight, profession, tin, gross_receipt,
                                annual_income, real_property_income, total_taxable, ctc_amount,
                                place_issue, date_issue, userId
                            ], (err, result) => {
                                if (err) {
                                    console.error("SQL Error:", err.sqlMessage);
                                    return res.status(500).send(`
                                        <script>
                                            alert("An error occurred while submitting your request. Please try again.");
                                            window.location.href = "/form.html";
                                        </script>
                                    `);
                                }
                    
                                // Destroy session after successful submission
                                req.session.destroy((err) => {
                                    if (err) {
                                        console.error("Session Destroy Error:", err);
                                        return res.status(500).send(`
                                            <script>
                                                alert("Logout failed. Please try again.");
                                                window.location.href = "/index.html";
                                            </script>
                                        `);
                                    }
                    
                                    // res.send(`
                                    //     <script>
                                    //         alert("Thank you for filling up the form. Please wait for the admin to approve your request.");
                                    //         window.location.href = "/userhomepage.html";
                                    //     </script>
                                    // `);
                                });
                            });
                        });
                    });
                    end(`
                        <script>
                            alert("Logout failed. Please try again.");
                            window.location.href = "/index.html";
                        </script>
                    `);
                }

                res.send(`
                    <script>
                        alert("Thank you for filling up the form. Please wait for the admin to approve your request. ");
                        window.location.href = "/userhomepage.html";
                    </script>
                `);
            });
        });
    });
});



//PTR FORM
// // Multer setup for file upload
// const storage = multer.diskStorage({
//     destination: (req, file, cb) => cb(null, 'uploads/'), // Create this folder if not exists
//     filename: (req, file, cb) => {
//         const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${path.extname(file.originalname)}`;
//         cb(null, uniqueName);
//     }
// });

// const upload = multer({ storage });

app.post("/ptrform", upload.single('myfile'), (req, res) => {
    const {
        place_issue, date_issue, lname, firstname, middlename, suffix, address,
        contact_number, email, profession, registered_date, expiration_date, prc_num
    } = req.body;

    const file = req.file;

    // Basic field validation
    if (!place_issue || !date_issue || !lname || !firstname || !middlename || !address ||
        !contact_number || !email || !profession || !registered_date || !expiration_date || !prc_num || !file) {
        return res.status(400).send(`
            <script>
                alert("All required fields including file must be provided.");
                window.location.href = "/ptrform.html";
            </script>
        `);
    }

    const userId = req.session.userId;
    if (!userId) {
        return res.status(400).send(`
            <script>
                alert("User session not found. Please log in again.");
                window.location.href = "/login.html";
            </script>
        `);
    }

    // Prevent multiple submissions in the same month
    // const checkQuery = `
    //     SELECT id FROM ptrform 
    //     WHERE USER_ID = ? 
    //     AND YEAR(DATE_ISSUED) = YEAR(CURDATE()) 
    //     AND MONTH(DATE_ISSUED) = MONTH(CURDATE())
    // `;

    // conn.query(checkQuery, [userId], (err, results) => {
    //     if (err) {
    //         console.error("Error checking existing PTR request:", err);
    //         return res.status(500).send(`
    //             <script>
    //                 alert("Database error. Please try again later.");
    //                 window.location.href = "/ptrform.html";
    //             </script>
    //         `);
    //     }

    //     if (results.length > 0) {
    //         return req.session.destroy((err) => {
    //             if (err) {
    //                 console.error("Session destroy error:", err);
    //                 return res.status(500).send(`
    //                     <script>
    //                         alert("Logout failed. Please try again.");
    //                         window.location.href = "/index.html";
    //                     </script>
    //                 `);
    //             }

    //             res.send(`
    //                 <script>
    //                     alert("You can only submit one PTR form per month. You have been logged out.");
    //                     window.location.href = "/login.html";
    //                 </script>
    //             `);
    //         });
    //     }

        // Insert into database
        const insertQuery = `
    INSERT INTO ptrform 
    (PLACE_ISSUED, DATE_ISSUED, LAST_NAME, FIRST_NAME, MIDDLE_NAME, SUFFIX, ADDRESS, CONTACT_NUM,
     EMAIL, PROFESSION, REGISTERED_DATE, EX_DATE, PRC_NUM, IMAGE, STATUS)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
`;

if (!file || !file.filename) {
    return res.status(400).send(`
        <script>
            alert("File upload failed. Please try again.");
            window.location.href = "/ptrform.html";
        </script>
    `);
}


conn.query(insertQuery, [
    place_issue, date_issue, lname, firstname, middlename, suffix, address, contact_number,
    email, profession, registered_date, expiration_date, prc_num, file.filename,
], (err, result) => {
    if (err) {
        console.error("Insert error:", err);
        return res.status(500).send(`
            <script>
                alert("An error occurred while submitting your PTR form. Please try again.");
                window.location.href = "/ptrform.html";
            </script>
        `);
    }

    req.session.destroy((err) => {
        if (err) {
            console.error("Session destroy error:", err);
            return res.status(500).send(`
                <script>
                    alert("Logout failed. Please try again.");
                    window.location.href = "/index.html";
                </script>
            `);
        }

        res.send(`
            <script>
                alert("PTR form submitted successfully! Please wait for approval.");
                window.location.href = "/userhomepage.html";
            </script>
        `);
    });
});
});
// });




// Middleware to check admin session
    function isAdmin(req, res, next) {
        if (!req.session.admin) {
            return res.redirect("/adminlogin");
        }
        next();
    }

    // Middleware to prevent caching after logout
    function preventBack(req, res, next) {
        res.header("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        res.header("Pragma", "no-cache");
        res.header("Expires", "0");
        next();
    }

    // Admin Login Route

    app.post("/adminlogin", (req, res) => {
        const { username, password } = req.body;

        const adminUsername = process.env.ADMIN_USER || "admin";
        const adminPassword = process.env.ADMIN_PASS || "password123"; 

        if (username === adminUsername && password === adminPassword) {
            req.session.regenerate(err => {
                if (err) {
                    console.error("Session Error:", err);
                    return res.status(500).send("Login failed");
                }
                req.session.admin = { username };
                res.redirect("/admin");
            });
        } else {
            res.send(`
                <script>
                    alert("Invalid credentials. Please try again.");
                    window.location.href = "/adminlogin.html";
                </script>
            `);
        }
    });

// Admin Dashboard Route
app.get("/admin", isAdmin, (req, res) => {
    // ✅ Replace all three queries with these merged versions

    const pendingQuery = `
    SELECT id, USER_ID, FIRST_NAME, LAST_NAME, STATUS FROM form WHERE STATUS = 'Pending'
    UNION ALL
    SELECT id, PRC_NUM AS USER_ID, FIRST_NAME, LAST_NAME, STATUS FROM ptrform WHERE STATUS = 'Pending'
`;


const approvedQuery = `
SELECT id, USER_ID, FIRST_NAME, LAST_NAME, STATUS FROM form WHERE STATUS = 'Approved'
UNION ALL
SELECT id, PRC_NUM AS USER_ID, FIRST_NAME, LAST_NAME, STATUS FROM ptrform WHERE STATUS = 'Approved'
`;

const rejectedQuery = `
SELECT id, USER_ID, FIRST_NAME, LAST_NAME, STATUS FROM form WHERE STATUS = 'Rejected'
UNION ALL
SELECT id, PRC_NUM AS USER_ID, FIRST_NAME, LAST_NAME, STATUS FROM ptrform WHERE STATUS = 'Rejected'
`;


    // ✅ Now execute your queries as before
    conn.query(pendingQuery, (err1, results1) => {
        if (err1) {
            console.error("Error fetching pending applications:", err1);
            return res.status(500).send("Error retrieving pending applications");
        }

        conn.query(approvedQuery, (err2, results2) => {
            if (err2) {
                console.error("Error fetching approved applications:", err2);
                return res.status(500).send("Error retrieving approved applications");
            }

            conn.query(rejectedQuery, (err3, results3) => {
                if (err3) {
                    console.error("Error fetching rejected applications:", err3);
                    return res.status(500).send("Error retrieving rejected applications");
                }

                res.render("admin", { 
                    sampledata: results1,  
                    approvedData: results2,  
                    rejectedData: results3, 
                    action: "list" 
                });
            });
        });
    });
});



    // Admin Stats Route
    app.get('/admin/stats', isAdmin, (req, res) => {
    const totalUsersQuery = "SELECT COUNT(*) AS totalUsers FROM register";

    const pendingQuery = `
        SELECT COUNT(*) AS count FROM (
            SELECT STATUS FROM form WHERE STATUS = 'Pending'
            UNION ALL
            SELECT STATUS FROM ptrform WHERE STATUS = 'Pending'
        ) AS combined_pending
    `;

    const approvedQuery = `
        SELECT COUNT(*) AS count FROM (
            SELECT STATUS FROM form WHERE STATUS = 'Approved'
            UNION ALL
            SELECT STATUS FROM ptrform WHERE STATUS = 'Approved'
        ) AS combined_approved
    `;

    const rejectedQuery = `
        SELECT COUNT(*) AS count FROM (
            SELECT STATUS FROM form WHERE STATUS = 'Rejected'
            UNION ALL
            SELECT STATUS FROM ptrform WHERE STATUS = 'Rejected'
        ) AS combined_rejected
    `;

    conn.query(totalUsersQuery, (err1, result1) => {
        if (err1) {
            console.error("Error fetching total users:", err1);
            return res.status(500).json({ error: "Error fetching total users" });
        }

        conn.query(pendingQuery, (err2, result2) => {
            if (err2) {
                console.error("Error fetching pending applications:", err2);
                return res.status(500).json({ error: "Error fetching pending applications" });
            }

            conn.query(approvedQuery, (err3, result3) => {
                if (err3) {
                    console.error("Error fetching approved applications:", err3);
                    return res.status(500).json({ error: "Error fetching approved applications" });
                }

                conn.query(rejectedQuery, (err4, result4) => {
                    if (err4) {
                        console.error("Error fetching rejected applications:", err4);
                        return res.status(500).json({ error: "Error fetching rejected applications" });
                    }

                    res.json({
                        totalUsers: result1[0].totalUsers,
                        pendingReservations: result2[0].count,
                        approvedCedula: result3[0].count,
                        rejectedCedula: result4[0].count
                    });
                });
            });
        });
    });
});


    // Approve User Request
    app.get("/approve/:id", isAdmin, (req, res) => {
        const formId = req.params.id;

        const fetchUserQuery = `
            SELECT r.EMAIL_ADDRESS, r.FIRST_NAME, r.LAST_NAME
            FROM form f
            JOIN register r ON f.USER_ID = r.ID  
            WHERE f.id = ?
        `;

        conn.query(fetchUserQuery, [formId], (err, userResult) => {
            if (err) {
                console.error("Database Error:", err);
                return res.status(500).send("Error fetching user details.");
            }

            if (userResult.length === 0) {
                console.error(`No user found in 'register' table for form ID: ${formId}`);
                return res.status(404).send("User not found in the register table.");
            }

            const { EMAIL_ADDRESS, FIRST_NAME, LAST_NAME } = userResult[0];

            const approveQuery = "UPDATE form SET STATUS = 'Approved' WHERE id = ?";
            conn.query(approveQuery, [formId], (err, result) => {
                if (err) {
                    console.error("Approval Error:", err);
                    return res.status(500).send("Error approving request.");
                }

                const transporter = nodemailer.createTransport({
                    service: "gmail",
                    auth: {
                        user: process.env.EMAIL_USER,
                        pass: process.env.EMAIL_PASS
                    }
                });

                const mailOptions = {
                    from: process.env.EMAIL_USER,
                    to: EMAIL_ADDRESS,
                    subject: "Cedula Request Approved",
                    html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #f9f9f9;">
                        <p style="font-size: 16px; color: #333;">Dear <strong>${FIRST_NAME} ${LAST_NAME}</strong>,</p> 
                    
                        <p style="font-size: 16px; color: #555;">
                            We are pleased to inform you that your <strong>Cedula</strong> request has been 
                            <span style="color: green; font-weight: bold;">approved</span>.
                        </p>
                    
                        <p style="font-size: 16px; color: #555;">
                            Please visit the <strong>Municipal Hall of Leon</strong> to collect your Cedula within 
                            <strong>1-2 business days</strong>. Don't forget to bring this approval email as proof of your request. 
                            Thank you for your cooperation.
                        </p>
                    
                        <p style="font-size: 16px; color: #555;">
                            If you have any questions or need further assistance, feel free to contact us.
                        </p>
                    
                        <p style="font-size: 16px; color: #333;">Best regards,</p>
                    
                        <p style="font-size: 16px; font-weight: bold; color: #333;">Leon Treasury Office</p>
                    </div>
                    `
                    
                };

                transporter.sendMail(mailOptions, (emailErr, info) => {
                    if (emailErr) {
                        console.error("Email Sending Error:", emailErr);
                    } else {
                        console.log("Approval email sent:", info.response);
                    }
                });

                res.redirect("/admin");
            });
        });
    });

    // Reject User Request
    app.get("/reject/:id", isAdmin, (req, res) => {
        const formId = req.params.id;

        const fetchUserQuery = `
            SELECT r.EMAIL_ADDRESS, r.FIRST_NAME, r.LAST_NAME
            FROM form f
            JOIN register r ON f.USER_ID = r.ID  
            WHERE f.id = ?
        `;

        conn.query(fetchUserQuery, [formId], (err, userResult) => {
            if (err) {
                console.error("Database Error:", err);
                return res.status(500).send("Error fetching user details.");
            }

            if (userResult.length === 0) {
                console.error(`No user found in 'register' table for form ID: ${formId}`);
                return res.status(404).send("User not found in the register table.");
            }

            const { EMAIL_ADDRESS, FIRST_NAME, LAST_NAME } = userResult[0];

            const rejectQuery = "UPDATE form SET STATUS = 'Rejected' WHERE id = ?";
            conn.query(rejectQuery, [formId], (err, result) => {
                if (err) {
                    console.error("Rejection Error:", err);
                    return res.status(500).send("Error rejecting request.");
                }

                const transporter = nodemailer.createTransport({
                    service: "gmail",
                    auth: {
                        user: process.env.EMAIL_USER,
                        pass: process.env.EMAIL_PASS
                    }
                });

                const mailOptions = {
                    from: process.env.EMAIL_USER,
                    to: EMAIL_ADDRESS,
                    subject: "Cedula Request Rejected",
                    html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #f9f9f9;">
    <p style="font-size: 16px; color: #333;">Dear <strong>${FIRST_NAME} ${LAST_NAME}</strong>,</p> 

    <p style="font-size: 16px; color: #555;">
        We regret to inform you that your <strong>Cedula</strong> request has been 
        <span style="color: red; font-weight: bold;">rejected</span>.
    </p>

    <p style="font-size: 16px; color: #555;">
        If you believe there was an issue with your application or if you need more information regarding the rejection, 
        please do not hesitate to contact our support team. We're here to assist you and help clarify any concerns you may have.
    </p>

    <p style="font-size: 16px; color: #555;">
        You can reach us by replying to this email or visiting our office during business hours.
    </p>

    <p style="font-size: 16px; color: #333;">Best regards,</p>

    <p style="font-size: 16px; font-weight: bold; color: #333;">Leon Treasury Office</p>
</div>
`

                };

                transporter.sendMail(mailOptions, (emailErr, info) => {
                    if (emailErr) {
                        console.error("Email Sending Error:", emailErr);
                    } else {
                        console.log("Rejection email sent:", info.response);
                    }
                });

                res.redirect("/admin");
            });
        });
    });




    // View Individual Form Details
    app.get("/form-details/:id", isAdmin, (req, res) => {
        const id = req.params.id;
        const query = "SELECT * FROM form WHERE id = ?";

        conn.query(query, [id], (err, results) => {
            if (err) {
                console.error("Error fetching form details:", err);
                return res.status(500).send("Internal Server Error");
            }
            if (results.length === 0) {
                return res.status(404).send("Form not found");
            }

            const form = results[0];

            res.render("form-details", {
                reference_number: form.reference_number, 
                place_issue: form.PLACE_ISSUE, 
                date_issue: form.DATE_ISSUE, 
                lastname: form.LAST_NAME, 
                firstname: form.FIRST_NAME, 
                middlename: form.MIDDLE_NAME,
                citizenship: form.CITIZENSHIP,
                address: form.ADDRESS,
                gender: form.GENDER,
                civil_status: form.CIVIL_STATUS,
                birth_place: form.PLACE_BIRTH,
                birth_date: form.DATE_BIRTH,
                height: form.HEIGHT,
                weight: form.WEIGHT,
                profession: form.PBO, 
                tin: form.TIN_NUMBER,
                gross_receipt: form.GRB,
                annual_income: form.AGI,
                real_property_income: form.RPI,
                total_taxable: form.TTA,
                ctc_amount: form.AMOUNT
            });
        });
    });

    // Logout Admin with preventBack middleware

    app.get("/logout", preventBack, (req, res) => {
        req.session.destroy(err => {
            if (err) {
                console.error("Logout Error:", err);
                return res.status(500).send("Logout failed");
            }
            // After logout, redirect to login page
            res.redirect("/adminlogin");
        });
    });


    // Handle logout route
    app.post('/logout', (req, res) => {
        req.session.destroy(err => {
            if (err) {
                return res.status(500).send("Logout failed");
            }

            // Prevent back navigation
            res.setHeader('Cache-Control', 'no-store');  // Disable caching of the page
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');

         
            res.redirect('/index.html'); 
        });
    });

   
    //delete data
    app.delete('/delete/:id', (req, res) => {
        const del_id = req.params.id;
        const toDelete = `DELETE FROM form WHERE ID = ?`;
    
        conn.query(toDelete, [del_id], (err, result) => {
            if (err) {
                console.error("Error deleting data:", err);
                return res.status(500).json({ success: false, message: "Database error." });
            }
    
            if (result.affectedRows > 0) {
                console.log("Data deleted successfully!");
                res.json({ success: true });
            } else {
                res.json({ success: false, message: "Record not found." });
            }
        });
    });

    

    //update data

    app.post('/updateform/:id', (req, res) => {
        const id = req.params.id;  
        const lname = req.body.lname;
        const firstname = req.body.firstname;
        const middlename = req.body.middlename;
        const citizenship = req.body.citizenship;
        const address = req.body.address;
        const gender = req.body.gender;
        const civil_status = req.body.civil_status;
        const birth_place = req.body.birth_place;
        const birth_date = req.body.birth_date;
        const height = req.body.height;
        const weight = req.body.weight;
        const profession = req.body.profession;
        const tin = req.body.tin;
        const gross_receipt = req.body.gross_receipt;
        const annual_income = req.body.annual_income;
        const real_property_income = req.body.real_property_income;
        const total_taxable = req.body.total_taxable;
        const ctc_amount = req.body.ctc_amount;
    
        // Update SQL query 
        const update = `UPDATE form SET 
            LAST_NAME = "${lname}", 
            FIRST_NAME = "${firstname}",
            MIDDLE_NAME = "${middlename}",
            CITIZENSHIP = "${citizenship}",
            ADDRESS = "${address}",
            GENDER = "${gender}",
            CIVIL_STATUS = "${civil_status}",
           PLACE_BIRTH = "${birth_place}",
            DATE_BIRTH = "${birth_date}",
            HEIGHT = "${height}",
            WEIGHT = "${weight}",
            PBO = "${profession}",
            TIN_NUMBER = "${tin}",
            GRB = "${gross_receipt}",
           AGI = "${annual_income}",
            RPI = "${real_property_income}",
            TTA = "${total_taxable}",
            AMOUNT = "${ctc_amount}"
            WHERE id = "${id}"`;
    
       
    conn.query(update, (err, result) => {
        if (err) throw err;

        res.send(`
            <script>
        alert("Data updated successfully!");
        window.location.href ="/admin";
        </script>
        `);

        });
    });
    
    

// Server Listener
    app.listen(5000, () => {
        console.log("Listening on port 5000");
    });
