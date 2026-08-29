import sql from "mssql";

const config: sql.config = {
  user: "sa",
  password: "sa123", // The password set in SSMS
  server: "localhost",
  port: 1433,
  database: "CustomerManagementDB",
  options: {
    trustServerCertificate: true,
    encrypt: false,
  },
};

export async function getConnection() {
  try {
    const pool = await sql.connect(config);
    console.log("Connected to SQL Server successfully.");
    return pool;
  } catch (error) {
    console.error("SQL Server connection failed:", error);
    throw error;
  }
}

// server: "DESKTOP-D63HLT0\\SQLEXPRESS",