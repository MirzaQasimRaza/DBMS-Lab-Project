import express from "express";
import cors from "cors";
import { getConnection } from "./database.js";

const app = express();

const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());


// ==========================================
// HOME / API TEST
// ==========================================

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Customer Management API is running",
  });
});


// ==========================================
// TEST DATABASE
// ==========================================

app.get("/api/test-db", async (_req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool
      .request()
      .query("SELECT GETDATE() AS CurrentDate");

    res.json({
      success: true,
      message: "SQL Server connection successful",
      data: result.recordset,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "SQL Server connection failed",
    });
  }
});


// ==========================================
// GET ALL CUSTOMERS
// ==========================================

app.get("/api/customers", async (_req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool
      .request()
      .query(`
        SELECT
          Id,
          FirstName,
          LastName,
          Email,
          Phone,
          Address,
          City,
          CreatedAt
        FROM Customers
        ORDER BY Id DESC
      `);

    res.json(result.recordset);
  } catch (error) {
    console.error("GET customers error:", error);

    res.status(500).json({
      message: "Failed to retrieve customers",
    });
  }
});


// ==========================================
// GET CUSTOMER BY ID
// ==========================================

app.get("/api/customers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    const pool = await getConnection();

    const result = await pool
      .request()
      .input("Id", id)
      .query(`
        SELECT
          Id,
          FirstName,
          LastName,
          Email,
          Phone,
          Address,
          City,
          CreatedAt
        FROM Customers
        WHERE Id = @Id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    res.json(result.recordset[0]);
  } catch (error) {
    console.error("GET customer error:", error);

    res.status(500).json({
      message: "Failed to retrieve customer",
    });
  }
});


// ==========================================
// CREATE CUSTOMER
// ==========================================

app.post("/api/customers", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
    } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        message: "First name, last name and email are required",
      });
    }

    const pool = await getConnection();

    const result = await pool
      .request()
      .input("FirstName", firstName)
      .input("LastName", lastName)
      .input("Email", email)
      .input("Phone", phone || null)
      .input("Address", address || null)
      .input("City", city || null)
      .query(`
        INSERT INTO Customers
        (
          FirstName,
          LastName,
          Email,
          Phone,
          Address,
          City
        )
        OUTPUT
          INSERTED.Id,
          INSERTED.FirstName,
          INSERTED.LastName,
          INSERTED.Email,
          INSERTED.Phone,
          INSERTED.Address,
          INSERTED.City,
          INSERTED.CreatedAt
        VALUES
        (
          @FirstName,
          @LastName,
          @Email,
          @Phone,
          @Address,
          @City
        )
      `);

    res.status(201).json(result.recordset[0]);
  } catch (error: any) {
    console.error("CREATE customer error:", error);

    // Duplicate email
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({
        message: "A customer with this email already exists",
      });
    }

    res.status(500).json({
      message: "Failed to create customer",
    });
  }
});


// ==========================================
// UPDATE CUSTOMER
// ==========================================

app.put("/api/customers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
    } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        message: "First name, last name and email are required",
      });
    }

    const pool = await getConnection();

    const result = await pool
      .request()
      .input("Id", id)
      .input("FirstName", firstName)
      .input("LastName", lastName)
      .input("Email", email)
      .input("Phone", phone || null)
      .input("Address", address || null)
      .input("City", city || null)
      .query(`
        UPDATE Customers
        SET
          FirstName = @FirstName,
          LastName = @LastName,
          Email = @Email,
          Phone = @Phone,
          Address = @Address,
          City = @City
        OUTPUT
          INSERTED.Id,
          INSERTED.FirstName,
          INSERTED.LastName,
          INSERTED.Email,
          INSERTED.Phone,
          INSERTED.Address,
          INSERTED.City,
          INSERTED.CreatedAt
        WHERE Id = @Id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    res.json(result.recordset[0]);
  } catch (error: any) {
    console.error("UPDATE customer error:", error);

    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({
        message: "A customer with this email already exists",
      });
    }

    res.status(500).json({
      message: "Failed to update customer",
    });
  }
});


// ==========================================
// DELETE CUSTOMER
// ==========================================

app.delete("/api/customers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    const pool = await getConnection();

    const result = await pool
      .request()
      .input("Id", id)
      .query(`
        DELETE FROM Customers
        WHERE Id = @Id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    res.json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("DELETE customer error:", error);

    res.status(500).json({
      message: "Failed to delete customer",
    });
  }
});


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
  console.log("");
  console.log("======================================");
  console.log(" Customer Management API");
  console.log("======================================");
  console.log(` Server: http://localhost:${PORT}`);
  console.log(` API:    http://localhost:${PORT}/api`);
  console.log("======================================");
  console.log("");
});