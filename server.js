const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 4000;

// Middleware
// Allow frontend URL to access backend
app.use(cors({
  origin: 'https://eggbeneficiaries.netlify.app',
  methods: ['GET','POST','PUT','DELETE'],
  credentials: true
}));

app.use(bodyParser.json());

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Chuse@09',
  database: 'beneficiaries_db',
});

db.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
  } else {
    console.log('Connected to MySQL database');
  }
});

// Get all beneficiaries
app.get("/api/beneficiaries", (req, res) => {
  const sql = "SELECT * FROM beneficiaries";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// Get single beneficiary by ID
app.get("/api/beneficiaries/:id", (req, res) => {
  const sql = "SELECT * FROM beneficiaries WHERE id = ?";
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json(err);
    if (results.length === 0) return res.status(404).json({ message: "Beneficiary not found" });
    res.json(results[0]);
  });
});

app.get('/health', (req, res) => res.send('OK'));

// Save form data
app.post('/api/beneficiaries', (req, res) => {
  const {
    formNumber,
    mji,
    wilaya,
    kata,
    mtaa,
    kiongoziMtaaName,
    kiongoziMtaaPhone,
    afisaName,
    afisaCheo,
    afisaPhone,
    fullName,
    dateOfBirth,
    gender,
    phoneNumber,
    email,
    maritalStatus,
    householdSize,
    housingType,
    housingOwnership,
    rentAmount,
    rentPayer,
    rentPayerName,
    rentPayerRelationship,
    basicServices,
    energySourceServices,
    houseCapacity,
    bedrooms,
    incomeLevel,
    incomeSource,
    educationLevel,
    dependents,
    healthNeeds,
    healthNeedsDetails,
    disabilities,
    disabilitiesDetails,
    healthServices,
    otherHealthServices,
    challenges,
    servicePriorities,
    AfisaServicePriorities,
    fillingDate,
    infoWriters,
    hasBenefited
  } = req.body;

const query = `
  INSERT INTO beneficiaries (
    form_number, mji, wilaya, kata, mtaa,
    kiongozi_mtaa_name, kiongozi_mtaa_phone,
    afisa_name, afisa_cheo, afisa_phone,
    full_name, date_of_birth, gender, phone_number,
    email, marital_status, household_size, housing_type, housing_ownership,
    rent_amount, rent_payer, rent_payer_name, rent_payer_relationship,
    basic_services, energysource_services,
    house_capacity, bedrooms, income_level, income_source, education_level,
    dependents, health_needs, health_needs_details,
    disabilities, disabilities_details,
    health_services, other_health_services, challenges,
    service_priorities, afisa_service_priorities,
    filling_date, info_writers, has_benefited
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;


 const values = [
  formNumber,
  mji,
  wilaya,
  kata,
  mtaa,
  kiongoziMtaaName,
  kiongoziMtaaPhone,
  afisaName,
  afisaCheo,
  afisaPhone,
  fullName,
  dateOfBirth,
  gender,
  phoneNumber,
  email,
  maritalStatus,
  householdSize,
  housingType,
  housingOwnership,
  rentAmount,
  rentPayer,
  rentPayerName,
  rentPayerRelationship,
  JSON.stringify(basicServices),
  JSON.stringify(energySourceServices),
  houseCapacity,
  bedrooms,
  incomeLevel,
  incomeSource,
  educationLevel,
  JSON.stringify(dependents),
  healthNeeds,
  healthNeedsDetails,
  disabilities,
  disabilitiesDetails,
  healthServices,
  otherHealthServices,
  challenges,
  servicePriorities,
  JSON.stringify(AfisaServicePriorities),
  fillingDate,
  JSON.stringify(infoWriters), // ✅ 41st value
  hasBenefited                 // ✅ 42nd value
];


  db.query(query, values, (err, result) => {
    if (err) {
      console.error('Error saving data:', err.sqlMessage || err);
      res.status(500).json({ error: err.sqlMessage || 'Error saving data' });
    } else {
      console.log('Data saved successfully', result);
      res.status(200).json({ message: 'Data saved successfully' });
    }
  });
});

// =============================================
// ✅ New Route: Benefit Status Stats
// =============================================
app.get("/api/beneficiaries/benefit-stats", (req, res) => {
  const sqlYes = `SELECT COUNT(*) AS count FROM beneficiaries WHERE has_benefited = 'yes'`;
  const sqlNo = `SELECT COUNT(*) AS count FROM beneficiaries WHERE has_benefited = 'no'`;

  db.query(sqlYes, (errYes, resultYes) => {
    if (errYes) return res.status(500).json(errYes);

    db.query(sqlNo, (errNo, resultNo) => {
      if (errNo) return res.status(500).json(errNo);

      res.json({
        benefited: resultYes[0].count,
        notBenefited: resultNo[0].count
      });
    });
  });
});

// =============================================
// ✅ New Route: Update Benefit Status
// =============================================
app.put("/api/beneficiaries/benefit-status/:id", (req, res) => {
  const { id } = req.params;
  const { has_benefited } = req.body;

  if (!['yes', 'no'].includes(has_benefited)) {
    return res.status(400).json({ error: "Invalid status. Use 'yes' or 'no'" });
  }

  const sql = "UPDATE beneficiaries SET has_benefited = ? WHERE id = ?";
  db.query(sql, [has_benefited, id], (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage || 'Update failed' });

    res.json({ message: "Benefit status updated successfully" });
  });
});

// =============================================
// ✅ 1. Get all projects
// =============================================
app.get("/api/projects", (req, res) => {
  const sql = "SELECT * FROM projects";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// =============================================
// ✅ 2. Get beneficiary's project benefit statuses
// =============================================
app.get("/api/beneficiaries/:id/projects", (req, res) => {
  const sql = `
    SELECT bp.project_id, p.name, bp.has_benefited
    FROM beneficiary_projects bp
    JOIN projects p ON p.id = bp.project_id
    WHERE bp.beneficiary_id = ?
  `;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// =============================================
// ✅ 3. Assign projects to a beneficiary (bulk insert)
// =============================================
app.post("/api/beneficiaries/:id/projects", (req, res) => {
  const beneficiaryId = req.params.id;
  const projectData = req.body; // [{ project_id: 1, has_benefited: 'yes' }, ...]

  if (!Array.isArray(projectData)) {
    return res.status(400).json({ error: "Expected an array of projects" });
  }

  const values = projectData.map(p => [beneficiaryId, p.project_id, p.has_benefited]);

  const sql = `
    INSERT INTO beneficiary_projects (beneficiary_id, project_id, has_benefited)
    VALUES ?
    ON DUPLICATE KEY UPDATE has_benefited = VALUES(has_benefited)
  `;

  db.query(sql, [values], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Projects assigned to beneficiary", result });
  });
});

// =============================================
// ✅ 4. Update benefit status for one project
// =============================================
app.put("/api/beneficiaries/:id/projects/:projectId", (req, res) => {
  const { id, projectId } = req.params;
  const { has_benefited } = req.body;

  if (!['yes', 'no'].includes(has_benefited)) {
    return res.status(400).json({ error: "Invalid status. Use 'yes' or 'no'" });
  }

  const sql = `
    INSERT INTO beneficiary_projects (beneficiary_id, project_id, has_benefited)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE has_benefited = VALUES(has_benefited)
  `;

  db.query(sql, [id, projectId, has_benefited], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Benefit status updated successfully", result });
  });
});


// Start server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
