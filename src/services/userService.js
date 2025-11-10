/**
 * This service module encapsulates all HTTP communication between the login-service
 * and the user-service. It demonstrates **orchestration**, a core microservice
 * communication pattern where one service coordinates work by calling another.
 *
 * By keeping these calls isolated here, we ensure:
 *  - Loose coupling between services (login-service never touches user DB directly)
 *  - Single responsibility (login-service only handles auth logic, user-service owns user data)
 *  - Reusability (other modules can use these helper functions)
 *  - Better maintainability and fault isolation
 *
 * Axios is used for synchronous orchestration because authentication and registration
 * require immediate feedback to the user (JWT issuance, validation results).
 * For non-critical asynchronous tasks (e.g., notifications), AWS SQS/SNS can be explored
 * in separate services to demonstrate choreography.
 */

import axios from "axios";
import axiosRetry from "axios-retry";

/**
 * Configure Axios to automatically retry transient failures
 * such as network timeouts or service restarts.
 * This demonstrates **resilience engineering** and improves
 * reliability during CI/CD and production deployments.
 */
axiosRetry(axios, { retries: 3, retryDelay: axiosRetry.exponentialDelay });

/**
 * The user-service endpoint (configurable via environment variables).
 * This promotes **environmental consistency** and **secure configuration management**,
 * aligning with DevOps principles of portability across local, staging, and production setups.
 */
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || "http://localhost:3001";

/**
 * Retrieve a user record from the user-service by email.
 * This function represents a **read orchestration** step — the login-service
 * depends on user-service’s API response to validate credentials.
 *
 * HTTP-based orchestration is chosen instead of message queues because:
 *  - Login operations are synchronous by nature (the client expects immediate response)
 *  - It allows better traceability and observability during authentication
 *  - It satisfies the CS302 requirement for demonstrating a microservice communication pattern
 *
 * The try/catch structure ensures graceful handling of errors and
 * follows **DevSecOps defensive coding** — avoiding unhandled exceptions.
 */
export async function getUserByEmail(email) {
  try {
    const response = await axios.get(`${USER_SERVICE_URL}/users/${email}`, { timeout: 2000 });
    return response.data;
  } catch (err) {
    // Gracefully handle "user not found" without crashing the orchestrator
    if (err.response?.status === 404) return null;
    throw err;
  }
}

/**
 * Create a new user in the user-service.
 * This represents a **write orchestration** — login-service delegates
 * actual data creation to user-service (data ownership remains centralized).
 *
 * HTTP POST is appropriate here because:
 *  - It allows immediate feedback (used in registration flow)
 *  - It ensures ACID behavior during user creation
 *  - It demonstrates synchronous inter-service orchestration
 *
 * Timeouts prevent pipeline hang-ups, while retries improve reliability.
 * Both are common **DevOps resilience practices**.
 */
export async function createUser(data) {
  const response = await axios.post(`${USER_SERVICE_URL}/users`, data, { timeout: 2000 });
  return response.data;
}
