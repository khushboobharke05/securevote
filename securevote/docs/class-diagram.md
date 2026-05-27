# SecureVote Class Diagram

This diagram is based on the current Java source under `src/main/java`.

```mermaid
classDiagram
direction LR

namespace Enum {
  class RoleType {
    <<enumeration>>
  }
  class LocationType {
    <<enumeration>>
  }
}

namespace Model {
  class User {
    +Integer id
    +String name
    +String email
    +String password
    +LocalDate dob
    +String gender
    +String phone
    +String aadharNo
    +String panNo
    +String profileImageUrl
    +String resetPasswordToken
    +LocalDateTime resetPasswordExpire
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
}

namespace DTO {
  class UserRequest
  class LoginRequest
  class AuthResponse
  class LogoutResponse
  class LocationRequest
  class PartyRequest
  class ElectionRequest
  class CandidateRequest
  class CandidateElectionRequest
  class CandidateResponse
  class VoteRequest
  class ElectionResultResponse
  class ElectionResultFinal
}

namespace Repository {
  class UserRepository {
    <<interface>>
  }
  class LocationRepository {
    <<interface>>
  }
  class PartyRepository {
    <<interface>>
  }
  class ElectionRepository {
    <<interface>>
  }
  class CandidateRepository {
    <<interface>>
  }
  class CandidateElectionRepository {
    <<interface>>
  }
  class VoteRepository {
    <<interface>>
  }
  class ElectionResultRepository {
    <<interface>>
  }
  class RevokedTokenRepository {
    <<interface>>
  }
}

namespace Service {
  class AuthService
  class UserService
  class LocationService
  class PartyService
  class ElectionService
  class CandidateService
  class CandidateElectionService
  class VoteService
  class ElectionResultService
  class JwtService
  class EmailService
  class CloudinaryService
  class AdminService {
    <<placeholder>>
  }
}

namespace Controller {
  class AuthController
  class UserController
  class LocationController
  class PartyController
  class ElectionController
  class CandidateController
  class CandidateElectionController
  class VoteController
  class ElectionResultController
}

User --> RoleType : role
User --> Location : constituency
Location --> LocationType : type
Location --> Location : parent
Candidate --> User : userId
CandidateElection --> Candidate : candidateId
CandidateElection --> Election : electionId
CandidateElection --> Location : constituency
CandidateElection --> Party : partyId
Vote --> Election : electionId
Vote --> Location : constituency
Vote --> User : userId
Vote --> Candidate : candidateId
ElectionResult --> Election : election
ElectionResult --> Location : constituency
ElectionResult --> Candidate : candidate
ElectionResult --> Party : party

AuthController --> AuthService
AuthController ..> UserRequest
AuthController ..> LoginRequest
AuthController ..> AuthResponse
AuthController ..> LogoutResponse

UserController --> UserService
LocationController --> LocationService
LocationController ..> LocationRequest
PartyController --> PartyService
PartyController ..> PartyRequest
ElectionController --> ElectionService
ElectionController ..> ElectionRequest
CandidateController --> CandidateService
CandidateController ..> CandidateRequest
CandidateElectionController --> CandidateElectionService
CandidateElectionController ..> CandidateElectionRequest
CandidateElectionController ..> CandidateResponse
VoteController --> VoteService
VoteController ..> VoteRequest
ElectionResultController --> ElectionResultService
ElectionResultController ..> ElectionResultFinal

AuthService --> UserRepository
AuthService --> LocationRepository
AuthService --> RevokedTokenRepository
AuthService --> JwtService
AuthService --> CloudinaryService
AuthService --> EmailService
AuthService ..> UserRequest
AuthService ..> LoginRequest
AuthService ..> AuthResponse
AuthService ..> LogoutResponse

UserService --> UserRepository
LocationService --> LocationRepository
LocationService ..> LocationRequest
PartyService --> PartyRepository
PartyService ..> PartyRequest
ElectionService --> ElectionRepository
ElectionService ..> ElectionRequest
CandidateService --> CandidateRepository
CandidateService --> UserRepository
CandidateService ..> CandidateRequest
CandidateElectionService --> CandidateElectionRepository
CandidateElectionService --> CandidateRepository
CandidateElectionService --> ElectionRepository
CandidateElectionService --> LocationRepository
CandidateElectionService --> PartyRepository
CandidateElectionService --> UserRepository
CandidateElectionService ..> CandidateElectionRequest
CandidateElectionService ..> CandidateResponse
VoteService --> VoteRepository
VoteService --> UserRepository
VoteService --> CandidateRepository
VoteService --> ElectionRepository
VoteService --> LocationRepository
VoteService ..> VoteRequest
ElectionResultService --> ElectionRepository
ElectionResultService --> VoteRepository
ElectionResultService --> LocationRepository
ElectionResultService --> CandidateRepository
ElectionResultService --> CandidateElectionRepository
ElectionResultService --> ElectionResultRepository
ElectionResultService ..> ElectionResultResponse
ElectionResultService ..> ElectionResultFinal

UserRepository ..> User
LocationRepository ..> Location
PartyRepository ..> Party
ElectionRepository ..> Election
CandidateRepository ..> Candidate
CandidateElectionRepository ..> CandidateElection
VoteRepository ..> Vote
ElectionResultRepository ..> ElectionResult
RevokedTokenRepository ..> RevokedToken
```

## Scope

- The diagram focuses on concrete classes and interfaces present in the codebase.
- It emphasizes entity relationships plus controller-service-repository dependencies.
- `AdminService` is included as a placeholder because the class exists but currently has no behavior.
