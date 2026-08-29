CREATE DATABASE CustomerManagementDb;


USE CustomerManagementDb;

CREATE TABLE Customers
(
    Id INT IDENTITY(1,1) PRIMARY KEY,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(255) NOT NULL,
    Phone NVARCHAR(30) NULL,
    Address NVARCHAR(500) NULL,
    City NVARCHAR(100) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
);

INSERT INTO Customers
    (FirstName, LastName, Email, Phone, Address, City)
VALUES
    ('John', 'Smith', 'john@example.com', '03001234567', 'Main Street', 'Karachi'),
    ('Sarah', 'Khan', 'sarah@example.com', '03111234567', 'Gulshan Road', 'Karachi'),
    ('Ali', 'Ahmed', 'ali@example.com', '03221234567', 'University Road', 'Karachi'),
    ('Emma', 'Wilson', 'emma@example.com', '03331234567', 'Park Avenue', 'Lahore'),
    ('David', 'Brown', 'david@example.com', '03441234567', 'Model Town', 'Lahore');

SELECT * FROM Customers;