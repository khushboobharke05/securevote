# SecureVote Domain Class Diagram

This is a simplified domain-only class diagram based on the entity model under `src/main/java/com/multilevel/securevote/model`.

```mermaid
classDiagram
direction LR

class User {
  +Integer id
  +String name
  +String email
  +LocalDate dob
  +String gender
  +String phone
  +String aadharNo
  +String panNo
  +String profileImageUrl
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class Location {
  +Integer id
  +String name
  +LocationType type
}

class Candidate {
  +Integer id
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class Party {
  +Integer id
  +String partyName
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class Election {
  +Integer id
  +String electionName
  +LocalDateTime startDate
  +LocalDateTime endDate
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class CandidateElection {
  +Integer id
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class Vote {
  +Integer id
  +LocalDateTime voteTime
}

class ElectionResult {
  +Integer id
  +Integer totalVotes
  +LocalDateTime declaredAt
}

class RevokedToken {
  +Integer id
  +String token
  +LocalDateTime revokedAt
  +LocalDateTime expiresAt
}

class RoleType {
  <<enumeration>>
}

class LocationType {
  <<enumeration>>
}

User --> RoleType : role
User --> Location : constituency
Location --> LocationType : type
Location --> Location : parent

Candidate --> User : user

CandidateElection --> Candidate : candidate
CandidateElection --> Election : election
CandidateElection --> Location : constituency
CandidateElection --> Party : party

Vote --> Election : election
Vote --> Location : constituency
Vote --> User : voter
Vote --> Candidate : candidate

ElectionResult --> Election : election
ElectionResult --> Location : constituency
ElectionResult --> Candidate : candidate
ElectionResult --> Party : party
```
