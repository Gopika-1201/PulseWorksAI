import assert from "node:assert/strict";
import test from "node:test";
import requireAuth from "../../middleware/auth.js";

test("rejects an invalid token in a correctly formatted bearer authorization header", () => {
    const req = {
        headers: {
            authorization: "Bearer invalid-token"
        }
    };
    const response = {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
    let nextCalled = false;

    requireAuth(req, response, () => {
        nextCalled = true;
    });

    assert.equal(response.statusCode, 401);
    assert.deepEqual(response.body, { message: "Invalid or expired token" });
    assert.equal(nextCalled, false);
});
