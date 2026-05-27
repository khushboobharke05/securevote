# 🗳️ SecureVote

**SecureVote** is a sophisticated full-stack online voting platform engineered with a **React/Vite** frontend and a **Spring Boot 3** backend. The system is architected to handle the entire election lifecycle—from multi-step voter registration and hierarchical constituency management to secure, encrypted vote casting and real-time election analytics.

## 🧠 My Learning

Developing **SecureVote** was a deep dive into building mission-critical systems where data integrity and security are paramount. Through this project, I gained expertise in:

* **Security-First Backend Engineering:** I learned how to move beyond basic CRUD by implementing **AES-GCM encryption** for sensitive data at rest and using **HMAC-SHA256 signatures** to ensure data integrity for every vote cast.
* **Java Ecosystem & Spring Boot 3:** Strengthened my mastery of Spring Boot, particularly in using **Spring Data JPA** for complex relational mappings and **Spring Security** for managing identity and hashed credentials.
* **Data Integrity & DB Triggers:** I learned to implement "immutable" data patterns at the database level using **MySQL triggers** to block unauthorized updates or deletions of vote records, ensuring a tamper-proof audit trail.
* **Complex Frontend State & Visualizations:** Mastered **Redux Toolkit** for managing multi-step forms (voter registration) and used **Recharts** to transform raw backend data into meaningful election analytics and turnout summaries.
* **Cryptography & Protection:** Gained practical experience in generating unique voter-election hashes to prevent double-voting and managing cryptographic secrets for decryption during the result declaration phase.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 (Vite)
- **State Management:** Redux Toolkit
- **Styling:** Tailwind CSS, Radix UI / shadcn/ui
- **Charts:** Recharts
- **Notifications:** Sonner

### Backend
- **Framework:** Spring Boot 3.5 (Java 17)
- **Security:** Spring Security, JWT (jjwt), BCrypt
- **Persistence:** MySQL, Spring Data JPA, Hibernate
- **Utilities:** Lombok, Java Mail Sender, Cloudinary

---

## ✨ Key Features

### 👤 Voter Features
- **Registration:** Multi-step form with mandatory profile image upload and location-based constituency mapping.
- **Identity:** Secure login with JWT issuance and hashed password reset flows.
- **Participation:** Constituency-aware candidate browsing and secure vote casting for active elections.
- **Insights:** Personal profile management and a real-time election analytics dashboard.

### 🛡️ Admin Features
- **Election Management:** Create/update elections and define political parties.
- **Geography Setup:** Build hierarchical locations (States -> Constituencies).
- **Candidate Lifecycle:** Promote users to candidates, assign them to specific elections, or manage registrations.
- **Governance:** Search voters/candidates, promote users to Admin status, and formally declare election results.

### 📊 Analytics & Results
- **Turnout Summaries:** View national, state, and constituency-level turnout data.
- **Visual Performance:** Party-wise vote share and seat aggregation summaries.
- **Secure Tallying:** Results are generated only after verifying and decrypting vote payloads.

---

## 🔒 Security-Focused Design

### Identity Protection
- Registration enforces strict identity validation (Email, Aadhaar, and PAN uniqueness).
- Passwords are never stored in plaintext (BCrypt hashing).
- Password reset links are time-sensitive (15-minute expiry) and tokens are hashed using SHA-256.

### Vote Integrity

- **Encryption:** Vote payloads are encrypted using **AES-GCM**.
- **Tamper Evidence:** Every vote record is signed with **HMAC-SHA256**.
- **Immutability:** Database triggers prevent any `UPDATE` or `DELETE` operations on the vote table.
- **Prevention:** A unique `voter_election_hash` ensures each voter can only vote once per election.

---

## 📂 Project Structure

```text
securevote/
├── frontend/                # React + Vite Client
│   ├── src/
│   │   ├── api/             # Axios instance & interceptors
│   │   ├── store/           # Redux slices
│   │   └── components/      # shadcn-based UI
└── securevote/              # Spring Boot Backend
    ├── docs/                # Class & Domain Diagrams
    ├── src/main/java/.../
    │   ├── config/          # Security & App Config
    │   ├── middleware/      # JWT Filters
    │   ├── model/           # JPA Entities
    │   └── service/         # Business & Crypto Logic
    └── pom.xml
```
 ## Backend Domain Model

  Main entities visible from the source tree:

  - User
  - Candidate
  - Election
  - CandidateElection
  - Party
  - Location
  - Vote
  - ElectionResult
  - RevokedToken

  The data model is designed around:

  - identity and constituency mapping through User
  - candidate participation through Candidate and CandidateElection
  - hierarchical geography through Location
  - protected vote storage through Vote
  - post-election aggregation through ElectionResult

  ## Configuration Requirements

  No committed application.properties or sample environment file is present in the repository, so the backend will
  require configuration values for at least:

  - spring.datasource.*
  - app.jwt.secret
  - app.jwt.expiration-ms
  - app.vote.encryption-secret
  - app.vote.signing-secret
  - frontend.url
  - cloudinary.cloud_name
  - cloudinary.api_key
  - cloudinary.api_secret
  - spring.mail.*

  The frontend currently points to:

  - http://localhost:8095

  ## Local Development

  ### Frontend

  From frontend/:

  npm install
  npm run dev

  ### Backend

  From securevote/:

  ./mvnw spring-boot:run

  On Windows:

  mvnw.cmd spring-boot:run

  ## API Areas

  The backend is organized around these main route groups:

  - /auth - signup, login, logout, password reset, auth check
  - /admin - election, party, location, candidate, and admin management
  - /elections - active and all election listing
  - /voting - vote casting
  - /results - election result retrieval
  - /api/analytics - election analytics
  - /location - location retrieval
  - /party - party retrieval
  - /users - user retrieval

  ## Documentation

  The backend includes design documentation under securevote/docs/, including:

  - class diagrams
  - domain class diagrams
  - model/service diagrams

  ## Author
  Kartik Porwal