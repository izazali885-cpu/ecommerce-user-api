
const request = require("supertest");
const app = require("../src/server");
const pool = require("../src/config/db");
const bcrypt = require("bcrypt");
const { randomUUID } = require("crypto");

const testEmail = `test-${randomUUID()}@gmail.com`;

describe("POST /users Integration Test", () => {

    // Create table before running tests
    beforeAll(async () => {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log("Users table is ready!");
    });

    test("should register a user and save it in PostgreSQL", async () => {

        // Send registration request
        const response = await request(app)
            .post("/users")
            .send({
                name: "Test User",
                email: testEmail,
                password: "test123456"
            });

        // Check API response
        expect(response.status).toBe(201);

        expect(response.body.message).toBe(
            "User registered successfully"
        );

        expect(response.body.user.name).toBe("Test User");
        expect(response.body.user.email).toBe(testEmail);

        // Check actual PostgreSQL database
        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [testEmail]
        );

        // Verify user exists in database
        expect(result.rows.length).toBe(1);
        expect(result.rows[0].name).toBe("Test User");

        // Verify password is hashed
        const passwordMatches = await bcrypt.compare(
            "test123456",
            result.rows[0].password
        );

        expect(passwordMatches).toBe(true);
    });

    // Clean up test data after execution
    afterAll(async () => {
        try {
            await pool.query(
                "DELETE FROM users WHERE email = $1",
                [testEmail]
            );

            console.log("Test data cleaned successfully!");

        } finally {
            await pool.end();
        }
    });

});
